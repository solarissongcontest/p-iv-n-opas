import { test } from "node:test";
import {
  autoCriteria,
  choicesByItem,
  compareText,
  proofreadingCriteria,
  proofreadingModel,
  rewriteModels,
} from "../src/features/student/grading.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { exam, examItems, examTotal, lessons, questions } from "../src/features/student/content.ts";
import {
  diagnoseAnswer,
  getExamFeedback,
  practiceFeedback,
  entireTextModel,
} from "../src/features/student/feedback.ts";
import {
  correctAnswer,
  emptyState,
  examScore,
  mergeState,
  recommend,
  practiceGrade,
  gradeBands,
  type ExamDraft,
} from "../src/features/student/state.ts";
import {
  createProfileToken,
  verifyProfileToken,
  normalizeProfile,
  verifySetupCode,
  getProfile,
  profileCookie,
} from "../src/lib/profileSession.server.ts";

test("original eight-part 100 point exam and material are complete", () => {
  assert.equal(examTotal, 100);
  assert.deepEqual(
    exam.sections.map((s) => s.items.reduce((sum, i) => sum + i.points, 0)),
    [10, 10, 12, 12, 12, 14, 20, 10],
  );
  assert.equal(new Set(examItems.map((i) => i.id)).size, examItems.length);
  assert.equal(lessons.length, 14);
  assert.equal(questions.length, 58);
  for (const topic of ["compounds", "names", "dialogue"])
    for (const level of [1, 2, 3, 4])
      assert.ok(questions.some((q) => q.topic === topic && q.difficulty === level));
});
test("marking is case, spacing and punctuation sensitive but accepts sanctioned alternatives", () => {
  assert.ok(correctAnswer("tumman vihreä", ["tummanvihreä", "tumman vihreä"]));
  assert.ok(!correctAnswer("Suomen kieli", ["suomen kieli"]));
  assert.ok(!correctAnswer("Harry Potter-kirja", ["Harry Potter -kirja"]));
  assert.ok(!correctAnswer("”Varo!”, hän huusi.", ["”Varo!” hän huusi."]));
});
test("exam full credit and blank manual work never gains points", () => {
  const draft: ExamDraft = {
    id: "draft",
    at: 1,
    submitted: true,
    section: 0,
    answers: {},
    marked: {},
  };
  for (const item of examItems) {
    draft.answers[item.id] = item.answers?.[0] ?? "open answer";
    if (item.rubric) draft.marked[item.id] = item.rubric.map((_, i) => i);
  }
  assert.equal(examScore(draft), 100);
  assert.equal(practiceGrade(100), "10");
  draft.answers["e8-0"] = "";
  assert.equal(examScore(draft), 90);
});
test("state sync deduplicates attempts, preserves submission and prioritizes mistakes", () => {
  const state = emptyState();
  const first = questions[0]!;
  state.attempts = [{ id: "a", questionId: first.id, correct: false, at: 1 }];
  const draft: ExamDraft = { id: "d", at: 1, answers: {}, marked: {}, submitted: true, section: 0 };
  state.drafts = [draft];
  const later = emptyState();
  later.drafts = [{ ...draft, at: 2, submitted: false }];
  assert.equal(mergeState(state, later).drafts[0]?.submitted, true);
  assert.equal(mergeState(state, state).attempts.length, 1);
  assert.equal(recommend(state)[0]?.id, first.id);
});
test("profile tokens expire, cannot be forged, and do not authorize a different profile", () => {
  const secret = "test-secret-for-isolated-unit-test";
  const token = createProfileToken("Sofia", secret, 1000);
  assert.equal(verifyProfileToken(token, secret, 1001), "Sofia");
  assert.equal(verifyProfileToken(token + "x", secret, 1001), null);
  assert.equal(verifyProfileToken(token, "another-secret", 1001), null);
  assert.equal(verifyProfileToken(token, secret, 1000 + 181 * 24 * 3600 * 1000), null);
  assert.equal(normalizeProfile(" sofia "), "Sofia");
  assert.equal(verifySetupCode("Arthur", "a", {}), false);
  assert.equal(
    verifySetupCode("Sofia", "test-code-at-least-24-chars", {
      SOFIA_DEVICE_SETUP_CODE: "test-code-at-least-24-chars",
    }),
    true,
  );
  const request = new Request("https://example.test/api/profile-session", {
    headers: { cookie: "opk_profile_v1=" + createProfileToken("Sofia", secret) },
  });
  assert.equal(getProfile(request, secret), "Sofia");
  assert.match(profileCookie(request, token), /HttpOnly; SameSite=Strict; Max-Age=.*; Secure/);
});
test("student storage is server-only and Arthur API gates on own profile", () => {
  const read = (p: string) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
  assert.match(read("src/routes/api.device-auth.ts"), /getProfile\(request\) !== "Arthur"/);
  assert.match(read("src/routes/api.sofia-progress.ts"), /getProfile\(request\)\s*!==\s*"Sofia"/);
  assert.match(
    read("supabase/migrations/20261210193329_student_profile_progress.sql"),
    /revoke all .* public, anon, authenticated/,
  );
  assert.match(read("src/routes/__root.tsx"), /<ProfileGate><Outlet \/><\/ProfileGate>/);
});

