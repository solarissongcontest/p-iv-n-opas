import { examItems, questions, type ExamItem, type Question, type Topic } from "./content.ts";
import { correctAnswer } from "./answer.ts";
import { automaticItemScore, choicesByItem } from "./grading.ts";
export { correctAnswer, normalizeAnswer } from "./answer.ts";

export type PracticeAttempt = { id: string; questionId: string; correct: boolean; at: number };
export type ExamDraft = {
  id: string;
  gradingVersion?: 2 | undefined;
  choices?: Record<string, number[]> | undefined;
  answers: Record<string, string>;
  marked: Record<string, number[]>;
  submitted: boolean;
  at: number;
  section: number;
};
export type StudentState = { attempts: PracticeAttempt[]; drafts: ExamDraft[]; reviewed: string[] };
export const emptyState = (): StudentState => ({ attempts: [], drafts: [], reviewed: [] });
export function itemScore(item: ExamItem, draft: ExamDraft) {
  if (draft.gradingVersion === 2)
    return automaticItemScore(item, draft.answers[item.id] ?? "", draft.choices?.[item.id]);
  if (item.answers)
    return correctAnswer(draft.answers[item.id] ?? "", item.answers) ? item.points : 0;
  if (!draft.answers[item.id]?.trim()) return 0;
  return new Set(
    (draft.marked[item.id] ?? []).filter((i) => Number.isInteger(i) && i >= 0 && i < item.points),
  ).size;
}
export function answeredItem(item: ExamItem, draft: ExamDraft) {
  const hasText = Boolean(draft.answers[item.id]?.trim());
  const choices = draft.gradingVersion === 2 ? choicesByItem[item.id] : undefined;
  if (!choices?.length) return hasText;
  const complete = choices.every((q, i) => {
    const value = draft.choices?.[item.id]?.[i] ?? -1;
    return Number.isInteger(value) && value >= 0 && value < q.options.length;
  });
  return item.id.startsWith("e6-") ? complete : hasText && complete;
}
export function examScore(draft: ExamDraft) {
  return examItems.reduce((sum, item) => sum + itemScore(item, draft), 0);
}
export function mergeState(a: StudentState, b: StudentState): StudentState {
  const attempts = new Map([...a.attempts, ...b.attempts].map((x) => [x.id, x]));
  const drafts = new Map<string, ExamDraft>();
  for (const draft of [...a.drafts, ...b.drafts]) {
    const old = drafts.get(draft.id);
    if (
      !old ||
      (draft.submitted && !old.submitted) ||
      (draft.submitted === old.submitted && draft.at > old.at)
    )
      drafts.set(draft.id, draft);
  }
  return {
    attempts: [...attempts.values()].sort((x, y) => x.at - y.at).slice(-2000),
    drafts: [...drafts.values()].sort((x, y) => x.at - y.at).slice(-30),
    reviewed: [...new Set([...a.reviewed, ...b.reviewed])],
  };
}
export function recentByQuestion(state: StudentState) {
  const latest = new Map<string, PracticeAttempt>();
  for (const a of state.attempts) {
    const prior = latest.get(a.questionId);
    if (!prior || prior.at <= a.at) latest.set(a.questionId, a);
  }
  return latest;
}
export function recommend(state: StudentState, topic?: Topic): Question[] {
  const latest = recentByQuestion(state);
  const pool = questions.filter((q) => !topic || q.topic === topic);
  const perTopic = (t: Topic) => {
    const known = pool.filter((q) => q.topic === t && latest.has(q.id));
    if (known.length < 3) return 2;
    const rate = known.filter((q) => latest.get(q.id)?.correct).length / known.length;
    return rate >= 0.8 ? 4 : rate >= 0.5 ? 3 : 2;
  };
  return [...pool].sort((a, b) => {
    const rank = (q: Question) => {
      const prev = latest.get(q.id);
      return prev && !prev.correct
        ? -100
        : prev
          ? 100 + prev.at / 1e14
          : Math.abs(q.difficulty - perTopic(q.topic)) * 10;
    };
    return rank(a) - rank(b) || a.id.localeCompare(b.id);
  });
}

// The whole-number thresholds stay fixed; each passing interval is split into
// four approximately equal bands. A failed attempt always receives grade 4.
export const gradeBands = [
  { min: 0, grade: "4" },
  { min: 25, grade: "5" },
  { min: 29, grade: "5+" },
  { min: 33, grade: "5,5" },
  { min: 37, grade: "6−" },
  { min: 40, grade: "6" },
  { min: 44, grade: "6+" },
  { min: 48, grade: "6,5" },
  { min: 52, grade: "7−" },
  { min: 55, grade: "7" },
  { min: 59, grade: "7+" },
  { min: 63, grade: "7,5" },
  { min: 67, grade: "8−" },
  { min: 70, grade: "8" },
  { min: 74, grade: "8+" },
  { min: 78, grade: "8,5" },
  { min: 82, grade: "9−" },
  { min: 85, grade: "9" },
  { min: 88, grade: "9+" },
  { min: 90, grade: "9,5" },
  { min: 93, grade: "10−" },
  { min: 95, grade: "10" },
] as const;

export function practiceGrade(points: number): string {
  return [...gradeBands].reverse().find((band) => points >= band.min)?.grade ?? "4";
}
