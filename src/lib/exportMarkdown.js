export function buildMarkdownReport(scoreResult, questions) {
  const questionsById = new Map(questions.map((q) => [q.id, q]));
  const lines = [];

  lines.push(`# AWS SAA-C03 Practice Result`);
  lines.push("");
  lines.push(`Score: ${scoreResult.correct}/${scoreResult.total} (${scoreResult.percent.toFixed(1)}%)`);
  lines.push("");
  lines.push(`## Domain breakdown`);
  for (const [domain, stats] of Object.entries(scoreResult.domainBreakdown)) {
    lines.push(`- ${domain}: ${stats.correct}/${stats.total}`);
  }

  const missed = scoreResult.perQuestion.filter((entry) => !entry.correct);
  if (missed.length > 0) {
    lines.push("");
    lines.push(`## Missed questions`);
    for (const entry of missed) {
      const question = questionsById.get(entry.questionId);
      if (!question) continue;
      lines.push("");
      lines.push(`### ${question.question}`);
      for (const [letter, text] of Object.entries(question.options)) {
        lines.push(`- ${letter}. ${text}`);
      }
      lines.push(`Your answer: ${entry.chosen.join(", ") || "(none)"}`);
      lines.push(`Correct answer: ${question.correctAnswer.join(", ")}`);
      lines.push(`Explanation: ${question.explanation}`);
    }
  }

  return lines.join("\n");
}
