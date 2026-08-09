import { useRef, useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { scoreAttempt } from "../lib/scoring.js";
import { generateId, recordAnswer, saveAttempt } from "../lib/storage.js";
import Timer from "../components/Timer.jsx";
import QuestionCard from "../components/QuestionCard.jsx";

export default function ExamRun() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({});
  const [index, setIndex] = useState(0);
  const startedAtRef = useRef(new Date().toISOString());

  if (!state) return <Navigate to="/exam" replace />;
  const { name, numQuestions, timeLimitMin, domainFilter, questionPool } = state;
  if (!questionPool || questionPool.length === 0) return <Navigate to="/exam" replace />;
  const current = questionPool[index];

  function finish() {
    const result = scoreAttempt(questionPool, answers);
    for (const entry of result.perQuestion) {
      recordAnswer(entry.questionId, entry.correct);
    }
    const attempt = {
      id: generateId(),
      name,
      mode: "exam",
      startedAt: startedAtRef.current,
      finishedAt: new Date().toISOString(),
      config: { numQuestions: questionPool.length, timeLimitMin, domainFilter },
      score: { correct: result.correct, total: result.total, percent: result.percent },
      domainBreakdown: result.domainBreakdown,
      answers: result.perQuestion,
    };
    saveAttempt(attempt);
    navigate(`/exam/result/${attempt.id}`, { state: { attempt } });
  }

  return (
    <div>
      <div className="exam-header">
        <p className="tagline">Question {index + 1} of {questionPool.length}</p>
        <Timer totalSeconds={timeLimitMin * 60} onExpire={finish} />
      </div>
      <QuestionCard
        question={current}
        selected={answers[current.id] || []}
        onSelect={(next) => setAnswers({ ...answers, [current.id]: next })}
      />
      <div className="toolbar">
        <button disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</button>
        {index < questionPool.length - 1 ? (
          <button onClick={() => setIndex(index + 1)}>Next</button>
        ) : (
          <button onClick={finish}>Submit exam</button>
        )}
      </div>
    </div>
  );
}
