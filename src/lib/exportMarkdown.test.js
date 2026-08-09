import { describe, it, expect } from "vitest";
import { buildMarkdownReport } from "./exportMarkdown.js";

const questions = [
  {
    id: 1, domain: "secure", question: "Which service encrypts data at rest?",
    options: { A: "AWS KMS", B: "AWS WAF" }, correctAnswer: ["A"],
    explanation: "KMS manages encryption keys.",
  },
];

describe("buildMarkdownReport", () => {
  it("includes the overall score and details for missed questions only", () => {
    const scoreResult = {
      correct: 0, total: 1, percent: 0,
      domainBreakdown: { secure: { correct: 0, total: 1 } },
      perQuestion: [{ questionId: 1, chosen: ["B"], correct: false }],
    };
    const markdown = buildMarkdownReport(scoreResult, questions);
    expect(markdown).toContain("Score: 0/1 (0.0%)");
    expect(markdown).toContain("secure: 0/1");
    expect(markdown).toContain("Which service encrypts data at rest?");
    expect(markdown).toContain("Your answer: B");
    expect(markdown).toContain("Correct answer: A");
    expect(markdown).toContain("KMS manages encryption keys.");
  });

  it("omits the missed-questions section when everything was correct", () => {
    const scoreResult = {
      correct: 1, total: 1, percent: 100,
      domainBreakdown: { secure: { correct: 1, total: 1 } },
      perQuestion: [{ questionId: 1, chosen: ["A"], correct: true }],
    };
    const markdown = buildMarkdownReport(scoreResult, questions);
    expect(markdown).not.toContain("Which service encrypts data at rest?");
  });
});
