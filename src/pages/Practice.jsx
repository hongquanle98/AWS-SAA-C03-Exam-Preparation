import { useRef, useState } from "react";
import questions from "../data/questions.json";
import { isAnswerCorrect, scoreAttempt, selectWrongOrUnattempted } from "../lib/scoring.js";
import {
  getSettings, getQuestionStats, recordAnswer, saveAttempt,
  getBookmarks, isBookmarked, toggleBookmark,
} from "../lib/storage.js";
import QuestionCard from "../components/QuestionCard.jsx";

const POOLS = {
  all: () => questions,
  bookmarked: () => questions.filter((q) => getBookmarks().includes(q.id)),
  wrongOrUnattempted: () => selectWrongOrUnattempted(questions, getQuestionStats()),
};

export default function Practice() {
  const [pool, setPool] = useState(null);
  const [poolName, setPoolName] = useState(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState([]);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState({});
  const [bookmarkVersion, setBookmarkVersion] = useState(0);
  const startedAtRef = useRef(null);

  const current = pool ? pool[index] : null;

  function startPool(name) {
    setPool(POOLS[name]());
    setPoolName(name);
    setIndex(0);
    setSelected([]);
    setRevealed(false);
    setAnswers({});
    startedAtRef.current = new Date().toISOString();
  }

  function submitAnswer() {
    const correct = isAnswerCorrect(selected, current.correctAnswer);
    recordAnswer(current.id, correct);
    setAnswers((prev) => ({ ...prev, [current.id]: selected }));
    setRevealed(true);
  }

  function finishSession(finalAnswers) {
    const result = scoreAttempt(pool, finalAnswers);
    saveAttempt({
      id: crypto.randomUUID(),
      name: getSettings().lastName || "Anonymous",
      mode: "practice",
      startedAt: startedAtRef.current,
      finishedAt: new Date().toISOString(),
      config: { numQuestions: pool.length, timeLimitMin: null, domainFilter: null, poolName },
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

  if (!pool) {
    return (
      <div>
        <h1>Practice</h1>
        <button onClick={() => startPool("all")}>All questions</button>
        <button onClick={() => startPool("bookmarked")}>Bookmarked only</button>
        <button onClick={() => startPool("wrongOrUnattempted")}>Wrong or unattempted</button>
      </div>
    );
  }

  if (pool.length === 0) {
    return <p>No questions in this pool. <button onClick={() => setPool(null)}>Back</button></p>;
  }

  if (!current) {
    return <p>Done! You went through {pool.length} question(s), saved to History. <button onClick={() => setPool(null)}>Back</button></p>;
  }

  return (
    <div>
      <p>Question {index + 1} of {pool.length}</p>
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
      {!revealed && (
        <button disabled={selected.length === 0} onClick={submitAnswer}>
          Submit answer
        </button>
      )}
      {revealed && <button onClick={next}>Next question</button>}
    </div>
  );
}
