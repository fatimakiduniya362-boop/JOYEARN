import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, ChevronRight, Trash2 } from 'lucide-react';
import {
  findBoardPaperById,
  type BoardPaperItem,
} from '../data/boardPastPapersCatalog';
import {
  isPaperSavedInList,
  loadSavedPapers,
  removeSavedPaper,
  subscribeSavedPapers,
  syncSavedPapersFromCloud,
  toggleSavedPaper,
} from '../services/savedPapersService';
import { soundService } from '../services/soundService';
import type { SavedPaperEntry } from '../types/pastPapers';
import { PastPaperDetailView } from './PastPapersScreen';

interface SavedPapersScreenProps {
  userUid?: string | null;
  seniorMode?: boolean;
  onBrowsePapers?: () => void;
}

export const SavedPapersScreen: React.FC<SavedPapersScreenProps> = ({
  userUid = null,
  seniorMode = false,
  onBrowsePapers,
}) => {
  const [savedEntries, setSavedEntries] = useState<SavedPaperEntry[]>(() =>
    loadSavedPapers(userUid)
  );
  const [openedPaperId, setOpenedPaperId] = useState<string | null>(null);

  useEffect(() => {
    setSavedEntries(loadSavedPapers(userUid));
    const unsubscribe = subscribeSavedPapers(userUid, setSavedEntries);
    void syncSavedPapersFromCloud(userUid).then((synced) => {
      setSavedEntries(synced);
    });
    return unsubscribe;
  }, [userUid]);

  const resolvedItems = useMemo(() => {
    return savedEntries
      .map((entry) => ({
        entry,
        item: findBoardPaperById(entry.paperId),
      }))
      .filter((row): row is { entry: SavedPaperEntry; item: BoardPaperItem } => row.item !== null);
  }, [savedEntries]);

  const openedItem: BoardPaperItem | null = useMemo(
    () => (openedPaperId ? findBoardPaperById(openedPaperId) : null),
    [openedPaperId]
  );

  const handleRemove = (paperId: string) => {
    soundService.playClick();
    const updated = removeSavedPaper(paperId, userUid);
    setSavedEntries(updated);
    if (openedPaperId === paperId) {
      setOpenedPaperId(null);
    }
  };

  if (openedItem) {
    return (
      <PastPaperDetailView
        paper={openedItem.record}
        meta={{
          classLabel: openedItem.classLabel,
          boardName: openedItem.boardName,
          categoryLabel: openedItem.categoryLabel,
          availabilityLabel: openedItem.availabilityLabel,
          displayTitle: openedItem.title,
          academicYear: openedItem.academicYear,
          examinationType: openedItem.examinationType,
          paperType: openedItem.paperType,
          categoryBucket: openedItem.categoryBucket,
          questionCount: openedItem.questionCount,
          answerVerificationStatus: openedItem.answerVerificationStatus,
          isPracticeBank: Boolean(openedItem.isPracticeBank),
        }}
        userUid={userUid}
        seniorMode={seniorMode}
        isSaved={isPaperSavedInList(savedEntries, openedItem.id)}
        onToggleSave={() => {
          soundService.playClick();
          const result = toggleSavedPaper(
            {
              id: openedItem.id,
              year: openedItem.year,
              subject: openedItem.subjectTitle,
              paperTitle: openedItem.title,
              classLabel: openedItem.classLabel,
              boardName: openedItem.boardName,
              categoryLabel: openedItem.categoryLabel,
            },
            userUid
          );
          setSavedEntries(result.entries);
        }}
        onBack={() => {
          soundService.playClick();
          setOpenedPaperId(null);
        }}
        backLabel={seniorMode ? 'محفوظ پرچے' : 'Saved Papers'}
      />
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-pink-50 via-white to-rose-50/70 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-white px-4 pt-4 pb-28 space-y-4">
      {/* Header */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-pink-500/25 p-4 shadow-sm flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
            SAVED PAPERS
          </h1>
          <p className="text-xs font-extrabold tracking-wider text-pink-600 dark:text-pink-400 mt-1 tabular-nums">
            {resolvedItems.length === 0
              ? seniorMode
                ? 'آپ کی محفوظ شدہ لائبریری'
                : 'CLASSES 1–12 LIBRARY'
              : `${resolvedItems.length} ${resolvedItems.length === 1 ? 'SAVED PAPER' : 'SAVED PAPERS'}`}
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-white shadow-md shrink-0">
          <Bookmark className="w-6 h-6" strokeWidth={2.2} fill="currentColor" />
        </div>
      </div>

      {/* Empty State or Saved List */}
      {resolvedItems.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-8 text-center shadow-sm space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-pink-50 dark:bg-pink-950/50 border border-pink-100 dark:border-pink-500/30 flex items-center justify-center mx-auto text-pink-500">
            <Bookmark className="w-7 h-7" strokeWidth={1.9} />
          </div>
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-relaxed">
            No saved papers yet. Save a paper to see it here.
          </p>
          {onBrowsePapers && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onBrowsePapers();
              }}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-pink-500 hover:bg-pink-600 text-xs font-extrabold text-white shadow-sm transition-all active:scale-95"
            >
              <span>{seniorMode ? 'ماضی کے پرچے دیکھیں' : 'Browse Past Papers'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {resolvedItems.map(({ entry, item }) => {
            const cardTitle = item.title || entry.title;
            const statusClasses =
              item.availabilityLabel === 'Verified'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300'
                : item.availabilityLabel === 'Practice Ready'
                ? 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/60 dark:text-pink-300'
                : item.availabilityLabel === 'Solved (Review)' || item.availabilityLabel === 'Partial'
                ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300'
                : item.availabilityLabel === 'Key Only'
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300'
                : item.availabilityLabel === 'Official Portal'
                ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300'
                : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

            return (
              <article
                key={entry.paperId}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-200/90 dark:border-pink-500/40 shadow-sm overflow-hidden"
              >
                <div className="flex items-center justify-between gap-2.5 p-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setOpenedPaperId(item.id);
                    }}
                    className="flex-1 flex items-center gap-3 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-pink-500 rounded-xl"
                  >
                    <div className="w-[52px] h-[52px] rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex flex-col items-center justify-center shrink-0 text-white shadow-sm">
                      <span className="text-sm font-black leading-none tabular-nums">
                        {item.year}
                      </span>
                      <span className="text-[9px] font-bold text-pink-100 mt-1 uppercase tracking-wide">
                        C{item.classNumber}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="text-[14px] font-extrabold text-slate-900 dark:text-white truncate">
                        {cardTitle}
                      </h2>
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {item.classLabel} • {item.boardName}
                      </p>
                      <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusClasses}`}>
                        {item.availabilityLabel}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemove(entry.paperId);
                    }}
                    aria-label={`Remove ${cardTitle} from saved papers`}
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border border-pink-200 dark:border-slate-700 bg-pink-50 dark:bg-slate-800 text-pink-600 dark:text-pink-300 hover:bg-rose-500 hover:text-white hover:border-rose-500 transition-all active:scale-95"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{seniorMode ? 'ہٹائیں' : 'Remove'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
