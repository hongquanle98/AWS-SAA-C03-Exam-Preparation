// src/pages/Dashboard.jsx
import { Link } from "react-router-dom";
import questions from "../data/questions.json";
import { getExamHistory, getQuestionStats } from "../lib/storage.js";

export default function Dashboard() {
  const history = getExamHistory();
  const stats = getQuestionStats();
  const studiedCount = Object.keys(stats).length;
  const totalAttempts = Object.values(stats).reduce((sum, s) => sum + s.attempts, 0);
  const totalCorrect = Object.values(stats).reduce((sum, s) => sum + s.correct, 0);
  const averageAccuracy = totalAttempts === 0 ? null : Math.round((totalCorrect / totalAttempts) * 100);
  const lastAttempt = history[history.length - 1];

  return (
    <div>
      <h1>AWS SAA-C03 Exam Prep</h1>
      <p>{questions.length} questions available.</p>
      <p>Questions studied: {studiedCount}/{questions.length}</p>
      <p>Average accuracy: {averageAccuracy === null ? "—" : `${averageAccuracy}%`}</p>
      {lastAttempt && (
        <p>
          Last attempt: {lastAttempt.score.correct}/{lastAttempt.score.total} on{" "}
          {new Date(lastAttempt.finishedAt).toLocaleDateString()}
        </p>
      )}
      <nav className="dashboard-links">
        <Link to="/practice">Start practicing</Link>
        <Link to="/exam">Start a mock exam</Link>
        <Link to="/browse">Browse all questions</Link>
      </nav>
    </div>
  );
}
