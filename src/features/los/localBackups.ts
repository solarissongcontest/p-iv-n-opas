import { getDeviceOwnerId } from "../../lib/deviceSession.ts";
import { validLosChapter, validateLosCloudDraft, draftIsEmpty, losDraftBelongsToBook } from "./cloudContract.ts";
import { isLosBookId } from "./bookIdentity.ts";
import { losDraftKey, parseLosDraft, type LosChapterDraft } from "./studyState.ts";

export const LOS_BACKUP_FORMAT="los-book-backup-v1";
export type LosBookBackup={
  format:typeof LOS_BACKUP_FORMAT;
  bookId:number;
  exportedAt:string;
  chapters:Record<string,LosChapterDraft>;
};
function chapterRange(bookId:number){
  // Book 1 has ten real chapters and three reserved assessment slots:
  // 91 = Kertaus I / EX-MID; 92 = Kertaus II; 93 = EX-FINAL / L060 summary.
  // None is an eleventh chapter. Older backups remain accepted.
  const chapters=Array.from({length:10},(_,i)=>String(i+1).padStart(2,"0"));
  if(!isLosBookId(bookId))throw new Error("Tuntematon LOS!-kirja.");
  // Later books may use additional assessment slots. Enumerating possible keys
  // does not create chapters; only existing, nonempty drafts are exported.
  return bookId===1?[...chapters,"91","92","93"]:Array.from({length:99},(_,i)=>String(i+1).padStart(2,"0"));
}
export function createLosBookBackup(bookId=1):LosBookBackup{
  const chapters:Record<string,LosChapterDraft>={};
  const ownerId=getDeviceOwnerId();
  if(!ownerId)throw new Error("Laitteen omistajatunnus puuttuu.");
  for(const chapter of chapterRange(bookId)){
    let draft:LosChapterDraft;
    try{draft=parseLosDraft(localStorage.getItem(losDraftKey(bookId,chapter,ownerId)));}
    catch{continue;}
    if(!losDraftBelongsToBook(draft,bookId))throw new Error("Tallennuskohde "+chapter+" sisältää toisen kirjan tietoja.");
    if(!draftIsEmpty(draft))chapters[chapter]=draft;
  }
  return {format:LOS_BACKUP_FORMAT,bookId,exportedAt:new Date().toISOString(),chapters};
}
export function parseLosBookBackup(value:string,expectedBookId?:number):LosBookBackup{
  if(new TextEncoder().encode(value).length>1_000_000)throw new Error("Varmuuskopiotiedosto on liian suuri.");
  let obj:unknown;
  try{obj=JSON.parse(value);}catch{throw new Error("Tiedosto ei ole kelvollista JSON-muotoa.");}
  if(!obj || typeof obj!=="object" || Array.isArray(obj))throw new Error("Varmuuskopion rakenne on virheellinen.");
  const data=obj as Partial<LosBookBackup>;
  if(data.format!==LOS_BACKUP_FORMAT || !isLosBookId(data.bookId) ||
    typeof data.exportedAt!=="string" || !Number.isFinite(Date.parse(data.exportedAt)) ||
    !data.chapters || typeof data.chapters!=="object" || Array.isArray(data.chapters)){
    throw new Error("Tiedosto ei ole LOS!-varmuuskopio.");
  }
  if(expectedBookId!==undefined && data.bookId!==expectedBookId)throw new Error("Varmuuskopio kuuluu toiseen LOS!-kirjaan.");
  const bookId=data.bookId;
  const entries=Object.entries(data.chapters);
  if(entries.length>chapterRange(bookId).length)throw new Error("Varmuuskopiossa on liian monta tallennuskohdetta.");
  const chapters:Record<string,LosChapterDraft>={};
  for(const [id,draft] of entries){
    if(!validLosChapter(bookId,id)||!chapterRange(bookId).includes(id)||!validateLosCloudDraft(draft,bookId))
      throw new Error(`Varmuuskopion kappale ${id} sisältää virheellisiä tietoja.`);
    chapters[id]=draft;
  }
  return {format:LOS_BACKUP_FORMAT,bookId,exportedAt:data.exportedAt,chapters};
}
export function planLosBookImport(backup:LosBookBackup,existing:LosBookBackup){
  if(backup.bookId!==existing.bookId)throw new Error("Varmuuskopio kuuluu toiseen LOS!-kirjaan.");
  const incoming=Object.keys(backup.chapters);
  const conflicts=incoming.filter(id=>!draftIsEmpty(existing.chapters[id]??{
    version:1,note:"",applicationDraft:"",bookmarked:false,practiceAnswers:{},
    practiceChecked:[],testAnswers:{},testSubmittedAt:null,selfAssessment:"",updatedAt:""
  }));
  return {incoming,conflicts,newChapters:incoming.filter(id=>!conflicts.includes(id))};
}
export function importLosBookBackup(backup:LosBookBackup,mode:"missing-only"|"replace"){
  const ownerId=getDeviceOwnerId();
  if(!ownerId)throw new Error("Laitteen omistajatunnus puuttuu.");
  backup=parseLosBookBackup(JSON.stringify(backup),backup.bookId);
  const current=createLosBookBackup(backup.bookId);
  const plan=planLosBookImport(backup,current);
  const chosen=mode==="missing-only"?plan.newChapters:plan.incoming;
  let imported=0;
  for(const chapter of chosen){
    const draft=backup.chapters[chapter];
    if(!draft)continue;
    const key=losDraftKey(backup.bookId,chapter,ownerId);
    try{
      localStorage.setItem(key,JSON.stringify(draft));
      window.dispatchEvent(new CustomEvent("los:draft-change",{detail:{key,draft}}));
      imported++;
    }catch{throw new Error(`Tallennustila täyttyi. Tuotiin ${imported}/${chosen.length} kappaletta, ja vanha varmuuskopio on edelleen ladattavissa.`);}
  }
  return {imported,skipped:plan.incoming.length-imported};
}
export function downloadLosBookBackup(backup:LosBookBackup,name?:string){
  const blob=new Blob([JSON.stringify(backup,null,2)],{type:"application/json;charset=utf-8"});
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url;
  link.download=name??`LOS-${backup.bookId}-varmuuskopio-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(link);link.click();link.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),30_000);
}
