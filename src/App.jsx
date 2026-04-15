import { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import { useProgress } from './hooks/useProgress';
import { getTodaysWords, getTodaysWordIds, getTodayDate } from './utils/dailyWords';
import AuthGate from './components/AuthGate';
import LanguageToggle from './components/LanguageToggle';
import WordList from './components/WordList';
import TestRunner from './components/TestRunner';
import ProgressDashboard from './components/ProgressDashboard';
import './App.css';

const VIEWS = {
  HOME: 'home',
  STUDY: 'study',
  TEST: 'test',
  PROGRESS: 'progress',
};

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [view, setView] = useState(VIEWS.HOME);
  const [lang, setLang] = useState('en');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  const { progress, loading: progressLoading, setDailyWords, markDayPassed, resetProgress } =
    useProgress(user?.uid);

  const today = getTodayDate();
  const todaysWords = getTodaysWords(progress);
  const todayLog = progress.dailyLog[today];
  const alreadyPassedToday = todayLog?.passed ?? false;

  useEffect(() => {
    if (!user || progressLoading) return;
    if (!progress.dailyLog[today]) {
      const ids = getTodaysWordIds(progress);
      setDailyWords(today, ids);
    }
  }, [today, user, progressLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  function handlePass(wordIds) {
    markDayPassed(today, wordIds);
    setView(VIEWS.HOME);
  }

  function toggleLang() {
    setLang((l) => (l === 'en' ? 'jp' : 'en'));
  }

  if (authLoading) {
    return <div className="app-loading">Loading…</div>;
  }

  if (!user) {
    return <AuthGate />;
  }

  if (progressLoading) {
    return <div className="app-loading">Loading your progress…</div>;
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <span
            className="app-title"
            onClick={() => setView(VIEWS.HOME)}
            style={{ cursor: 'pointer' }}
          >
            🇪🇸 Spanish Vocab
          </span>
        </div>
        <div className="header-right">
          <LanguageToggle lang={lang} onToggle={toggleLang} />
          <button
            className="btn-icon"
            onClick={() => setView(VIEWS.PROGRESS)}
            title="Progress / 進捗"
          >
            📊
          </button>
          <button
            className="btn-icon"
            onClick={() => signOut(auth)}
            title="Sign out"
            style={{ fontSize: '1rem' }}
          >
            🚪
          </button>
        </div>
      </header>

      <main className="app-main">
        {view === VIEWS.HOME && (
          <HomeView
            streak={progress.streak}
            learnedCount={progress.learnedWordIds.length}
            today={today}
            alreadyPassedToday={alreadyPassedToday}
            wordCount={todaysWords.length}
            onStudy={() => setView(VIEWS.STUDY)}
            onTest={() => setView(VIEWS.TEST)}
          />
        )}

        {view === VIEWS.STUDY && (
          <WordList
            words={todaysWords}
            lang={lang}
            onStartTest={() => setView(VIEWS.TEST)}
          />
        )}

        {view === VIEWS.TEST && (
          <TestRunner
            words={todaysWords}
            lang={lang}
            onPass={handlePass}
            onBack={() => setView(VIEWS.HOME)}
          />
        )}

        {view === VIEWS.PROGRESS && (
          <ProgressDashboard
            progress={progress}
            onBack={() => setView(VIEWS.HOME)}
            onReset={resetProgress}
          />
        )}
      </main>
    </div>
  );
}

function HomeView({ streak, learnedCount, today, alreadyPassedToday, wordCount, onStudy, onTest }) {
  const dateLabel = new Date(today + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="home-view">
      <div className="home-hero">
        <div className="home-flag">🇪🇸</div>
        <h1>Spanish Vocab</h1>
        <p className="home-subtitle">10 words a day / 1日10単語</p>
      </div>

      <div className="home-date">{dateLabel}</div>

      <div className="home-stats">
        <div className="home-stat">
          <span className="home-stat-value">{streak}</span>
          <span className="home-stat-label">🔥 streak</span>
        </div>
        <div className="home-stat">
          <span className="home-stat-value">{learnedCount}</span>
          <span className="home-stat-label">✅ learned</span>
        </div>
      </div>

      {alreadyPassedToday ? (
        <div className="completed-today">
          <div className="completed-icon">🎉</div>
          <p>You completed today&apos;s lesson!</p>
          <p>今日のレッスンを完了しました！</p>
          <button className="btn-secondary" onClick={onStudy}>
            Review Words / 単語を復習する
          </button>
        </div>
      ) : (
        <div className="home-actions">
          <button className="btn-primary btn-large" onClick={onStudy}>
            <span className="btn-main">今日の単語を学ぶ</span>
            <span className="btn-sub">Study Today&apos;s {wordCount} Words</span>
          </button>
          <button className="btn-secondary" onClick={onTest}>
            テストに挑戦する / Take the Test
          </button>
        </div>
      )}
    </div>
  );
}
