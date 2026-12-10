export function normalizeAnswer(value: string) {
  return value.normalize("NFC").trim().replace(/\s+/g, " ").replace(/["“]/g, "”");
}
export function correctAnswer(value: string, alternatives: string[]) {
  return alternatives.some((a) => normalizeAnswer(a) === normalizeAnswer(value));
}
