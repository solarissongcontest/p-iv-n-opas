#!/usr/bin/env python3
"""Offline, conflict-checked English Master compiler.

Input is an INTERNAL normalized adapter format, not a claim about the
uninspected editorial ZIP schema. Never run this against the live asset folder.
"""
from __future__ import annotations

import argparse
import copy
import gzip
import hashlib
import json
from pathlib import Path
import re
import tempfile
import zipfile
import stat
from pathlib import PurePosixPath

from audit_english_master_content import load_original, audit

BASE_SHA = "93c12350f3af23660ac7464cf4a2490987e02e26867aa300610c2583ad2ce8f6"
BATCH_SCHEMA = "em-editorial-normalized-v1"
PART_SIZE = 307200
HASH = re.compile(r"[0-9a-f]{64}")
FIELDS = {
    "section": {"theory_fi", "worked_examples", "common_errors_fi", "self_check"},
    "chapter": {"linked_lesson_ids", "summary_fi", "objectives_fi"},
    "lesson": {"hook_fi", "objectives_fi", "explanations", "teacher_scenes", "tasks",
               "summary_fi", "alternative_explanation_fi", "book_refs"},
    "extra": {"record"},
}


class EditorialError(ValueError):
    pass


def require(condition, message):
    if not condition:
        raise EditorialError(message)


def strict_pairs(pairs):
    result = {}
    for key, value in pairs:
        require(key not in result, "Duplicate JSON key: " + key)
        result[key] = value
    return result


def parse_json(text):
    def invalid_constant(value):
        raise EditorialError("Invalid JSON constant: " + value)
    return json.loads(text, object_pairs_hook=strict_pairs,
                      parse_constant=invalid_constant)


def read_json(path):
    return parse_json(path.read_text(encoding="utf-8"))


def inspect_archive(path):
    """Read every member and CRC without extracting or executing files."""
    require(path.is_file() and path.stat().st_size <= 100_000_000, "Missing or oversized editorial archive")
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    files, seen, total = [], set(), 0
    with zipfile.ZipFile(path) as archive:
        for entry in archive.infolist():
            name = entry.filename
            parts = PurePosixPath(name).parts
            require(bool(parts) and not name.startswith("/") and "\\" not in name
                    and ":" not in name and ".." not in parts, "Unsafe ZIP path: " + name)
            normalized = "/".join(parts).casefold()
            require(normalized not in seen, "Duplicate ZIP path: " + name)
            seen.add(normalized)
            require(not stat.S_ISLNK(entry.external_attr >> 16) and not entry.flag_bits & 1,
                    "Linked or encrypted ZIP member: " + name)
            if entry.is_dir():
                continue
            total += entry.file_size
            require(total <= 300_000_000 and entry.file_size <= 80_000_000,
                    "Editorial ZIP exceeds decompression limits")
            data = archive.read(entry)
            require(len(data) == entry.file_size, "Truncated ZIP member: " + name)
            if name.lower().endswith(".json"):
                parse_json(data.decode("utf-8-sig"))
            files.append({"path": name, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()})
    require(bool(files), "Empty editorial archive")
    return {"archive": path.name, "sha256": digest, "files": files}


def canonical(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"),
                      allow_nan=False).encode("utf-8")


def field_hash(container, field):
    return hashlib.sha256(canonical({
        "exists": field in container, "value": container.get(field),
    })).hexdigest()


