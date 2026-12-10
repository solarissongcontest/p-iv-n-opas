import test from "node:test";
import assert from "node:assert/strict";
import { validateLosCloudDraft, losDraftBelongsToBook } from "../src/features/los/cloudContract.ts";
import { emptyLosDraft, losDraftKey, parseLosDraft } from "../src/features/los/studyState.ts";
import { parseLosBookBackup, planLosBookImport } from "../src/features/los/localBackups.ts";
import { emptyTeacherSession, teacherCompletionBlockers, parseTeacherSessions, validTeacherSessionHistoryMap } from "../src/features/los/teacher/engine.ts";
import { validateTeacherLesson } from "../src/features/los/teacher/validateContent.ts";
import { LOS1_L004_TEACHER } from "../src/features/los/teacher/lessonL004.ts";
import { isStoredLosLessonId } from "../src/features/los/bookIdentity.ts";

const at = "2026-11-12T20:00:00.000Z";
const fixture = (bookId:number) => ({
  ...LOS1_L004_TEACHER, bookId, id: bookId===1?"L004":"LOS"+bookId+"-L004",
});
const bookDraft = (bookId:number) => {
  const lesson = fixture(bookId);
  const session = emptyTeacherSession(lesson,at);
  return {...emptyLosDraft(),note:"book "+bookId,
    practiceAnswers:{"C01-EX-01":"answer "+bookId},
    teacherSessions:{[lesson.id]:session},
    teacherSessionHistory:{[lesson.id]:[session]}};
};
const backup = (bookId:number) => ({
  format:"los-book-backup-v1" as const,bookId,exportedAt:at,
  chapters:{"01":bookDraft(bookId)},
});

test("qualified sessions and history round-trip in all eight book namespaces",()=>{
  const keys=new Set<string>();
  for(let bookId=1;bookId<=8;bookId++){
    const draft=bookDraft(bookId);
    const raw=JSON.stringify(draft);
    assert.deepEqual(parseLosDraft(raw).teacherSessions,draft.teacherSessions);
    assert.deepEqual(parseLosDraft(raw).teacherSessionHistory,draft.teacherSessionHistory);
    assert.ok(validateLosCloudDraft(draft,bookId));
    assert.deepEqual(parseLosBookBackup(JSON.stringify(backup(bookId)),bookId),backup(bookId));
    assert.equal(validTeacherSessionHistoryMap(draft.teacherSessionHistory),true);
    keys.add(losDraftKey(bookId,"01","owner"));
    for(let other=1;other<=8;other++)if(other!==bookId){
      assert.equal(validateLosCloudDraft(draft,other),false);
      assert.equal(losDraftBelongsToBook(draft,other),false);
      assert.throws(()=>parseLosBookBackup(JSON.stringify(backup(bookId)),other));
      assert.throws(()=>planLosBookImport(backup(bookId),backup(other)));
    }
  }
  assert.equal(keys.size,8);
  assert.equal(losDraftKey(1,"01","owner"),"los.local.v1.owner.1.01");
});

test("renaming a backup's book cannot reattribute historical Teacher evidence",()=>{
  const source=backup(1);
  assert.throws(()=>parseLosBookBackup(JSON.stringify({...source,bookId:2}),2));
  assert.throws(()=>parseLosBookBackup(JSON.stringify({...backup(2),bookId:1}),1));
  assert.equal(isStoredLosLessonId("LOS1-L004"),false);
  assert.equal(isStoredLosLessonId("L004",1),true);
  assert.equal(isStoredLosLessonId("LOS2-L004",2),true);
  assert.deepEqual(parseTeacherSessions({"LOS1-L004":{...emptyTeacherSession(fixture(1),at),lessonId:"LOS1-L004"}}),{});
});

test("lesson metadata and completion reject another book's identity",()=>{
  assert.equal(validateTeacherLesson(fixture(1)).length,0);
  assert.equal(validateTeacherLesson(fixture(2)).length,0);
  assert.ok(validateTeacherLesson({...fixture(2),id:"L004"}).length>0);
  assert.ok(validateTeacherLesson({...fixture(2),externalCheck:"final"}).length>0);
  assert.ok(teacherCompletionBlockers(emptyTeacherSession(fixture(1),at),fixture(2),{}).length>0);
});
