import { useState } from 'react';
import ConjugationTable from './ConjugationTable';
import PracticeArea from './PracticeArea';

function GenderBadge({ gender, spanish }) {
  if (!gender) return null;
  const article = gender === 'masculine' ? 'el' : 'la';
  const label = gender === 'masculine' ? 'masculine / 男性名詞' : 'feminine / 女性名詞';
  return (
    <div className="gender-badge">
      <span className="article">{article} {spanish}</span>
      <span className={`gender-label ${gender}`}>{label}</span>
    </div>
  );
}

export default function WordCard({ word, lang }) {
  const [showPractice, setShowPractice] = useState(false);

  const meaning = lang === 'en'
    ? (Array.isArray(word.english) ? word.english[0] : word.english)
    : (Array.isArray(word.japanese) ? word.japanese[0] : word.japanese);

  const exampleTranslation = lang === 'en' ? word.example.english : word.example.japanese;

  return (
    <div className="word-card">
      <div className="word-spanish">{word.spanish}</div>
      <div className="word-pos">{word.partOfSpeech}</div>
      <div className="word-meaning">{meaning}</div>

      <GenderBadge gender={word.gender} spanish={word.spanish} />

      <div className="word-example">
        <div className="example-spanish">"{word.example.spanish}"</div>
        <div className="example-translation">— {exampleTranslation}</div>
      </div>

      {word.partOfSpeech === 'verb' && (
        <ConjugationTable conjugations={word.conjugations} />
      )}

      <button
        className="btn-practice-toggle"
        onClick={() => setShowPractice((v) => !v)}
      >
        {showPractice
          ? (lang === 'en' ? '▲ Hide Practice' : '▲ 練習を閉じる')
          : (lang === 'en' ? '✏️ Practice' : '✏️ 練習する')}
      </button>

      {showPractice && <PracticeArea word={word} lang={lang} />}
    </div>
  );
}