def target(pack, change):
    kind, identifier, field = (change.get(k) for k in ("kind", "id", "field"))
    require(isinstance(kind, str) and kind in FIELDS and isinstance(field, str)
            and field in FIELDS[kind], "Unknown or forbidden editorial field")
    require(isinstance(identifier, str) and bool(re.fullmatch(r"[A-Za-z0-9_.-]{1,120}", identifier)),
            "Invalid target identifier")
    if kind == "section":
        chapter = change.get("chapter_id")
        require(isinstance(chapter, str) and chapter in pack["chapters"], "Unknown chapter")
        sections = pack["chapters"][chapter]["payload"].get("sections", [])
        matches = [s for s in sections if s.get("section_id") == identifier]
        require(len(matches) == 1, "Missing or ambiguous section: " + identifier)
        return ("section", chapter, identifier, field), matches[0], field
    require("chapter_id" not in change, "Unexpected chapter_id")
    if kind == "extra":
        return (kind, identifier, field), pack["extras"], identifier
    records = pack["chapters" if kind == "chapter" else "lessons"]
    require(identifier in records, "Unknown " + kind + ": " + identifier)
    record = records[identifier]
    return (kind, identifier, field), (record if field == "book_refs" else record["payload"]), field


def unique_ids(items, field, context):
    ids = [item.get(field) for item in items]
    require(all(isinstance(i, str) and i for i in ids) and len(ids) == len(set(ids)),
            "Missing or duplicate " + field + " in " + context)


def validate_pack(pack, base):
    require(pack["schema"] == base["schema"], "Pack schema changed")
    for kind in ("chapters", "lessons"):
        require(set(pack[kind]) == set(base[kind]), "Canonical " + kind + " IDs changed")
        for identifier, record in pack[kind].items():
            require(record.get("content_id") == identifier, "Record ID mismatch: " + identifier)
            require(record.get("status") == base[kind][identifier].get("status"),
                    "Editorial status changed without release approval: " + identifier)
    require(pack["media"] == base["media"], "Media was modified by a text-only compiler")
    for chapter_id, record in pack["chapters"].items():
        payload = record["payload"]
        unique_ids(payload.get("sections", []), "section_id", chapter_id)
        links = payload.get("linked_lesson_ids") or []
        require(isinstance(links, list) and all(isinstance(x, str) and x in pack["lessons"] for x in links)
                and len(set(links)) == len(links), "Broken or duplicate chapter links: " + chapter_id)
    for lesson_id, record in pack["lessons"].items():
        payload = record["payload"]
        unique_ids(payload.get("tasks", []), "task_id", lesson_id)
        refs = record.get("book_refs") or []
        require(isinstance(refs, list), "Invalid book_refs: " + lesson_id)
        for ref in refs:
            match = re.match(r"^(A00|A08|[GVWRLSMY][0-9]{1,3})(?=$|[/:.#-])", ref, re.I) if isinstance(ref, str) else None
            require(match and (match[1].upper() in {"A00", "A08"} or match[1].upper() in pack["chapters"]),
                    "Broken book reference: " + lesson_id)
        for item in payload.get("tasks", []):
            if item.get("format") == "single_choice":
                opts = item.get("options") or []
                unique_ids(opts, "id", lesson_id + ":" + item["task_id"])
                require(item.get("correct_option") in {opt["id"] for opt in opts},
                        "Invalid choice answer key: " + lesson_id)


def compile_batches(base, batches, base_sha=BASE_SHA):
    require(bool(batches), "No normalized editorial batches supplied")
    result = copy.deepcopy(base)
    seen_batches, touched, journal = set(), {}, []
    for batch in batches:
        require(isinstance(batch, dict) and batch.get("schema") == BATCH_SCHEMA,
                "Archive adapter output has an unsupported schema")
        batch_id, digest = batch.get("batch_id"), batch.get("archive_sha256")
        require(isinstance(batch_id, str) and bool(re.fullmatch(r"[A-Za-z0-9_.-]{1,80}", batch_id))
                and batch_id not in seen_batches, "Invalid or duplicate batch ID")
        require(isinstance(digest, str) and HASH.fullmatch(digest), "Missing archive SHA256")
        require(batch.get("base_sha256") == base_sha, "Wrong canonical baseline")
        changes = batch.get("changes")
        require(isinstance(changes, list) and bool(changes), "Empty or invalid change list")
        seen_batches.add(batch_id)
        for change in changes:
            require(isinstance(change, dict) and "value" in change, "Invalid editorial change")
            key, container, field = target(result, change)
            previous = touched.get(key)
            require(previous != batch_id, "Duplicate target within batch: " + str(key))
            require((previous is None and "supersedes" not in change) or
                    (previous is not None and change.get("supersedes") == previous),
                    "Conflicting changes need explicit supersession: " + str(key))
            before = field_hash(container, field)
            require(change.get("expected_sha256") == before, "Stale precondition: " + str(key))
            if key[0] == "extra":
                value = change["value"]
                require(isinstance(value, dict) and value.get("status") != "published",
                        "Extra content must not auto-publish")
                require(value.get("content_id", key[1]) == key[1], "Extra ID mismatch")
            container[field] = copy.deepcopy(change["value"])
            touched[key] = batch_id
            journal.append({"batch": batch_id, "archive_sha256": digest, "target": list(key),
                            "before": before, "after": field_hash(container, field)})
    validate_pack(result, base)
    return result, journal


