import { describe, it, expect } from "vitest";
import { matchCorrectAnswer } from "./matchAnswer.mjs";

const options = {
  A: "S3 Standard",
  B: "S3 Intelligent-Tiering",
  C: "S3 Standard-Infrequent Access (S3 Standard-IA)",
  D: "S3 One Zone-Infrequent Access (S3 One Zone-IA)",
};

describe("matchCorrectAnswer", () => {
  it("matches via the short answer paragraph, not a fuzzy word overlap with the explanation", () => {
    const paragraphs = [
      "22] Which storage option meets these requirements?",
      "B. S3 Intelligent-Tiering",
      "S3 Intelligent-Tiering moves data automatically... charged at the same rate as S3 Standard for the frequent tier.",
    ];
    const result = matchCorrectAnswer(paragraphs, options, 1);
    expect(result.correctAnswer).toEqual(["B"]);
    expect(result.confidence).toBe("narrow");
  });

  it("falls back to whole-block matching when there is no short answer paragraph", () => {
    const wideOptions = { A: "Use Amazon Athena", B: "Use Redshift", C: "Use Glue", D: "Use EMR" };
    const paragraphs = [
      "2] A single paragraph block: the question and the answer text run together, so there is no separate short answer paragraph. Use Amazon Athena directly with Amazon S3 to run the queries as needed because it is serverless and requires no changes.",
    ];
    const result = matchCorrectAnswer(paragraphs, wideOptions, 1);
    expect(result.correctAnswer).toEqual(["A"]);
    expect(result.confidence).toBe("wide");
  });

  it("returns null when the expected number of options cannot be confidently matched", () => {
    const paragraphs = ["207]"];
    const result = matchCorrectAnswer(paragraphs, options, 1);
    expect(result.correctAnswer).toBeNull();
    expect(result.confidence).toBeNull();
  });
});
