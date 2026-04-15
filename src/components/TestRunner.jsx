import { useState } from 'react';
import TestQuestion from './TestQuestion';

export default function TestRunner({ words, lang, onPass, onBack }) {
  const [queue, setQueue] = useState([...words]);
  const [current, setCurrentIndex] = useState(0);
  const [wrongIds, setWrongIds] = useState(new Set());
  const [attempt, setAttempt] = useState(1);
  const [done, setDone] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: words.length });

  function handleResult(wasCorrect) {
    const word = queue[current];

    if (!wasCorrect) {
      setWrongIds((prev) => new Set([...prev, word.id]));
    }

    const nextIndex = current + 1;
    if (nextIndex < queue.length) {
      setCurrentIndex(nextIndex);
    } else {
      // End of queue
      const newWrongIds = wasCorrect
        ? wrongIds
        : new Set([...wrongIds, word.id]);

      if (newWrongIds.size === 0) {
        // All correct — passed!
        setScore({ correct: words.length, total: words.length });
        setDone(true);
        onPass(words.map((w) => w.id));
      } else {
        // Some wrong — show result, offer retry
        setScore({
          correct: words.length - newWrongIds.size,
          total: words.length,
        });
        setWrongIds(newWrongIds);
        setDone(true);
      }
    }
  }

  function handleRetry() {
    setQueue([...words]);
    setCurrentIndex(0);
    setWrongIds(new Set());
    setAttempt((a) => a + 1);
    setDone(false);
    setScore({ correct: 0, total: words.length });
  }

  if (done) {
    const passed = wrongIds.size === 0;
    return (
      <div className="test-result">
        {passed ? (
          <>
            <div className="result-celebration">🎉</div>
            <h2>Perfect! / 満点！</h2>
            <p className="result-score">
              {score.correct} / {score.total} correct
            </p>
            <p>You've mastered today's words!</p>
            <p>今日の単語をマスターしました！</p>
            <button className="btn-primary" onClick={onBack}>
              Back to Home / ホームへ
            </button>
          </>
        ) : (
          <>
            <div className="result-icon">📝</div>
            <h2>Keep going! / もう少し！</h2>
            <p className="result-score">
              {score.correct} / {score.total} correct
            </p>
            <p>Review the words and try again.</p>
            <p>単語を確認してもう一度挑戦しましょう。</p>
            <div className="result-actions">
              <button className="btn-primary" onClick={handleRetry}>
                Try Again / もう一度 (attempt {attempt + 1})
              </button>
              <button className="btn-secondary" onClick={onBack}>
                Back to Study / 単語に戻る
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="test-runner">
      <TestQuestion
        key={`${attempt}-${queue[current]?.id}`}
        word={queue[current]}
        lang={lang}
        index={current}
        total={queue.length}
        onResult={handleResult}
      />
    </div>
  );
}
