import { vocabulary } from '../data/vocabulary';

export default function ProgressDashboard({ progress, onBack, onReset }) {
  const totalWords = vocabulary.length;
  const learnedCount = progress.learnedWordIds.length;
  const streak = progress.streak;

  const days = Object.keys(progress.dailyLog).sort().slice(-14);

  return (
    <div className="progress-dashboard">
      <button className="btn-back" onClick={onBack}>← Back / 戻る</button>
      <h2>Progress / 進捗</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{streak}</div>
          <div className="stat-label">🔥 Day streak / 連続日数</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{learnedCount}</div>
          <div className="stat-label">✅ Words learned / 習得済み単語</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalWords - learnedCount}</div>
          <div className="stat-label">📚 Words remaining / 残り単語</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalWords}</div>
          <div className="stat-label">📖 Total words / 総単語数</div>
        </div>
      </div>

      {days.length > 0 && (
        <div className="calendar-section">
          <h3>Recent Activity / 最近の活動</h3>
          <div className="calendar-row">
            {days.map((date) => (
              <div
                key={date}
                className={`calendar-day ${progress.dailyLog[date]?.passed ? 'passed' : 'attempted'}`}
                title={date}
              >
                <div className="calendar-date">{date.slice(5)}</div>
                <div className="calendar-status">
                  {progress.dailyLog[date]?.passed ? '✓' : '○'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="danger-zone">
        <button className="btn-danger" onClick={() => {
          if (window.confirm('Reset all progress? / 全進捗をリセットしますか？')) {
            onReset();
            onBack();
          }
        }}>
          Reset Progress / 進捗をリセット
        </button>
      </div>
    </div>
  );
}
