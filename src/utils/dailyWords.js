import { vocabulary } from '../data/vocabulary';

export function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Returns the 10 words for today.
 * If they are already stored in dailyLog for today, returns those same words.
 * Otherwise, picks the next 10 un-learned words from the vocab list.
 * Cycles back to the beginning when all words have been learned.
 */
export function getTodaysWords(progress) {
  const today = getTodayDate();
  const existingLog = progress.dailyLog[today];

  if (existingLog?.wordIds?.length === 10) {
    return existingLog.wordIds
      .map((id) => vocabulary.find((w) => w.id === id))
      .filter(Boolean);
  }

  const learnedSet = new Set(progress.learnedWordIds);
  let unlearned = vocabulary.filter((w) => !learnedSet.has(w.id));

  // If all words are learned, cycle from the beginning
  if (unlearned.length === 0) {
    unlearned = [...vocabulary];
  }

  const selected = unlearned.slice(0, 10);
  return selected;
}

export function getTodaysWordIds(progress) {
  return getTodaysWords(progress).map((w) => w.id);
}
