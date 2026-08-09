export default function QuestionCard({
  question,
  revealed = false,
  onToggleReveal,
  onToggleBookmark,
  bookmarked = false,
  selected = [],
  onSelect,
  disabled = false,
}) {
  const isMultiAnswer = question.correctAnswer.length > 1;
  const inputType = isMultiAnswer ? "checkbox" : "radio";
  const groupName = `question-${question.id}-options`;

  function handlePick(letter) {
    if (disabled || !onSelect) return;
    if (isMultiAnswer) {
      const next = selected.includes(letter) ? selected.filter((l) => l !== letter) : [...selected, letter];
      onSelect(next);
    } else {
      onSelect([letter]);
    }
  }

  return (
    <div className="question-card">
      <div className="question-card-header">
        <span className="question-id">#{question.id}</span>
        <span className="domain-badge" data-domain={question.domain}>{question.domain}</span>
        {isMultiAnswer && <span className="choose-hint">Choose {question.correctAnswer.length}</span>}
        <button className={`bookmark-btn${bookmarked ? " active" : ""}`} onClick={onToggleBookmark}>
          {bookmarked ? "★ Bookmarked" : "☆ Bookmark"}
        </button>
      </div>
      <p>{question.question}</p>
      <ul className="options-list">
        {Object.entries(question.options).map(([letter, text]) => {
          const isSelected = selected.includes(letter);
          const isCorrectOption = question.correctAnswer.includes(letter);
          let className = "option";
          if (onSelect) className += isSelected ? " option-selected" : "";
          if (revealed) {
            if (isCorrectOption) className += " option-correct";
            else if (isSelected) className += " option-incorrect";
          }
          return (
            <li key={letter} className={className}>
              <label>
                <input
                  type={inputType}
                  name={groupName}
                  checked={isSelected}
                  disabled={disabled || !onSelect}
                  onChange={() => handlePick(letter)}
                />
                <strong>{letter}.</strong> {text}
              </label>
            </li>
          );
        })}
      </ul>
      {onToggleReveal && <button onClick={onToggleReveal}>{revealed ? "Hide answer" : "Show answer"}</button>}
      {revealed && question.needsReview && (
        <p className="needs-review-warning">⚠ Answer not fully verified — cross-check independently</p>
      )}
      {revealed && <p className="explanation">{question.explanation}</p>}
    </div>
  );
}
