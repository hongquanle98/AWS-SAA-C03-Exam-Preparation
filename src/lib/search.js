export function searchQuestions(questions, filters = {}) {
  const { keyword, domain, bookmarkedIds } = filters;
  const lowerKeyword = keyword ? keyword.toLowerCase() : "";

  return questions.filter((question) => {
    if (lowerKeyword) {
      const haystack = `${question.question} ${question.explanation}`.toLowerCase();
      if (!haystack.includes(lowerKeyword)) return false;
    }
    if (domain && question.domain !== domain) return false;
    if (bookmarkedIds && !bookmarkedIds.includes(question.id)) return false;
    return true;
  });
}
