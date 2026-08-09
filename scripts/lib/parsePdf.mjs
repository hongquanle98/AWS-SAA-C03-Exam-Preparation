const ALL_LETTERS = ["A", "B", "C", "D", "E", "F"];

export function detectExpectedCount(questionText) {
  if (/choose\s+three/i.test(questionText)) return 3;
  if (/choose\s+two/i.test(questionText)) return 2;
  return 1;
}

function buildOptionsRegex(letters) {
  const middle = letters
    .slice(0, -1)
    .map((letter) => `\\s*${letter}\\.\\s+([\\s\\S]*?)`)
    .join("");
  const lastLetter = letters[letters.length - 1];
  return new RegExp(`^([\\s\\S]*?)${middle}\\s*${lastLetter}\\.\\s+([\\s\\S]*)$`);
}

export function parseQuestionBlock(rawBlock) {
  const body = rawBlock.replace(/^Topic \d+\s*\n+/, "");
  const questionGuess = body.split(/\sA\.\s/)[0];
  const expectedCount = detectExpectedCount(questionGuess);
  const letters = ALL_LETTERS.slice(0, expectedCount + 3);
  const match = body.match(buildOptionsRegex(letters));
  if (!match) return null;

  const question = match[1].trim();
  const optionTexts = match.slice(2);
  if (!question || optionTexts.some((text) => !text.trim())) return null;

  const options = {};
  letters.forEach((letter, idx) => {
    options[letter] = optionTexts[idx].trim();
  });
  return { question, options, expectedCount };
}

export function parsePdfText(fullText) {
  const questions = new Map();
  const parts = fullText.split(/Question #(\d+)\s*\n+/).slice(1);
  for (let i = 0; i < parts.length; i += 2) {
    const id = Number(parts[i]);
    const parsed = parseQuestionBlock(parts[i + 1]);
    if (parsed) questions.set(id, parsed);
  }
  return questions;
}
