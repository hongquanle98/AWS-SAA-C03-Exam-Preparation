import { describe, it, expect } from "vitest";
import { parsePdfText, detectExpectedCount, parseQuestionBlock } from "./parsePdf.mjs";

describe("detectExpectedCount", () => {
  it("detects single-answer questions", () => {
    expect(detectExpectedCount("Which solution meets these requirements?")).toBe(1);
  });
  it("detects choose two", () => {
    expect(detectExpectedCount("Which solutions meet these requirements? (Choose two.)")).toBe(2);
  });
  it("detects choose three", () => {
    expect(detectExpectedCount("Which steps are needed? (Choose three.)")).toBe(3);
  });
});

describe("parseQuestionBlock", () => {
  it("parses a 4-option block", () => {
    const block =
      "Topic 1\n\nSome question text here?\nA. Option A text B. Option B text C. Option C text D. Option D text";
    const result = parseQuestionBlock(block);
    expect(result.question).toBe("Some question text here?");
    expect(result.options).toEqual({
      A: "Option A text",
      B: "Option B text",
      C: "Option C text",
      D: "Option D text",
    });
    expect(result.expectedCount).toBe(1);
  });

  it("parses a 5-option choose-two block", () => {
    const block =
      "Topic 1\n\nWhich two? (Choose two.)\nA. Opt A B. Opt B C. Opt C D. Opt D E. Opt E";
    const result = parseQuestionBlock(block);
    expect(Object.keys(result.options)).toEqual(["A", "B", "C", "D", "E"]);
    expect(result.expectedCount).toBe(2);
  });

  it("returns null when an option is missing", () => {
    const block = "Topic 1\n\nBroken question A. B. C. D.";
    expect(parseQuestionBlock(block)).toBeNull();
  });
});

describe("parsePdfText", () => {
  it("extracts multiple questions keyed by id", () => {
    const text =
      "Question #1\n\nTopic 1\n\nFirst question?\nA. A1 B. B1 C. C1 D. D1\n\nQuestion #2\n\nTopic 1\n\nSecond question?\nA. A2 B. B2 C. C2 D. D2\n";
    const result = parsePdfText(text);
    expect(result.size).toBe(2);
    expect(result.get(1).question).toBe("First question?");
    expect(result.get(2).options.B).toBe("B2");
  });
});