test("every practice and exam item has a detailed teaching explanation and transfer example", () => {
  assert.equal(Object.keys(practiceFeedback).length, questions.length);
  for (const q of questions) {
    const feedback = practiceFeedback[q.id];
    assert.ok(feedback, q.id);
    assert.ok(feedback.why.length >= 70 && feedback.remember.length >= 25, q.id);
  }
  for (const item of examItems) {
    const feedback = getExamFeedback(item.id);
    assert.ok(feedback, item.id);
    assert.ok(feedback.why.length >= 55 && feedback.remember.length >= 20, item.id);
  }
  assert.match(entireTextModel, /Etelä-Suomeen/);
  assert.match(entireTextModel, /Harry Potter -kirjaa/);
  assert.match(entireTextModel, /”Se riittää.” Isä avasi auton oven/);
});
test("feedback diagnoses demonstrable errors without penalizing accepted alternatives", () => {
  assert.match(diagnoseAnswer("helsinki", ["Helsinki"]) ?? "", /alkukirjain/);
  assert.match(diagnoseAnswer("koulu kirja", ["koulukirja"]) ?? "", /välilyönti/);
  assert.match(diagnoseAnswer("sadeennuste", ["sade-ennuste"]) ?? "", /Yhdysmerkki/);
  assert.match(diagnoseAnswer("- Hei!", ["– Hei!"]) ?? "", /vuorosanaviiva/);
  assert.match(diagnoseAnswer("”Miksi?”, hän kysyi.", ["”Miksi?” hän kysyi."]) ?? "", /välimerkki/);
  assert.match(diagnoseAnswer("", ["Helsinki"]) ?? "", /Et vielä kirjoittanut/);
  assert.match(diagnoseAnswer("Turku", ["Helsinki"]) ?? "", /kirjainten tai sanojen/);
  assert.equal(diagnoseAnswer("tumman vihreä", ["tummanvihreä", "tumman vihreä"]), null);
  assert.equal(diagnoseAnswer('"Olen valmis."', ["”Olen valmis.”"]), null);
});

