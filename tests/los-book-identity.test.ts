import assert from "node:assert/strict";
import test from "node:test";
import {
  isLosBookId, losChapterIdentity, losExerciseIdentity, parseLosBookHash,
  parseLosLessonIdentity,
} from "../src/features/los/bookIdentity.ts";

const books = Array.from({ length: 8 }, (_, index) => ({
  id: index + 1,
  chapters: [{ id: "01" }, ...(index === 0 ? [{ id: "02" }] : [])],
}));

test("chapter routes resolve within all eight distinct book catalogs", () => {
  for (const book of books) {
    assert.deepEqual(parseLosBookHash("#/" + book.id + "/01/text", books), {
      book: book.id, chapter: "01", section: "text",
    });
  }
  assert.deepEqual(parseLosBookHash("#/2/02/text", books), {
    book: 2, chapter: null, section: "overview",
  });
  assert.deepEqual(parseLosBookHash("#/1/02/cards", books), {
    book: 1, chapter: "02", section: "cards",
  });
});

test("legacy book navigation and unavailable catalog entries remain safe", () => {
  assert.deepEqual(parseLosBookHash("#/1/path", books), { book: 1, chapter: null, section: "path" });
  assert.deepEqual(parseLosBookHash("#/1/midterm", books), { book: 1, chapter: null, section: "midterm" });
  assert.deepEqual(parseLosBookHash("#/1/01", books), { book: 1, chapter: "01", section: "chapter" });
  assert.deepEqual(parseLosBookHash("#/2/01/invalid", books), { book: 2, chapter: "01", section: "chapter" });
  assert.deepEqual(parseLosBookHash("#/2/01/text", [{ id: 2, chapters: [] }]), {
    book: 2, chapter: null, section: "overview",
  });
  for (const invalid of ["#/", "#/9/01/text", "#/1e0", "#/0", "#/abc"]) {
    assert.deepEqual(parseLosBookHash(invalid, books), { book: null, chapter: null, section: "overview" });
  }
});

test("identical chapter and exercise numbers do not collide across books", () => {
  const chapterKeys = new Set<string>();
  const answerKeys = new Set<string>();
  for (let bookId = 1; bookId <= 8; bookId++) {
    if (!isLosBookId(bookId)) throw new Error("invalid fixture");
    chapterKeys.add(losChapterIdentity(bookId, "01"));
    answerKeys.add(losExerciseIdentity(bookId, "01", "C01-EX-01"));
  }
  assert.equal(chapterKeys.size, 8);
  assert.equal(answerKeys.size, 8);
  assert.notEqual(losExerciseIdentity(2, "01", "A/B"), losExerciseIdentity(2, "01/A", "B"));
});

test("legacy lesson storage keys survive qualified identity resolution", () => {
  assert.deepEqual(parseLosLessonIdentity("L002"), {
    bookId: 1, number: 2, canonicalId: "LOS1-L002", storageId: "L002",
  });
  assert.deepEqual(parseLosLessonIdentity("LOS1-L002"), parseLosLessonIdentity("L002"));
  const keys = new Set<string>();
  for (let book = 1; book <= 8; book++) {
    for (let n = 1; n <= 60; n++) {
      const id = "LOS" + book + "-L" + String(n).padStart(3, "0");
      const parsed = parseLosLessonIdentity(id);
      assert.ok(parsed);
      assert.equal(parsed.bookId, book);
      keys.add(parsed.storageId);
    }
  }
  assert.equal(keys.size, 480);
  for (const id of ["LOS9-L002", "LOS2-L2", "L000", "LOS2-L002-extra", "EM-L002"]) {
    assert.equal(parseLosLessonIdentity(id), null);
  }
});
