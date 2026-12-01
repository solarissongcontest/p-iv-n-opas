import { useCallback, useEffect, useState } from "react";
import { getDeviceOwnerId } from "../../lib/deviceSession.ts";
import { parseLosLessonProgressMap } from "./lessonEngine.ts";
import {parseTeacherSessions,parseTeacherSessionHistory,restartUpdatedTeacherSession,type TeacherSession,type TeacherSessionHistory,type TeacherLesson} from "./teacher/engine.ts";
import {losDraftBelongsToBook,validateLosCloudDraft} from "./cloudContract.ts";
import type { LosLessonProgress } from "./lessonEngine.ts";
import { parseLosRecallCardMap } from "./recallEngine.ts";
import {parseLosSavedWords} from "./los1SavedVocabulary.ts";
import type { LosRecallCardState } from "./recallEngine.ts";

/**
 * Opiskelijakohtainen paikallinen luonnos. EI pilvisynkronointia.
 * Tiedostoon ei tallenneta nimiä, henkilötietoja tai autentikaatiotietoja.
 */
export type LosChapterDraft = {
  version: 1;
  note: string;
  applicationDraft: string;
  bookmarked: boolean;
  practiceAnswers: Record<string,string>;
  practiceChecked: string[];
  testAnswers: Record<string,string>;
  testSubmittedAt: string | null;
  selfAssessment: string;
  /** Optional for backwards compatibility with existing v1 chapter drafts. */
  readerMarks?: Record<string,string>;
  /** First lesson runs share this existing chapter draft and its JSON backup. */
  lessonProgress?: Record<string,LosLessonProgress>;
  /** Original Teacher 2.0, separate from historical guided lesson progress. */
  teacherSessions?: Record<string,TeacherSession>;
  teacherSessionHistory?: TeacherSessionHistory;
  /** Chapter-local spaced-recall memory, one record per word and direction. */
  recallCards?: Record<string,LosRecallCardState>;
  /** Learner-selected words from A/B/C text reader, one contextual meaning each. */
  savedWords?: Record<string,string>;
  updatedAt: string;
};
export function emptyLosDraft(): LosChapterDraft {
  return {version:1,note:"",applicationDraft:"",bookmarked:false,practiceAnswers:{},practiceChecked:[],testAnswers:{},testSubmittedAt:null,selfAssessment:"",updatedAt:""};
}
export function losDraftKey(bookId:number,chapterId:string,ownerId:string):string {
  return `los.local.v1.${ownerId}.${bookId}.${chapterId}`;
}
function isStringRecord(value:unknown):value is Record<string,string> {
  return Boolean(value && typeof value==="object" && !Array.isArray(value) && Object.values(value).every(item=>typeof item==="string"));
}
export function parseLosDraft(value:string | null):LosChapterDraft {
  if(!value)return emptyLosDraft();
  try {
    const input=JSON.parse(value) as Partial<LosChapterDraft>;
    if(input.version!==1 || !isStringRecord(input.practiceAnswers) || !isStringRecord(input.testAnswers))return emptyLosDraft();
    return {
      version:1,
      note:typeof input.note==="string"?input.note.slice(0,8000):"",
      applicationDraft:typeof input.applicationDraft==="string"?input.applicationDraft.slice(0,5000):"",
      bookmarked:input.bookmarked===true,
      practiceAnswers:input.practiceAnswers,
      practiceChecked:Array.isArray(input.practiceChecked)?input.practiceChecked.filter((id):id is string=>typeof id==="string"):[],
      testAnswers:input.testAnswers,
      testSubmittedAt:typeof input.testSubmittedAt==="string"?input.testSubmittedAt:null,
      selfAssessment:typeof input.selfAssessment==="string"?input.selfAssessment.slice(0,5000):"",
      readerMarks:input.readerMarks && isStringRecord(input.readerMarks) && Object.keys(input.readerMarks).length<=200 ? Object.fromEntries(Object.entries(input.readerMarks).filter(([k,v])=>k.length<=100&&v.length<=500)) : {},
      lessonProgress:parseLosLessonProgressMap(input.lessonProgress),
      teacherSessions:parseTeacherSessions(input.teacherSessions),
      teacherSessionHistory:parseTeacherSessionHistory(input.teacherSessionHistory),
      recallCards:parseLosRecallCardMap(input.recallCards),
      savedWords:parseLosSavedWords(input.savedWords),
      updatedAt:typeof input.updatedAt==="string"?input.updatedAt:"",
    };
  }catch{return emptyLosDraft();}
}
/** Explicit migration; previously saved content stays archived for the learner. */
export function prepareLosTeacherVersionRestart(draft:LosChapterDraft,lesson:TeacherLesson,now:string):LosChapterDraft|null {
  const previous=draft.teacherSessions?.[lesson.id];
  if(!previous)return null;
  const migrated=restartUpdatedTeacherSession(previous,lesson,draft.teacherSessionHistory??{},now);
  if(!migrated)return null;
  const proposed:LosChapterDraft={...draft,
    teacherSessions:{...draft.teacherSessions,[lesson.id]:migrated.current},
    teacherSessionHistory:migrated.history,
  };
  return validateLosCloudDraft(proposed,lesson.bookId)?proposed:null;
}

