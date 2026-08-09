import { useState } from "react";
import { useNavigate } from "react-router-dom";
import questions from "../data/questions.json";
import { getSettings, updateSettings } from "../lib/storage.js";

const DOMAINS = ["secure", "resilient", "high-performing", "cost-optimized"];

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function ExamSetup() {
  const navigate = useNavigate();
  const [name, setName] = useState(getSettings().lastName);
  const [numQuestions, setNumQuestions] = useState(65);
  const [timeLimitMin, setTimeLimitMin] = useState(130);
  const [domainFilter, setDomainFilter] = useState("");

  function start() {
    updateSettings({ lastName: name });
    const pool = domainFilter ? questions.filter((q) => q.domain === domainFilter) : questions;
    const effectiveNumQuestions = Math.max(1, numQuestions || 1);
    const selected = shuffle(pool).slice(0, Math.min(effectiveNumQuestions, pool.length));
    navigate("/exam/run", {
      state: { name, numQuestions: effectiveNumQuestions, timeLimitMin, domainFilter: domainFilter || null, questionPool: selected },
    });
  }

  return (
    <div>
      <h1>Start an exam</h1>
      <div className="form-grid">
        <label>
          Name
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Number of questions
          <input
            type="number"
            min="1"
            value={numQuestions}
            onChange={(e) => setNumQuestions(Number(e.target.value))}
          />
        </label>
        <label>
          Time limit (minutes)
          <input
            type="number"
            min="1"
            value={timeLimitMin}
            onChange={(e) => setTimeLimitMin(Number(e.target.value))}
          />
        </label>
        <label>
          Domain filter
          <select value={domainFilter} onChange={(e) => setDomainFilter(e.target.value)}>
            <option value="">All domains</option>
            {DOMAINS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </label>
        <button disabled={!name} onClick={start}>Start exam</button>
      </div>
    </div>
  );
}
