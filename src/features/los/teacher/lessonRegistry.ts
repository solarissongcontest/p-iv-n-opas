import type { TeacherLesson } from "./engine.ts";
import { parseLosLessonIdentity } from "../bookIdentity.ts";
import {canonicalizeLosTeacherLesson} from "./canonicalTeacherLessons.ts";
import {canonicalizeReviewI} from "./canonicalReviewI.ts";
import {canonicalizeReviewII} from "./canonicalReviewII.ts";
import { getLosTeacherLesson as getEarlierLesson } from "./lessonL004.ts";
import { LOS1_L031_TEACHER } from "./lessonL031.ts";
import { LOS1_L032_TEACHER } from "./lessonL032.ts";
import { LOS1_L033_TEACHER } from "./lessonL033.ts";
import { LOS1_L034_TEACHER } from "./lessonL034.ts";
import { LOS1_L035_TEACHER } from "./lessonL035.ts";

/** Single shared Teacher 2.0 lookup. Never modify another session's lesson manuscript. */
const c06Lessons: readonly TeacherLesson[] = [
  LOS1_L031_TEACHER, LOS1_L032_TEACHER, LOS1_L033_TEACHER,
  LOS1_L034_TEACHER, LOS1_L035_TEACHER,
];
/** Historical authored manuscript lookup for regression tests and audit only.
 * Never use this method to present the student's live lessons, as it contains
 * references to former textbook editions. All UI uses getLosTeacherLesson.
 */
export function getOriginalLosTeacherLesson(id: string): TeacherLesson | undefined {
  const identity = parseLosLessonIdentity(id);
  // Only LOS! 1 manuscripts are registered at this point. Never feed a later
  // book's lesson number into the historical LOS! 1 lookup.
  if (!identity || identity.bookId !== 1) return undefined;
  const original = c06Lessons.find(lesson => lesson.id === identity.storageId) ??
    getEarlierLesson(identity.storageId);
  return original?.bookId === identity.bookId ? original : undefined;
}
/** Runtime always binds the original authored teaching to the current textbook. */
export function getLosTeacherLesson(id: string): TeacherLesson | undefined {
  const original=getOriginalLosTeacherLesson(id);
  return original?canonicalizeLosTeacherLesson(canonicalizeReviewII(canonicalizeReviewI(original))):undefined;
}
