export function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function findAnswerParagraph(paragraphs) {
  for (let i = 1; i < Math.min(paragraphs.length, 4); i++) {
    const p = paragraphs[i];
    if (p.length < 300 && !p.trim().endsWith("?") && /^[A-F]\./.test(p)) return p;
  }
  return null;
}

export function matchCorrectAnswer(paragraphs, options, expectedCount) {
  const optionEntries = Object.entries(options).map(([letter, text]) => [letter, normalizeText(text)]);

  const answerPara = findAnswerParagraph(paragraphs);
  if (answerPara) {
    const normAnswer = normalizeText(answerPara);
    const matches = optionEntries.filter(([, text]) => text.length > 0 && normAnswer.includes(text)).map(([letter]) => letter);
    if (matches.length === expectedCount) {
      return { correctAnswer: matches, confidence: "narrow" };
    }
  }

  const wholeNorm = normalizeText(paragraphs.join(" "));
  const wideMatches = optionEntries.filter(([, text]) => text.length > 0 && wholeNorm.includes(text)).map(([letter]) => letter);
  if (wideMatches.length === expectedCount) {
    return { correctAnswer: wideMatches, confidence: "wide" };
  }

  return { correctAnswer: null, confidence: null };
}