test("new exam is scored automatically, from empty to full 100 marks", () => {
  const d: ExamDraft = {
    id: "new",
    gradingVersion: 2,
    choices: {},
    answers: {},
    marked: {},
    submitted: true,
    at: 1,
    section: 0,
  };
  assert.equal(examScore(d), 0);
  for (const item of examItems) {
    d.answers[item.id] = rewriteModels(item)[0] ?? "";
    d.choices![item.id] = (choicesByItem[item.id] ?? []).map((q) => q.correct);
    const criteria = autoCriteria(item, d.answers[item.id]!, d.choices![item.id]);
    assert.equal(criteria.length, item.points, item.id);
    assert.ok(
      criteria.every((c) => c.passed),
      item.id,
    );
  }
  assert.equal(examScore(d), 100);
  d.answers["e8-0"] = "";
  assert.equal(examScore(d), 90);
});
test("proofreading awards separate correction points and accepts both colour spellings", () => {
  const score = (text: string) => proofreadingCriteria(text).filter((c) => c.passed).length;
  assert.equal(score(proofreadingModel), 10);
  assert.equal(score(proofreadingModel.replace("tumman vihreitä", "tummanvihreitä")), 10);
  const capitalization = proofreadingCriteria(
    proofreadingModel.replace("Etelä-Suomeen", "etelä-suomeen"),
  );
  assert.equal(capitalization[1]?.passed, true);
  assert.equal(capitalization[2]?.passed, false);
  const hyphen = proofreadingCriteria(proofreadingModel.replace("Etelä-Suomeen", "Etelä Suomeen"));
  assert.equal(hyphen[1]?.passed, false);
  assert.equal(hyphen[2]?.passed, true);
  assert.equal(score(proofreadingModel.replace("Harry Potter -kirjaa", "Harry Potter-kirjaa")), 9);
  assert.equal(score(proofreadingModel.replace("tumman vihreitä", "tumman-vihreitä")), 9);
  assert.equal(score(examItems.find((i) => i.id === "e8-0")!.prompt), 1);
  assert.equal(score(""), 0);
  assert.equal(
    score("Viime viikolla Etelä-Suomeen koko ajan englanninkielisen Harry Potter -kirjaa"),
    0,
  );
});
test("dialogue and justification points are independently graded", () => {
  const dialogue = examItems.find((i) => i.id === "e5-0")!;
  assert.deepEqual(
    autoCriteria(dialogue, "”Olen valmis”, sanoi Aino.").map((c) => c.passed),
    [true, true],
  );
  assert.deepEqual(
    autoCriteria(dialogue, "”Olen valmis.” sanoi Aino.").map((c) => c.passed),
    [true, false],
  );
  assert.deepEqual(
    autoCriteria(dialogue, "Olen valmis sanoi Aino.").map((c) => c.passed),
    [false, false],
  );
  const reason = examItems.find((i) => i.id === "e7-0")!;
  assert.deepEqual(
    autoCriteria(reason, "Hän asuu Pohjois-Euroopassa.", [0]).map((c) => c.passed),
    [true, false],
  );
  assert.deepEqual(
    autoCriteria(reason, "Hän asuu pohjois-Euroopassa.", [1]).map((c) => c.passed),
    [false, true],
  );
});
test("visual correction diff preserves text and never marks an accepted answer", () => {
  const result = compareText("Harry Potter-kirja", ["Harry Potter -kirja"]);
  assert.ok(result.parts.some((p) => p.kind === "added" && p.text === " "));
  assert.equal(
    result.parts
      .filter((p) => p.kind !== "added")
      .map((p) => p.text)
      .join(""),
    "Harry Potter-kirja",
  );
  assert.equal(
    result.parts
      .filter((p) => p.kind !== "removed")
      .map((p) => p.text)
      .join(""),
    "Harry Potter -kirja",
  );
  assert.ok(
    compareText("tummanvihreä", ["tumman vihreä", "tummanvihreä"]).parts.every(
      (p) => p.kind === "same",
    ),
  );
});
test("school marks include plus, half and minus grades with exactly 25 points to pass", () => {
  const expected = [
    [0, "4"],
    [24, "4"],
    [25, "5"],
    [28, "5"],
    [29, "5+"],
    [33, "5,5"],
    [39, "6−"],
    [40, "6"],
    [44, "6+"],
    [48, "6,5"],
    [54, "7−"],
    [55, "7"],
    [59, "7+"],
    [63, "7,5"],
    [69, "8−"],
    [70, "8"],
    [74, "8+"],
    [78, "8,5"],
    [84, "9−"],
    [85, "9"],
    [88, "9+"],
    [90, "9,5"],
    [94, "10−"],
    [95, "10"],
    [100, "10"],
  ] as const;
  for (const [points, grade] of expected) assert.equal(practiceGrade(points), grade);
  for (let i = 0; i < gradeBands.length; i++) {
    const band = gradeBands[i]!;
    const upper = (gradeBands[i + 1]?.min ?? 101) - 1;
    for (let points = band.min; points <= upper; points++) {
      assert.equal(practiceGrade(points), band.grade);
    }
  }
});
