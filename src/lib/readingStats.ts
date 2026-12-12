export function readingStats(body = '') {
  const wordCount = body.trim().split(/\s+/).filter(Boolean).length;
  return {
    wordCount,
    readingTimeMinutes: Math.max(1, Math.round(wordCount / 220)),
  };
}
