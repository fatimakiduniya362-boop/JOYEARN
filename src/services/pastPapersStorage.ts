import type { ExplanationLanguage, PastPaperProgress } from '../types/pastPapers';

const STORAGE_PREFIX = 'joyearn_past_papers_progress_v1';

export const DEFAULT_PAST_PAPER_PROGRESS: PastPaperProgress = {
  completedQuestionIds: [],
  revisionQuestionIds: [],
  practiceSelections: {},
  preferredLanguage: 'both',
  updatedAt: 0,
};

function buildStorageKey(paperId: string, userUid?: string | null): string {
  const scope = userUid && userUid.trim().length > 0 ? userUid.trim() : 'guest';
  return `${STORAGE_PREFIX}:${scope}:${paperId}`;
}

export function loadPastPaperProgress(
  paperId: string,
  userUid?: string | null
): PastPaperProgress {
  try {
    const raw = localStorage.getItem(buildStorageKey(paperId, userUid));
    if (!raw) return { ...DEFAULT_PAST_PAPER_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<PastPaperProgress>;
    const lang: ExplanationLanguage =
      parsed.preferredLanguage === 'en' ||
      parsed.preferredLanguage === 'ur' ||
      parsed.preferredLanguage === 'both'
        ? parsed.preferredLanguage
        : 'both';
    return {
      completedQuestionIds: Array.isArray(parsed.completedQuestionIds)
        ? Array.from(new Set(parsed.completedQuestionIds.filter((x): x is string => typeof x === 'string')))
        : [],
      revisionQuestionIds: Array.isArray(parsed.revisionQuestionIds)
        ? Array.from(new Set(parsed.revisionQuestionIds.filter((x): x is string => typeof x === 'string')))
        : [],
      practiceSelections:
        parsed.practiceSelections && typeof parsed.practiceSelections === 'object'
          ? { ...parsed.practiceSelections }
          : {},
      preferredLanguage: lang,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
    };
  } catch {
    return { ...DEFAULT_PAST_PAPER_PROGRESS };
  }
}

export function savePastPaperProgress(
  paperId: string,
  progress: PastPaperProgress,
  userUid?: string | null
): void {
  try {
    localStorage.setItem(
      buildStorageKey(paperId, userUid),
      JSON.stringify({
        ...progress,
        updatedAt: Date.now(),
      })
    );
  } catch {
    // Ignore storage quota errors inside restricted WebViews
  }
}

export function toggleQuestionIdInList(list: string[], questionId: string): string[] {
  return list.includes(questionId)
    ? list.filter((id) => id !== questionId)
    : [...list, questionId];
}
