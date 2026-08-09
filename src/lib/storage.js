const SETTINGS_KEY = "saa_settings";
const BOOKMARKS_KEY = "saa_bookmarks";
const QUESTION_STATS_KEY = "saa_question_stats";
const EXAM_HISTORY_KEY = "saa_exam_history";

function readJSON(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getSettings() {
  return readJSON(SETTINGS_KEY, { theme: "light", lastName: "" });
}

export function updateSettings(partial) {
  writeJSON(SETTINGS_KEY, { ...getSettings(), ...partial });
}

export function getBookmarks() {
  return readJSON(BOOKMARKS_KEY, []);
}

export function isBookmarked(questionId) {
  return getBookmarks().includes(questionId);
}

export function toggleBookmark(questionId) {
  const current = getBookmarks();
  const next = current.includes(questionId)
    ? current.filter((id) => id !== questionId)
    : [...current, questionId];
  writeJSON(BOOKMARKS_KEY, next);
}

export function getQuestionStats() {
  return readJSON(QUESTION_STATS_KEY, {});
}

export function recordAnswer(questionId, correct) {
  const stats = getQuestionStats();
  const key = String(questionId);
  const existing = stats[key] || { attempts: 0, correct: 0, lastCorrect: false };
  stats[key] = {
    attempts: existing.attempts + 1,
    correct: existing.correct + (correct ? 1 : 0),
    lastCorrect: correct,
  };
  writeJSON(QUESTION_STATS_KEY, stats);
}

export function getExamHistory() {
  return readJSON(EXAM_HISTORY_KEY, []);
}

export function saveAttempt(attempt) {
  const history = getExamHistory();
  writeJSON(EXAM_HISTORY_KEY, [...history, attempt]);
}