/** Never replace a draft containing evidence explicitly attributed to another book. */
function readScopedLosDraft(raw:string|null,bookId:number):LosChapterDraft {
  const draft=parseLosDraft(raw);
  if(!losDraftBelongsToBook(draft,bookId))throw new Error("LOS!-tallennuksen kirjatunniste ei täsmää.");
  return draft;
}

export function useLosChapterDraft(bookId:number,chapterId:string) {
  const ownerId=typeof window==="undefined"?null:getDeviceOwnerId();
  const key=ownerId?losDraftKey(bookId,chapterId,ownerId):null;
  const [draft,setDraft]=useState<LosChapterDraft>(()=> {
    if(!key || typeof localStorage==="undefined")return emptyLosDraft();
    try{return readScopedLosDraft(localStorage.getItem(key),bookId);}catch{return emptyLosDraft();}
  });
  const [saved,setSaved]=useState(true);
  useEffect(()=>{
    if(!key)return;
    try {setDraft(readScopedLosDraft(localStorage.getItem(key),bookId));setSaved(true);}
    catch {setDraft(emptyLosDraft());setSaved(false);}
    const onStorage=(event:StorageEvent)=>{
      if(event.key===key){try{setDraft(readScopedLosDraft(event.newValue,bookId));setSaved(true);}catch{setSaved(false);}}
    };
    const onLocal=(event:Event)=>{
      const detail=(event as CustomEvent<{key:string;draft:LosChapterDraft}>).detail;
      if(detail?.key===key){if(!losDraftBelongsToBook(detail.draft,bookId)){setSaved(false);return;}setDraft(detail.draft);setSaved(true);}
    };
    window.addEventListener("storage",onStorage);
    window.addEventListener("los:draft-change",onLocal);
    return ()=>{
      window.removeEventListener("storage",onStorage);
      window.removeEventListener("los:draft-change",onLocal);
    };
  },[key,bookId]);
  const update=useCallback((modify:(current:LosChapterDraft)=>LosChapterDraft)=>{
    let current=emptyLosDraft();
    if(key){
      try {current=readScopedLosDraft(localStorage.getItem(key),bookId);}
      catch {setSaved(false);return;}
    }else{current=draft;}
    const next:LosChapterDraft={...modify(current),version:1,updatedAt:new Date().toISOString()};
    if(!losDraftBelongsToBook(next,bookId)){setSaved(false);return;}
    if(key) {
      try{
        localStorage.setItem(key,JSON.stringify(next));
        setSaved(true);
        window.dispatchEvent(new CustomEvent("los:draft-change",{detail:{key,draft:next}}));
      }catch{setSaved(false);}
    }else{setSaved(false);}
    setDraft(next);
  },[key,draft,bookId]);
  return {draft,update,saved};
}
