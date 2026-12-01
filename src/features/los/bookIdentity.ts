import type { LosDestination } from "./LosReferenceTools";

export type LosBookId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type LosLocation = {
  book: LosBookId | null;
  chapter: string | null;
  section: LosDestination;
};
type BookIndex = readonly { id: number; chapters: readonly { id: string }[] }[];

const bookSections = new Set<string>([
  "overview", "contents", "appendix", "dictionary", "path", "search",
  "midterm", "review", "review-ii", "progress", "final", "summary",
]);
const chapterSections = new Set<string>([
  "chapter", "text", "understand", "vocabulary", "grammar", "text-b", "text-c",
  "practice", "apply", "culture", "test", "cards",
]);

export function isLosBookId(value: unknown): value is LosBookId {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 8;
}

/** Resolve chapter IDs only within the selected book's catalog. */
export function parseLosBookHash(hash: string, books: BookIndex): LosLocation {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const number = /^[1-8]$/.test(parts[0] ?? "") ? Number(parts[0]) : null;
  const book = isLosBookId(number) ? books.find(item => item.id === number) : undefined;
  if (!book || !isLosBookId(book.id)) return { book: null, chapter: null, section: "overview" };
  const chapter = book.chapters.find(item => item.id === parts[1]);
  if (chapter) {
    const section = parts[2] ?? "chapter";
    return {
      book: book.id,
      chapter: chapter.id,
      section: chapterSections.has(section) ? section as LosDestination : "chapter",
    };
  }
  const section = parts[1] ?? "overview";
  return {
    book: book.id,
    chapter: null,
    section: bookSections.has(section) ? section as LosDestination : "overview",
  };
}

/** Book-qualified application identity; existing book-local storage IDs stay unchanged. */
export function losChapterIdentity(bookId: LosBookId, chapterId: string): string {
  return JSON.stringify([bookId, chapterId]);
}

/** A local exercise ID is never a series-global answer identity. */
export function losExerciseIdentity(bookId: LosBookId, chapterId: string, exerciseId: string): string {
  return JSON.stringify([bookId, chapterId, exerciseId]);
}

export type LosLessonIdentity = {
  bookId: LosBookId;
  number: number;
  canonicalId: string;
  storageId: string;
};

/**
 * The old Lxxx namespace belongs exclusively to LOS! 1. Its existing persisted
 * IDs must not be rewritten. Later books always have a prefixed lesson ID.
 * A qualified LOS1 alias may resolve to the original ID, not to a second record.
 */
export function parseLosLessonIdentity(id: string): LosLessonIdentity | null {
  const match = /^(?:LOS([1-8])-)?L(\d{3})$/.exec(id);
  if (!match) return null;
  const bookId = Number(match[1] ?? 1);
  const number = Number(match[2]);
  if (!isLosBookId(bookId) || number < 1) return null;
  const canonicalId = "LOS" + bookId + "-L" + match[2];
  return { bookId, number, canonicalId, storageId: bookId === 1 ? "L" + match[2] : canonicalId };
}

/** Accept only the actual persisted ID, never a second alias for LOS! 1. */
export function isStoredLosLessonId(id: string, bookId?: number): boolean {
  const identity = parseLosLessonIdentity(id);
  return identity !== null && identity.storageId === id &&
    (bookId === undefined || identity.bookId === bookId);
}
