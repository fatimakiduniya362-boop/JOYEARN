/**
 * Lightweight daily quiz date/completion check with zero quiz-bank bundle dependency.
 * Keeps the 536 kB quiz database off the initial startup preload path.
 */
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isDailyQuizCompletedToday(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const today = getTodayDateString();
    return localStorage.getItem(`joyearn_daily_quiz_completed_${today}`) === 'true';
  } catch {
    return false;
  }
}
