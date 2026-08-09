import { describe, it, expect } from "vitest";
import { searchQuestions } from "./search.js";

const questions = [
  { id: 1, domain: "secure", question: "How do I encrypt an S3 bucket?", explanation: "Use KMS." },
  { id: 2, domain: "resilient", question: "How do I set up Auto Scaling?", explanation: "Use a launch template." },
  { id: 3, domain: "secure", question: "How do I rotate IAM credentials?", explanation: "Use Secrets Manager." },
];

describe("searchQuestions", () => {
  it("matches keyword against question or explanation, case-insensitively", () => {
    expect(searchQuestions(questions, { keyword: "kms" }).map((q) => q.id)).toEqual([1]);
    expect(searchQuestions(questions, { keyword: "AUTO SCALING" }).map((q) => q.id)).toEqual([2]);
  });

  it("filters by domain", () => {
    expect(searchQuestions(questions, { domain: "secure" }).map((q) => q.id)).toEqual([1, 3]);
  });

  it("filters by a bookmarked-id allowlist", () => {
    expect(searchQuestions(questions, { bookmarkedIds: [3] }).map((q) => q.id)).toEqual([3]);
  });

  it("combines filters", () => {
    expect(
      searchQuestions(questions, { keyword: "iam", domain: "secure", bookmarkedIds: [3] }).map((q) => q.id)
    ).toEqual([3]);
  });
});
