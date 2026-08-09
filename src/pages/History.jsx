import { Link } from "react-router-dom";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { getExamHistory } from "../lib/storage.js";

export default function History() {
  const history = getExamHistory();

  const trend = history.map((attempt, idx) => ({
    attempt: idx + 1,
    percent: attempt.score.percent,
  }));

  const domainTotals = {};
  for (const attempt of history) {
    for (const [domain, stats] of Object.entries(attempt.domainBreakdown)) {
      const existing = domainTotals[domain] || { correct: 0, total: 0 };
      existing.correct += stats.correct;
      existing.total += stats.total;
      domainTotals[domain] = existing;
    }
  }
  const domainChartData = Object.entries(domainTotals).map(([domain, stats]) => ({
    domain,
    accuracy: stats.total === 0 ? 0 : Math.round((stats.correct / stats.total) * 100),
  }));

  if (history.length === 0) {
    return <p>No attempts yet. Try a Practice session or an Exam first.</p>;
  }

  return (
    <div>
      <h1>History & Stats</h1>

      <h2>Score trend</h2>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={trend}>
          <XAxis dataKey="attempt" />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Line type="monotone" dataKey="percent" stroke="#4f8ef7" />
        </LineChart>
      </ResponsiveContainer>

      <h2>Accuracy by domain</h2>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={domainChartData}>
          <XAxis dataKey="domain" />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Bar dataKey="accuracy" fill="#4f8ef7" />
        </BarChart>
      </ResponsiveContainer>

      <h2>Attempts</h2>
      <ul>
        {history.map((attempt) => {
          const durationMin = Math.round(
            (new Date(attempt.finishedAt) - new Date(attempt.startedAt)) / 60000
          );
          return (
            <li key={attempt.id}>
              <Link to={`/exam/result/${attempt.id}`}>
                {attempt.name} — {new Date(attempt.finishedAt).toLocaleString()} — {attempt.score.correct}/{attempt.score.total} — {durationMin} min
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
