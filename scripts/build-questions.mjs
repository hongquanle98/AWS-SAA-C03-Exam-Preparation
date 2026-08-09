// scripts/build-questions.mjs
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parsePdfText } from "./lib/parsePdf.mjs";
import { parseSolutionsText } from "./lib/parseSolutions.mjs";
import { matchCorrectAnswer } from "./lib/matchAnswer.mjs";
import { assignDomain } from "./lib/assignDomain.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TOTAL_QUESTIONS = 684;

const PDF_PATH = path.join(ROOT, "AWS Certified Solutions Architect Associate SAA-C03.pdf");
const SOLUTIONS_PATH = path.join(ROOT, "AWS SAA-03 Solution.txt");
const MANUAL_ANSWERS_PATH = path.join(__dirname, "data", "manual-answers.json");
const OUTPUT_QUESTIONS_PATH = path.join(ROOT, "src", "data", "questions.json");
const NEEDS_REVIEW_PATH = path.join(__dirname, "data", "needs-review.json");
const REPORT_PATH = path.join(__dirname, "data", "build-questions.report.json");

function readManualAnswers() {
  if (!fs.existsSync(MANUAL_ANSWERS_PATH)) return {};
  return JSON.parse(fs.readFileSync(MANUAL_ANSWERS_PATH, "utf8"));
}

function main() {
  const pdfText = execSync(`pdftotext "${PDF_PATH}" -`, { maxBuffer: 1024 * 1024 * 20 }).toString("utf8");
  const solutionsText = fs.readFileSync(SOLUTIONS_PATH, "utf8");

  const pdfQuestions = parsePdfText(pdfText);
  const solutionBlocks = parseSolutionsText(solutionsText);
  const manualAnswers = readManualAnswers();

  const finalQuestions = [];
  const needsReview = [];
  const badPdfParse = [];

  for (let id = 1; id <= TOTAL_QUESTIONS; id++) {
    const pdfQuestion = pdfQuestions.get(id);
    if (!pdfQuestion) {
      badPdfParse.push(id);
      continue;
    }
    const { question, options, expectedCount } = pdfQuestion;
    const paragraphs = solutionBlocks.get(id);

    let correctAnswer = null;
    let explanation = paragraphs ? paragraphs.slice(1).join("\n\n") : "";

    if (paragraphs) {
      const matched = matchCorrectAnswer(paragraphs, options, expectedCount);
      correctAnswer = matched.correctAnswer;
    }

    let needsReviewFlag = false;
    if (!correctAnswer) {
      const manual = manualAnswers[String(id)];
      if (!manual) {
        needsReview.push({ id, question, options, expectedCount });
        continue;
      }
      correctAnswer = manual.correctAnswer;
      explanation = manual.explanation;
      needsReviewFlag = Boolean(manual.needsReview);
    } else if (!explanation) {
      // The correct answer was matched fine from the solutions text, but
      // the source solution block had no explanation paragraph beyond the
      // answer line itself (e.g. id 494). Allow a manual-answers.json entry
      // to supply just an explanation in that case, without touching the
      // already-matched correctAnswer.
      const manual = manualAnswers[String(id)];
      if (manual && manual.explanation) {
        explanation = manual.explanation;
        needsReviewFlag = Boolean(manual.needsReview);
      }
    }

    finalQuestions.push({
      id,
      domain: assignDomain(`${question} ${explanation}`),
      question,
      options,
      correctAnswer,
      explanation,
      needsReview: needsReviewFlag,
    });
  }

  fs.mkdirSync(path.dirname(OUTPUT_QUESTIONS_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_QUESTIONS_PATH, JSON.stringify(finalQuestions, null, 2));

  fs.mkdirSync(path.dirname(NEEDS_REVIEW_PATH), { recursive: true });
  fs.writeFileSync(NEEDS_REVIEW_PATH, JSON.stringify(needsReview, null, 2));

  const report = {
    totalSourceQuestions: TOTAL_QUESTIONS,
    parsed: finalQuestions.length,
    needsReview: needsReview.length,
    badPdfParse,
    flaggedNeedsReview: finalQuestions.filter((q) => q.needsReview).map((q) => q.id),
  };
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2));

  console.log(`Parsed ${finalQuestions.length}/${TOTAL_QUESTIONS} questions.`);
  console.log(`${needsReview.length} questions still need manual answers -> ${NEEDS_REVIEW_PATH}`);
  if (badPdfParse.length) {
    console.log(`${badPdfParse.length} questions have no usable options in the source PDF: ${badPdfParse.join(", ")}`);
  }
}

main();
