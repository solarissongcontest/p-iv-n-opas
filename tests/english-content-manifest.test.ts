import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { englishBlobMatchesManifest, parseEnglishContentManifest, ENGLISH_ALPHA08_SHA256 } from "../src/features/english-master/englishContentManifest.ts";

const original=JSON.parse(readFileSync("public/english-master/content.manifest.json","utf8"));
test("the immutable Alpha 0.8 manifest is pinned and parsed",()=>{
  const parsed=parseEnglishContentManifest(original);
  assert.equal(parsed.sha256,ENGLISH_ALPHA08_SHA256);
  assert.equal(parsed.parts.length,16);
  assert.throws(()=>parseEnglishContentManifest({...original,sha256:"a".repeat(64)}));
  assert.throws(()=>parseEnglishContentManifest({...original,size_bytes:original.size_bytes+1}));
});

test("a future editorial package may change size and part count without changing schema",()=>{
  const next={...original,version:"0.8-editorial.1",size_bytes:4,sha256:"b".repeat(64),
    parts:[{file:"pack-part-00.bin",size:4,sha:"a".repeat(40)}]};
  assert.deepEqual(parseEnglishContentManifest(next),next);
  for(const invalid of [
    {...next,version:"latest"}, {...next,pack_schema:"unknown"},
    {...next,size_bytes:5}, {...next,parts:[{...next.parts[0],file:"../pack-part-00.bin"}]},
    {...next,parts:[{...next.parts[0],sha:"invalid"}]},
    {...next,parts:[next.parts[0],next.parts[0]]},
  ])assert.throws(()=>parseEnglishContentManifest(invalid));
});

test("same-length stale cache cannot masquerade as a new canonical version",async()=>{
  const current=new Blob(["new"]);
  const sha=createHash("sha256").update("new").digest("hex");
  const manifest=parseEnglishContentManifest({...original,version:"0.8-editorial.2",
    size_bytes:3,sha256:sha,parts:[{file:"pack-part-00.bin",size:3,sha:"a".repeat(40)}]});
  assert.equal(await englishBlobMatchesManifest(current,manifest),true);
  assert.equal(await englishBlobMatchesManifest(new Blob(["old"]),manifest),false);
  assert.equal(await englishBlobMatchesManifest(new Blob(["older"]),manifest),false);
});
