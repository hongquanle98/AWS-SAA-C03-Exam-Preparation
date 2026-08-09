import { describe, it, expect, beforeEach } from "vitest";
import {
  getSettings, updateSettings, getBookmarks, toggleBookmark, isBookmarked,
  getQuestionStats, recordAnswer, getExamHistory, saveAttempt, generateId,
} from "./storage.js";

beforeEach(() => {
  localStorage.clear();
});

describe("settings", () => {
  it("defaults to light theme and empty name", () => {
    expect(getSettings()).toEqual({ theme: "light", lastName: "" });
  });
  it("persists partial updates", () => {
    updateSettings({ theme: "dark" });
    updateSettings({ lastName: "Quan" });
    expect(getSettings()).toEqual({ theme: "dark", lastName: "Quan" });
  });
});

describe("bookmarks", () => {
  it("toggles a question id on and off", () => {
    expect(isBookmarked(12)).toBe(false);
    toggleBookmark(12);
    expect(isBookmarked(12)).toBe(true);
    expect(getBookmarks()).toEqual([12]);
    toggleBookmark(12);
    expect(isBookmarked(12)).toBe(false);
  });
});

describe("question stats", () => {
  it("accumulates attempts and correctness", () => {
    recordAnswer(5, true);
    recordAnswer(5, false);
    const stats = getQuestionStats();
    expect(stats["5"]).toEqual({ attempts: 2, correct: 1, lastCorrect: false });
  });
});

describe("generateId", () => {
  it("returns unique string ids across calls", () => {
    const ids = new Set([generateId(), generateId(), generateId()]);
    expect(ids.size).toBe(3);
    for (const id of ids) expect(typeof id).toBe("string");
  });

  it("falls back to a non-crypto id when crypto.randomUUID is unavailable (e.g. a non-secure-context custom domain before HTTPS is provisioned)", () => {
    const original = crypto.randomUUID;
    delete crypto.randomUUID;
    try {
      const id = generateId();
      expect(typeof id).toBe("string");
      expect(id.length).toBeGreaterThan(0);
    } finally {
      crypto.randomUUID = original;
    }
  });
});

describe("exam history", () => {
  it("appends attempts and returns them in order", () => {
    const attempt = {
      id: "a1", name: "Quan", mode: "practice",
      startedAt: "2026-01-01T00:00:00.000Z", finishedAt: "2026-01-01T00:10:00.000Z",
      config: { numQuestions: 5, timeLimitMin: null, domainFilter: null },
      score: { correct: 4, total: 5, percent: 80 },
      domainBreakdown: {}, answers: [],
    };
    saveAttempt(attempt);
    expect(getExamHistory()).toEqual([attempt]);
  });
});
