/** One active, versioned English Master asset package. The pack schema and
 * the editorial release version are separate; the original 0.8 is pinned. */
export const ENGLISH_ALPHA08_SHA256 = "93c12350f3af23660ac7464cf4a2490987e02e26867aa300610c2583ad2ce8f6";
export const ENGLISH_MAX_COMPRESSED_BYTES = 25 * 1024 * 1024;

export type EnglishContentManifest = {
  schema: "english-master-asset-manifest-v1";
  pack_schema: "em-opintopaivakirja-pack-0.8";
  version: string;
  size_bytes: number;
  sha256: string;
  parts: Array<{ file: string; size: number; sha: string }>;
};

const isRecord = (value:unknown):value is Record<string,unknown> =>
  Boolean(value && typeof value==="object" && !Array.isArray(value));

export function parseEnglishContentManifest(raw:unknown):EnglishContentManifest {
  const fail=()=>{throw new Error("Palvelimen English Master -sisältöluettelo on virheellinen.");};
  if(!isRecord(raw))return fail();
  if(raw.schema!=="english-master-asset-manifest-v1" ||
    raw.pack_schema!=="em-opintopaivakirja-pack-0.8" ||
    typeof raw.version!=="string" ||
    !/^(?:0\.8|0\.8-editorial\.[1-9][0-9]*)$/.test(raw.version) ||
    typeof raw.sha256!=="string" || !/^[a-f0-9]{64}$/.test(raw.sha256) ||
    typeof raw.size_bytes!=="number" || !Number.isSafeInteger(raw.size_bytes) ||
    raw.size_bytes<1 || raw.size_bytes>ENGLISH_MAX_COMPRESSED_BYTES ||
    !Array.isArray(raw.parts) || raw.parts.length<1 || raw.parts.length>100)return fail();
  if(raw.version==="0.8" && (raw.sha256!==ENGLISH_ALPHA08_SHA256 || raw.size_bytes!==4794010 ||
    raw.parts.length!==16))return fail();
  let total=0;
  const parts:EnglishContentManifest["parts"]=[];
  for(const [index,part] of raw.parts.entries()){
    if(!isRecord(part) || part.file!==`pack-part-${String(index).padStart(2,"0")}.bin` ||
      typeof part.size!=="number" || !Number.isSafeInteger(part.size) || part.size<1 || part.size>310000 ||
      typeof part.sha!=="string" || !/^[a-f0-9]{40}$/.test(part.sha))return fail();
    total+=part.size;
    parts.push({file:part.file as string,size:part.size,sha:part.sha});
  }
  if(total!==raw.size_bytes)return fail();
  return {schema:raw.schema,pack_schema:raw.pack_schema,version:raw.version,
    size_bytes:raw.size_bytes,sha256:raw.sha256,parts};
}

/** A cached package is current only if its actual bytes match the active manifest. */
export async function englishBlobMatchesManifest(blob:Blob,manifest:EnglishContentManifest):Promise<boolean>{
  if(blob.size!==manifest.size_bytes || typeof crypto==="undefined" || !crypto.subtle)return false;
  const digest=await crypto.subtle.digest("SHA-256",await blob.arrayBuffer());
  return Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("")===manifest.sha256;
}
