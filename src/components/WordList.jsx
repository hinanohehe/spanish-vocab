import WordCard from './WordCard';

export default function WordList({ words, lang, onStartTest }) {
  return (
    <div className="word-list-view">
      <div className="view-header">
        <h2>Today's Words / 今日の単語</h2>
        <p className="subtitle">Study these 10 words, then take the test.</p>
      </div>

      <div className="word-grid">
        {words.map((word) => (
          <WordCard key={word.id} word={word} lang={lang} />
        ))}
      </div>

      <div className="action-row">
        <button className="btn-primary" onClick={onStartTest}>
          テストを始める / Start Test
        </button>
      </div>
    </div>
  );
}
