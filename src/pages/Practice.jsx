import { useRef, useState } from "react";
import questions from "../data/questions.json";
import { isAnswerCorrect, scoreAttempt, selectWrongOrUnattempted } from "../lib/scoring.js";
import {
  generateId, getSettings, getQuestionStats, recordAnswer, saveAttempt,
  getBookmarks, isBookmarked, toggleBookmark,
} from "../lib/storage.js";
import QuestionCard from "../components/QuestionCard.jsx";

const DOMAINS = ["secure", "resilient", "high-performing", "cost-optimized"];

const POOLS = {
  all: () => questions,
  bookmarked: () => questions.filter((q) => getBookmarks().includes(q.id)),
  wrongOrUnattempted: () => selectWrongOrUnattempted(questions, getQuestionStats()),
};

export default function Practice() {
  const [pool, setPool] = useState(null);
  const [poolName, setPoolName] = useState(null);
  const [domainChoice, setDomainChoice] = useState(DOMAINS[0]);
  const [activeDomain, setActiveDomain] = useState(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState({});
  const [bookmarkVersion, setBookmarkVersion] = useState(0);
  const startedAtRef = useRef(null);

  const current = pool ? pool[index] : null;

  function startPool(name, poolFn) {
    const buildPool = poolFn || POOLS[name];
    setPool(buildPool());
    setPoolName(name);
    setActiveDomain(name === "byDomain" ? domainChoice : null);
    setIndex(0);
    setSelected([]);
    setRevealed(false);
    setAnswers({});
    startedAtRef.current = new Date().toISOString();
  }

  function startByDomain() {
    startPool("byDomain", () => questions.filter((q) => q.domain === domainChoice));
  }

  function submitAnswer() {
    const correct = isAnswerCorrect(selected, current.correctAnswer);
    recordAnswer(current.id, correct);
    setAnswers((prev) => ({ ...prev, [current.id]: selected }));
    setRevealed(true);
  }

  function finishSession(finalAnswers, scoringPool = pool) {
    const result = scoreAttempt(scoringPool, finalAnswers);
    saveAttempt({
      id: generateId(),
      name: getSettings().lastName || "Anonymous",
      mode: "practice",
      startedAt: startedAtRef.current,
      finishedAt: new Date().toISOString(),
      config: { numQuestions: scoringPool.length, timeLimitMin: null, domainFilter: activeDomain, poolName },
      score: { correct: result.correct, total: result.total, percent: result.percent },
      domainBreakdown: result.domainBreakdown,
      answers: result.perQuestion,
    });
  }

  function next() {
    if (index === pool.length - 1) {
      finishSession({ ...answers, [current.id]: selected });
    }
    setIndex((i) => i + 1);
    setSelected([]);
    setRevealed(false);
  }

  function endSession() {
    // Only score/record the questions actually shown so far, not the
    // (possibly huge) original pool — otherwise ending early would report
    // a misleadingly low score against hundreds of "unattempted" questions.
    const presented = pool.slice(0, index + (revealed ? 1 : 0));
    if (presented.length > 0 && Object.keys(answers).length > 0) {
      finishSession(answers, presented);
    }
    setPool(null);
    setPoolName(null);
    setActiveDomain(null);
  }

  if (!pool) {
    return (
      <div>
        <h1>Practice</h1>
        <div className="pool-buttons">
          <button onClick={() => startPool("all")}>All questions</button>
          <button onClick={() => startPool("bookmarked")}>Bookmarked only</button>
          <button onClick={() => startPool("wrongOrUnattempted")}>Wrong or unattempted</button>
        </div>
        <div className="pool-buttons">
          <select value={domainChoice} onChange={(e) => setDomainChoice(e.target.value)}>
            {DOMAINS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <button onClick={startByDomain}>By domain</button>
        </div>
      </div>
    );
  }

  if (pool.length === 0) {
    return (
      <p>
        No questions in this pool. <button onClick={() => setPool(null)}>Back</button>
      </p>
    );
  }

  if (!current) {
    return (
      <p>
        Done! You went through {pool.length} question(s), saved to History.{" "}
        <button onClick={() => setPool(null)}>Back</button>
      </p>
    );
  }

  return (
    <div>
      <p className="tagline">Question {index + 1} of {pool.length}</p>
      <QuestionCard
        question={current}
        selected={selected}
        onSelect={revealed ? undefined : setSelected}
        disabled={revealed}
        revealed={revealed}
        bookmarked={isBookmarked(current.id)}
        onToggleBookmark={() => {
          toggleBookmark(current.id);
          setBookmarkVersion((v) => v + 1);
        }}
      />
      <div className="toolbar">
        {!revealed && (
          <button disabled={selected.length === 0} onClick={submitAnswer}>
            Submit answer
          </button>
        )}
        {revealed && <button onClick={next}>Next question</button>}
        <button onClick={endSession}>End session</button>
      </div>
    </div>
  );
}
