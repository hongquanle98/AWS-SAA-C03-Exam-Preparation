export function isAnswerCorrect(chosen, correctAnswer) {
  if (chosen.length !== correctAnswer.length) return false;
  const correctSet = new Set(correctAnswer);
  return chosen.every((letter) => correctSet.has(letter));
}

export function scoreAttempt(questions, answersByQuestionId) {
  const domainBreakdown = {};
  const perQuestion = [];
  let correctCount = 0;

  for (const question of questions) {
    const chosen = answersByQuestionId[question.id] || [];
    const correct = isAnswerCorrect(chosen, question.correctAnswer);
    if (correct) correctCount++;

    perQuestion.push({ questionId: question.id, chosen, correct });

    const domainStats = domainBreakdown[question.domain] || { correct: 0, total: 0 };
    domainStats.total += 1;
    if (correct) domainStats.correct += 1;
    domainBreakdown[question.domain] = domainStats;
  }

  return {
    correct: correctCount,
    total: questions.length,
    percent: questions.length === 0 ? 0 : (correctCount / questions.length) * 100,
    domainBreakdown,
    perQuestion,
  };
}

export function selectWrongOrUnattempted(allQuestions, questionStats) {
  return allQuestions.filter((question) => {
    const stats = questionStats[String(question.id)];
    return !stats || stats.lastCorrect === false;
  });
}
