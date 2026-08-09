import { describe, it, expect } from "vitest";
import { isAnswerCorrect, scoreAttempt, selectWrongOrUnattempted } from "./scoring.js";

const questions = [
  { id: 1, domain: "secure", correctAnswer: ["A"] },
  { id: 2, domain: "secure", correctAnswer: ["B", "D"] },
  { id: 3, domain: "resilient", correctAnswer: ["C"] },
];

describe("isAnswerCorrect", () => {
  it("is order-independent for multi-answer questions", () => {
    expect(isAnswerCorrect(["D", "B"], ["B", "D"])).toBe(true);
  });
  it("is false when the sets differ", () => {
    expect(isAnswerCorrect(["B"], ["B", "D"])).toBe(false);
  });
});

describe("scoreAttempt", () => {
  it("scores overall and per-domain results", () => {
    const answers = { 1: ["A"], 2: ["B"], 3: ["C"] };
    const result = scoreAttempt(questions, answers);
    expect(result).toEqual({
      correct: 2,
      total: 3,
      percent: (2 / 3) * 100,
      domainBreakdown: {
        secure: { correct: 1, total: 2 },
        resilient: { correct: 1, total: 1 },
      },
      perQuestion: [
        { questionId: 1, chosen: ["A"], correct: true },
        { questionId: 2, chosen: ["B"], correct: false },
        { questionId: 3, chosen: ["C"], correct: true },
      ],
    });
  });

  it("treats an unanswered question as incorrect with an empty chosen array", () => {
    const result = scoreAttempt(questions, { 1: ["A"] });
    expect(result.perQuestion[1]).toEqual({ questionId: 2, chosen: [], correct: false });
  });
});

describe("selectWrongOrUnattempted", () => {
  it("includes questions never attempted and questions last answered wrong", () => {
    const stats = {
      1: { attempts: 2, correct: 2, lastCorrect: true },
      2: { attempts: 1, correct: 0, lastCorrect: false },
    };
    const pool = selectWrongOrUnattempted(questions, stats);
    expect(pool.map((q) => q.id)).toEqual([2, 3]);
  });
});
