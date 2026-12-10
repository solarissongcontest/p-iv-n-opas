"""Tests for the staging compiler. Fixtures are not editorial deliveries."""
import copy
import gzip
import hashlib
import json
from pathlib import Path
import tempfile
import unittest
import zipfile

from compile_english_master_editorial import (
    BASE_SHA, BATCH_SCHEMA, EditorialError, compile_batches, field_hash,
    inspect_archive, parse_json, stage_output, validate_pack,
)
from audit_english_master_content import load_original

def fixture():
    return {
        "schema": "em-opintopaivakirja-pack-0.8", "version": "0.8",
        "chapter_count": 1, "lesson_count": 1,
        "chapters": {"G01": {"content_id": "G01", "status": "draft", "payload": {
            "sections": [{"section_id": "G01.1", "theory_fi": "Original", "worked_examples": []}],
            "linked_lesson_ids": ["EM-LP-J01-L01"],
        }}},
        "lessons": {"EM-LP-J01-L01": {"content_id": "EM-LP-J01-L01", "status": "draft",
            "book_refs": ["G01"], "payload": {"summary_fi": "Original summary", "tasks": [
                {"task_id": "Q1", "format": "single_choice", "options": [{"id": "a"}, {"id": "b"}],
                 "correct_option": "a"},
            ]}}},
        "media": {"voice.mp3": "data:audio/mpeg;base64,AA=="}, "extras": {},
    }

def batch(identifier, *changes):
    return {"schema": BATCH_SCHEMA, "batch_id": identifier, "archive_sha256": "a"*64,
            "base_sha256": BASE_SHA, "changes": list(changes)}

def section_change(base, value, **extra):
    section = base["chapters"]["G01"]["payload"]["sections"][0]
    return {"kind":"section", "chapter_id":"G01", "id":"G01.1", "field":"theory_fi",
            "expected_sha256":field_hash(section,"theory_fi"), "value":value, **extra}


class CompilerTests(unittest.TestCase):
    def test_base_assets_are_real_and_structurally_valid(self):
        manifest, base = load_original(Path("public/english-master/content.manifest.json"))
        self.assertEqual(manifest["sha256"], BASE_SHA)
        self.assertEqual((len(base["chapters"]),len(base["lessons"]),len(base["media"])),(122,192,20))
        validate_pack(base, base)

    def test_apply_and_preserve_unmodified_data(self):
        base = fixture()
        original = copy.deepcopy(base)
        lesson = base["lessons"]["EM-LP-J01-L01"]["payload"]
        recap = {"kind":"lesson","id":"EM-LP-J01-L01","field":"summary_fi",
                 "expected_sha256":field_hash(lesson,"summary_fi"),"value":"Revised summary"}
        result, journal = compile_batches(base,[batch("01",section_change(base,"New theory")),batch("02",recap)])
        self.assertEqual(base,original)
        self.assertEqual(result["media"],original["media"])
        self.assertEqual(result["chapters"]["G01"]["status"],"draft")
        self.assertEqual(result["chapters"]["G01"]["payload"]["sections"][0]["theory_fi"],"New theory")
        self.assertEqual(result["lessons"]["EM-LP-J01-L01"]["payload"]["summary_fi"],"Revised summary")
        self.assertEqual(len(journal),2)

    def test_conflicts_stale_hash_and_duplicate_targets_are_rejected(self):
        base = fixture()
        first = batch("01",section_change(base,"First"))
        for batches in ([first,batch("02",section_change(base,"Second"))],
                        [batch("01",section_change(base,"First"),section_change(base,"Second"))],
                        [first,first],
                        [batch("01",{**section_change(base,"First"),"expected_sha256":"0"*64})]):
            with self.assertRaises(EditorialError):
                compile_batches(base,batches)
        intermediate, _ = compile_batches(base,[first])
        second = batch("02",section_change(intermediate,"Second",supersedes="01"))
        result, journal = compile_batches(base,[first,second])
        self.assertEqual(result["chapters"]["G01"]["payload"]["sections"][0]["theory_fi"],"Second")
        self.assertEqual(journal[0]["after"],journal[1]["before"])

    def test_references_and_duplicate_task_ids_rejected(self):
        base = fixture()
        chapter = base["chapters"]["G01"]["payload"]
        links = {"kind":"chapter","id":"G01","field":"linked_lesson_ids",
                 "expected_sha256":field_hash(chapter,"linked_lesson_ids"),"value":["UNKNOWN"]}
        with self.assertRaises(EditorialError):
            compile_batches(base,[batch("01",links)])
        lesson = base["lessons"]["EM-LP-J01-L01"]["payload"]
        tasks = {"kind":"lesson","id":"EM-LP-J01-L01","field":"tasks",
                 "expected_sha256":field_hash(lesson,"tasks"),"value":lesson["tasks"]*2}
        with self.assertRaises(EditorialError):
            compile_batches(base,[batch("01",tasks)])

    def test_original_zip_inventory_and_duplicate_json_keys(self):
        with tempfile.TemporaryDirectory() as root:
            path = Path(root)/"batch.zip"
            with zipfile.ZipFile(path,"w") as archive:
                archive.writestr("content.json",'{"id":"sample"}')
                archive.writestr("notes.md","Draft")
            inventory = inspect_archive(path)
            self.assertEqual(inventory["sha256"],hashlib.sha256(path.read_bytes()).hexdigest())
            self.assertEqual(len(inventory["files"]),2)
            with zipfile.ZipFile(path,"w") as archive:
                archive.writestr("../escape.json","{}")
            with self.assertRaises(EditorialError):
                inspect_archive(path)
            with zipfile.ZipFile(path,"w") as archive:
                archive.writestr("content.json",'{"id":"first","id":"second"}')
            with self.assertRaises(EditorialError):
                inspect_archive(path)
            with self.assertRaises(EditorialError):
                parse_json('{"id":NaN}')

    def test_deterministic_staged_package_and_no_overwrite(self):
        base = fixture()
        result, journal = compile_batches(base,[batch("01",section_change(base,"New"))])
        with tempfile.TemporaryDirectory() as root:
            a,b = Path(root)/"a",Path(root)/"b"
            stage_output(result,journal,"0.8-editorial.1",a)
            stage_output(result,journal,"0.8-editorial.1",b)
            manifest = json.loads((a/"content.manifest.json").read_text())
            self.assertEqual((a/"content.manifest.json").read_bytes(),(b/"content.manifest.json").read_bytes())
            compressed = b"".join((a/p["file"]).read_bytes() for p in manifest["parts"])
            self.assertEqual(hashlib.sha256(compressed).hexdigest(),manifest["sha256"])
            self.assertEqual(json.loads(gzip.decompress(compressed))["version"],"0.8-editorial.1")
            with self.assertRaises(EditorialError):
                stage_output(result,journal,"0.8-editorial.1",a)


if __name__ == "__main__":
    unittest.main()
