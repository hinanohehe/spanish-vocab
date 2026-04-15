import { useState, useRef } from 'react';

export default function PracticeArea({ word, lang }) {
  const [sentence, setSentence] = useState('');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const abortRef = useRef(null);

  const meaning = lang === 'en'
    ? (Array.isArray(word.english) ? word.english[0] : word.english)
    : (Array.isArray(word.japanese) ? word.japanese[0] : word.japanese);

  async function handleCheck() {
    if (!sentence.trim() || loading) return;

    // Cancel any in-flight request
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setFeedback('');
    setDone(false);
    setLoading(true);

    try {
      const res = await fetch('/api/check-sentence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          word: word.spanish,
          meaning,
          partOfSpeech: word.partOfSpeech,
          sentence: sentence.trim(),
          lang,
        }),
        signal: controller.signal,
      });

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';

      while (true) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone) break;

        buf += decoder.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop(); // keep incomplete line

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const payload = line.slice(6).trim();
          if (payload === '[DONE]') {
            setDone(true);
            continue;
          }
          try {
            const { text, error } = JSON.parse(payload);
            if (error) {
              setFeedback((f) => f + '\n[Error from AI]');
            } else if (text) {
              setFeedback((f) => f + text);
            }
          } catch {
            // ignore malformed JSON
          }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setFeedback('Could not reach the AI server. Is it running?');
        setDone(true);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    if (abortRef.current) abortRef.current.abort();
    setSentence('');
    setFeedback('');
    setDone(false);
    setLoading(false);
  }

  return (
    <div className="practice-area">
      <p className="practice-prompt">
        {lang === 'en'
          ? `Write a sentence using "${word.spanish}"`
          : `「${word.spanish}」を使って文を作ってみましょう`}
      </p>

      <textarea
        className="practice-input"
        rows={3}
        value={sentence}
        onChange={(e) => setSentence(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleCheck();
        }}
        placeholder={lang === 'en' ? 'Type a Spanish sentence…' : 'スペイン語で文を書いてください…'}
        disabled={loading}
      />

      <div className="practice-actions">
        <button
          className="btn-primary"
          onClick={handleCheck}
          disabled={!sentence.trim() || loading}
        >
          {loading
            ? (lang === 'en' ? 'Checking…' : '確認中…')
            : (lang === 'en' ? 'Check Grammar' : '文法チェック')}
        </button>
        {(feedback || sentence) && (
          <button className="btn-secondary" onClick={handleReset}>
            {lang === 'en' ? 'Reset' : 'リセット'}
          </button>
        )}
      </div>

      {feedback && (
        <div className={`practice-feedback ${done ? 'done' : 'streaming'}`}>
          {feedback}
          {!done && <span className="cursor-blink">▌</span>}
        </div>
      )}
    </div>
  );
}
