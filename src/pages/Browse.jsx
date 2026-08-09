import { useMemo, useState } from "react";
import questions from "../data/questions.json";
import { searchQuestions } from "../lib/search.js";
import { getBookmarks, toggleBookmark, isBookmarked } from "../lib/storage.js";
import QuestionCard from "../components/QuestionCard.jsx";

const DOMAINS = ["secure", "resilient", "high-performing", "cost-optimized"];

export default function Browse() {
  const [keyword, setKeyword] = useState("");
  const [domain, setDomain] = useState("");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [revealedId, setRevealedId] = useState(null);
  const [bookmarkVersion, setBookmarkVersion] = useState(0);

  const results = useMemo(() => {
    return searchQuestions(questions, {
      keyword,
      domain: domain || null,
      bookmarkedIds: bookmarkedOnly ? getBookmarks() : null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword, domain, bookmarkedOnly, bookmarkVersion]);

  return (
    <div>
      <h1>Browse & Search</h1>
      <div className="toolbar">
        <input
          type="text"
          placeholder="Search questions and explanations..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <select value={domain} onChange={(e) => setDomain(e.target.value)}>
          <option value="">All domains</option>
          {DOMAINS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <label>
          <input type="checkbox" checked={bookmarkedOnly} onChange={(e) => setBookmarkedOnly(e.target.checked)} />
          Bookmarked only
        </label>
      </div>
      <p className="tagline">{results.length} question(s)</p>
      {results.map((question) => (
        <QuestionCard
          key={question.id}
          question={question}
          revealed={revealedId === question.id}
          onToggleReveal={() => setRevealedId(revealedId === question.id ? null : question.id)}
          bookmarked={isBookmarked(question.id)}
          onToggleBookmark={() => {
            toggleBookmark(question.id);
            setBookmarkVersion((v) => v + 1);
          }}
        />
      ))}
    </div>
  );
}
