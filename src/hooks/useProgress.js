import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

function defaultProgress() {
  return {
    learnedWordIds: [],
    dailyLog: {},
    streak: 0,
  };
}

export function useProgress(userId) {
  const [progress, setProgress] = useState(defaultProgress());
  const [loading, setLoading] = useState(true);

  // Load progress from Firestore when userId is available
  useEffect(() => {
    if (!userId) return;
    const ref = doc(db, 'users', userId);
    getDoc(ref)
      .then((snap) => {
        if (snap.exists()) {
          setProgress(snap.data());
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Firestore load error:', err);
        setLoading(false); // unblock the UI even on error
      });
  }, [userId]);

  // Write the updated progress to Firestore (fire-and-forget)
  const updateProgress = useCallback((updater) => {
    setProgress((prev) => {
      const next = updater(prev);
      const ref = doc(db, 'users', userId);
      setDoc(ref, next);
      return next;
    });
  }, [userId]);

  const setDailyWords = useCallback((date, wordIds) => {
    updateProgress((prev) => ({
      ...prev,
      dailyLog: {
        ...prev.dailyLog,
        [date]: {
          wordIds,
          passed: prev.dailyLog[date]?.passed ?? false,
        },
      },
    }));
  }, [updateProgress]);

  const markDayPassed = useCallback((date, wordIds) => {
    updateProgress((prev) => {
      const alreadyPassed = prev.dailyLog[date]?.passed;

      const newLearnedIds = [...new Set([...prev.learnedWordIds, ...wordIds])];

      let newStreak = prev.streak;
      if (!alreadyPassed) {
        const yesterday = getPreviousDate(date);
        const passedYesterday = prev.dailyLog[yesterday]?.passed ?? false;
        newStreak = passedYesterday ? prev.streak + 1 : 1;
      }

      return {
        ...prev,
        learnedWordIds: newLearnedIds,
        streak: newStreak,
        dailyLog: {
          ...prev.dailyLog,
          [date]: {
            wordIds,
            passed: true,
          },
        },
      };
    });
  }, [updateProgress]);

  const resetProgress = useCallback(() => {
    const fresh = defaultProgress();
    setProgress(fresh);
    const ref = doc(db, 'users', userId);
    setDoc(ref, fresh);
  }, [userId]);

  return {
    progress,
    loading,
    setDailyWords,
    markDayPassed,
    resetProgress,
  };
}

function getPreviousDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}
