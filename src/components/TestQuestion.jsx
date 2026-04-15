import { useState, useRef, useEffect } from 'react';
import ConjugationTable from './ConjugationTable';

function normalizeAnswer(str) {
  return str
    .trim()
    .toLowerCase()
    .replace(/[。、,.!?！？]/g, '')
    .normalize('NFC');
}

function isCorrect(input, word, lang) {
  const normalized = normalizeAnswer(input);
  const accepted = lang === 'en'
    ? (Array.isArray(word.english) ? word.english : [word.english])
    : (Array.isArray(word.japanese) ? word.japanese : [word.japanese]);

  return accepted.some((a) => normalizeAnswer(a) === normalized);
}

export default function TestQuestion({ word, lang, index, total, onResult }) {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState(null); // null | 'correct' | 'wrong'
  const inputRef = useRef(null);

  useEffect(() => {
    setInput('');
    setStatus(null);
    inputRef.current?.focus();
  }, [word.id]);

  function handleSubmit(e) {
    e.preventDefault();
    if (status) return; // already answered

    if (isCorrect(input, word, lang)) {
      setStatus('correct');
      setTimeout(() => onResult(true), 900);
    } else {
      setStatus('wrong');
    }
  }

  function handleNext() {
    onResult(false);
  }

  const placeholder = lang === 'en' ? 'Type in English…' : '日本語で入力…';
  const correctAnswers = lang === 'en'
    ? (Array.isArray(word.english) ? word.english : [word.english])
    : (Array.isArray(word.japanese) ? word.japanese : [word.japanese]);

  return (
    <div className="test-question">
      <div className="test-progress">
        {index + 1} / {total}
        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{ width: `${((index) / total) * 100}%` }}
          />
        </div>
      </div>

      <div className="question-prompt">
        <span className="question-label">
          {lang === 'en' ? 'What does this mean in English?' : 'この単語の日本語は？'}
        </span>
        <div className="question-word">{word.spanish}</div>
        <div className="question-pos">{word.partOfSpeech}</div>
      </div>

      <form onSubmit={handleSubmit} className="answer-form">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className={`answer-input ${status || ''}`}
          disabled={!!status}
          autoComplete="off"
          autoCapitalize="off"
        />
        {!status && (
          <button type="submit" className="btn-primary" disabled={!input.trim()}>
            Submit / 答える
          </button>
        )}
      </form>

      {status === 'correct' && (
        <div className="feedback correct">
          <span className="feedback-icon">✓</span> Correct! / 正解！
        </div>
      )}

      {status === 'wrong' && (
        <div className="answer-reveal">
          <div className="feedback wrong">
            <span className="feedback-icon">✗</span> Not quite. / 惜しい！
          </div>
          <div className="correct-answer">
            <strong>Correct answer / 正しい答え:</strong>{' '}
            {correctAnswers.join(' / ')}
          </div>
          <div className="reveal-example">
            <em>"{word.example.spanish}"</em>
            <div>
              {lang === 'en' ? word.example.english : word.example.japanese}
            </div>
          </div>

          {word.partOfSpeech === 'noun' && word.gender && (
            <div className="reveal-gender">
              {word.gender === 'masculine' ? 'el' : 'la'} {word.spanish} —{' '}
              {word.gender === 'masculine' ? 'masculine / 男性名詞' : 'feminine / 女性名詞'}
            </div>
          )}

          {word.partOfSpeech === 'verb' && (
            <ConjugationTable conjugations={word.conjugations} />
          )}

          <button className="btn-secondary" onClick={handleNext}>
            Next / 次へ →
          </button>
        </div>
      )}
    </div>
  );
}