def stage_output(pack, journal, version, output, inventories=()):
    require(bool(re.fullmatch(r"0\.8-editorial\.[1-9][0-9]*", version)), "Invalid editorial version")
    require(not output.exists(), "Output directory must not exist")
    pack = copy.deepcopy(pack)
    pack["version"] = version
    raw = canonical(pack)
    require(len(raw) <= 30_000_000, "Uncompressed package exceeds loader limit")
    compressed = gzip.compress(raw, mtime=0)
    require(len(compressed) <= 25 * 1024 * 1024, "Compiled package exceeds loader limit")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        stage = Path(temp) / "staged"
        stage.mkdir()
        parts = []
        for index, offset in enumerate(range(0, len(compressed), PART_SIZE)):
            blob = compressed[offset:offset+PART_SIZE]
            name = f"pack-part-{index:02}.bin"
            (stage / name).write_bytes(blob)
            sha = hashlib.sha1(f"blob {len(blob)}\0".encode() + blob).hexdigest()
            parts.append({"file": name, "size": len(blob), "sha": sha})
        manifest = {"schema": "english-master-asset-manifest-v1", "pack_schema": pack["schema"],
                    "version": version, "size_bytes": len(compressed),
                    "sha256": hashlib.sha256(compressed).hexdigest(), "parts": parts}
        (stage / "content.manifest.json").write_bytes(canonical(manifest) + b"\n")
        (stage / "editorial-journal.json").write_bytes(canonical(journal) + b"\n")
        (stage / "archive-inventories.json").write_bytes(canonical(list(inventories)) + b"\n")
        stage.rename(output)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", type=Path, default=Path("public/english-master/content.manifest.json"))
    parser.add_argument("--batch", type=Path, action="append", required=True)
    parser.add_argument("--archive", type=Path, action="append", required=True,
                        help="Actual original ZIP, one for each normalized batch in the same order")
    parser.add_argument("--version", required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    require(args.output.resolve() != args.base.parent.resolve(), "Cannot overwrite baseline")
    manifest, base = load_original(args.base)
    require(manifest["sha256"] == BASE_SHA, "Original Alpha 0.8 baseline hash mismatch")
    batches = [read_json(path) for path in args.batch]
    require(len(args.archive) == len(batches), "Each batch needs its original ZIP")
    inventories = [inspect_archive(path) for path in args.archive]
    require(len({x["sha256"] for x in inventories}) == len(inventories), "Duplicate original archive")
    for batch, inventory in zip(batches, inventories):
        require(batch.get("archive_sha256") == inventory["sha256"], "Batch archive hash mismatch")
    pack, journal = compile_batches(base, batches)
    # Report actual audit findings; a structural compile is not a language review.
    old, new = audit(base, manifest), audit(pack, manifest)
    def errors(report):
        return {(f["code"], f["id"], f["detail"]) for f in report.get("findings", [])
                if f["severity"] == "error"}
    require(not (errors(new) - errors(old)), "New content audit errors")
    stage_output(pack, journal, args.version, args.output, inventories)
    print(f"Staged {args.version}: {len(journal)} changes. Not released or publication-approved.")


if __name__ == "__main__":
    main()
