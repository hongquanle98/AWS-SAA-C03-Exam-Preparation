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
      <h1>
        AWS SAA-C03 Exam Prep<span className="cursor">_</span>
      </h1>
      <p className="tagline">{questions.length} questions loaded and ready.</p>
      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-value">{studiedCount}/{questions.length}</span>
          <span className="stat-label">Questions studied</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{averageAccuracy === null ? "—" : `${averageAccuracy}%`}</span>
          <span className="stat-label">Average accuracy</span>
        </div>
        {lastAttempt && (
          <div className="stat-card">
            <span className="stat-value">{lastAttempt.score.correct}/{lastAttempt.score.total}</span>
            <span className="stat-label">Last attempt · {new Date(lastAttempt.finishedAt).toLocaleDateString()}</span>
          </div>
        )}
      </div>
      <nav className="dashboard-links">
        <Link to="/practice">Start practicing</Link>
        <Link to="/exam">Start a mock exam</Link>
        <Link to="/browse">Browse all questions</Link>
      </nav>
    </div>
  );
}
