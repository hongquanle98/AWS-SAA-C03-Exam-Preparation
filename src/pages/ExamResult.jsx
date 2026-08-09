// src/pages/ExamResult.jsx
import { useLocation, useParams, Navigate } from "react-router-dom";
import questions from "../data/questions.json";
import { getExamHistory } from "../lib/storage.js";
import { buildMarkdownReport } from "../lib/exportMarkdown.js";
import QuestionCard from "../components/QuestionCard.jsx";

const questionsById = new Map(questions.map((q) => [q.id, q]));

export default function ExamResult() {
  const { attemptId } = useParams();
  const { state } = useLocation();
  const attempt = state?.attempt || getExamHistory().find((a) => a.id === attemptId);

  if (!attempt) return <Navigate to="/history" replace />;

  const scoreResult = {
    correct: attempt.score.correct,
    total: attempt.score.total,
    percent: attempt.score.percent,
    domainBreakdown: attempt.domainBreakdown,
    perQuestion: attempt.answers,
  };

  function copyMarkdown() {
    navigator.clipboard.writeText(buildMarkdownReport(scoreResult, questions));
  }

  function downloadMarkdown() {
    const blob = new Blob([buildMarkdownReport(scoreResult, questions)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `saa-result-${attempt.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <h1>Result: {attempt.score.correct}/{attempt.score.total} ({attempt.score.percent.toFixed(1)}%)</h1>
      <h2>Domain breakdown</h2>
      <ul className="domain-breakdown-list">
        {Object.entries(attempt.domainBreakdown).map(([domain, stats]) => (
          <li key={domain} data-domain={domain}>{domain}: {stats.correct}/{stats.total}</li>
        ))}
      </ul>
      <div className="toolbar">
        <button onClick={copyMarkdown}>Copy for AI review</button>
        <button onClick={downloadMarkdown}>Download .md</button>
      </div>
      <h2>Review</h2>
      {attempt.answers.map((entry) => {
        const question = questionsById.get(entry.questionId);
        if (!question) return null;
        return (
          <QuestionCard
            key={entry.questionId}
            question={question}
            revealed
            selected={entry.chosen}
          />
        );
      })}
    </div>
  );
}
