import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Search,
  X,
} from 'lucide-react';
import {
  BOARD_CLASSES_CATALOG,
  BOARD_EXAM_CLASSES_CATALOG,
  BOARD_EXAM_CLASS_NUMBERS,
  HSSC_GROUPS,
  PAPER_CATEGORY_BUCKET_LABELS,
  PRACTICE_ONLY_CLASSES_CATALOG,
  doesSubjectBelongToHsscGroup,
  getAllPracticeBanksForClass,
  getClassEntryByNumber,
  getPapersForClass,
  getPracticeBankForClassSubject,
  searchBoardPapers,
  type BoardId,
  type BoardPaperItem,
  type ClassStageFilter,
} from '../data/boardPastPapersCatalog';
import { getPastPaperIntegritySummary } from '../data/class5MathPastPapers';
import { CoverageChecklistCard } from './CoverageChecklistCard';
import { ScienceDiagram } from './ScienceDiagram';
import {
  loadPastPaperProgress,
  savePastPaperProgress,
  toggleQuestionIdInList,
} from '../services/pastPapersStorage';
import {
  isPaperSavedInList,
  loadSavedPapers,
  subscribeSavedPapers,
  syncSavedPapersFromCloud,
  toggleSavedPaper,
} from '../services/savedPapersService';
import { soundService } from '../services/soundService';
import type {
  ExplanationLanguage,
  HsscGroupId,
  PaperCategoryBucket,
  PastPaperProgress,
  PastPaperQuestion,
  PastPaperRecord,
  SavedPaperEntry,
} from '../types/pastPapers';

export const PastPapersBookIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="6.5"
      y="2.5"
      width="13"
      height="16"
      rx="2"
      transform="rotate(6 6.5 2.5)"
      fill="currentColor"
      fillOpacity="0.22"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <path
      d="M4 6.5C4 5.39543 4.89543 4.5 6 4.5H15C16.1046 4.5 17 5.39543 17 6.5V19.5C17 20.6046 16.1046 21.5 15 21.5H6C4.89543 21.5 4 20.6046 4 19.5V6.5Z"
      fill="currentColor"
      fillOpacity="0.12"
      stroke="currentColor"
      strokeWidth="1.75"
    />
    <path
      d="M7.2 9H13.8M7.2 12.2H13.8M7.2 15.4H11.2"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
  </svg>
);

export function formatPaperCardTitle(paper: Pick<PastPaperRecord, 'year' | 'subject'>): string {
  return `${paper.year} ${paper.subject}`;
}

const BOARD_STAGE_FILTERS: Array<{ id: ClassStageFilter; label: string }> = [
  { id: 'all', label: 'All Exam Classes (6)' },
  { id: 'exam_assessment', label: 'Assessment (5, 8)' },
  { id: 'ssc', label: 'SSC (9–10)' },
  { id: 'hssc', label: 'HSSC (11–12)' },
];

const CATEGORY_FILTER_OPTIONS: Array<{
  id: 'all' | Exclude<PaperCategoryBucket, 'practice_paper'>;
  label: string;
}> = [
  { id: 'all', label: 'All Papers' },
  { id: 'official_annual', label: 'Official Annual' },
  { id: 'official_model', label: 'Official Model' },
  { id: 'sba_assessment', label: 'SBA Assessment' },
];

function isBoardExamClass(classNumber: number): boolean {
  return (BOARD_EXAM_CLASS_NUMBERS as readonly number[]).includes(classNumber);
}

function parseMcqCorrectOption(correctAnswer: string): { letter: string; text: string } | null {
  const m = /^\(([a-dA-D])\)\s*(.*)$/.exec(correctAnswer.trim());
  if (!m) return null;
  return {
    letter: m[1].toUpperCase(),
    text: m[2].trim() || correctAnswer.trim(),
  };
}

type PaperViewMode = 'complete' | 'qa' | 'practice';

interface PastPapersScreenProps {
  userUid?: string | null;
  seniorMode?: boolean;
  onBack?: () => void;
}

export const PastPapersScreen: React.FC<PastPapersScreenProps> = ({
  userUid = null,
  seniorMode = false,
  onBack,
}) => {
  const [homeMode, setHomeMode] = useState<'board' | 'practice'>('board');
  const [selectedClassNumber, setSelectedClassNumber] = useState<number | null>(null);
  const [classSectionTab, setClassSectionTab] = useState<'official' | 'practice'>('official');
  const [selectedCategoryBucket, setSelectedCategoryBucket] = useState<
    'all' | Exclude<PaperCategoryBucket, 'practice_paper'>
  >('all');
  const [selectedHsscGroup, setSelectedHsscGroup] = useState<HsscGroupId>('all');
  const [selectedBoardId, setSelectedBoardId] = useState<BoardId | null>(null);
  const [selectedSubjectSlug, setSelectedSubjectSlug] = useState<string>('all');
  const [selectedPracticeSubjectSlug, setSelectedPracticeSubjectSlug] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
  const [stageFilter, setStageFilter] = useState<ClassStageFilter>('all');
  const [globalSearch, setGlobalSearch] = useState('');
  const [classSearch, setClassSearch] = useState('');
  const [practiceSearch, setPracticeSearch] = useState('');
  const [openedItem, setOpenedItem] = useState<BoardPaperItem | null>(null);

  const [savedEntries, setSavedEntries] = useState<SavedPaperEntry[]>(() =>
    loadSavedPapers(userUid)
  );

  useEffect(() => {
    setSavedEntries(loadSavedPapers(userUid));
    const unsubscribe = subscribeSavedPapers(userUid, setSavedEntries);
    void syncSavedPapersFromCloud(userUid).then((synced) => {
      setSavedEntries(synced);
    });
    return unsubscribe;
  }, [userUid]);

  const handleToggleSaveItem = (item: BoardPaperItem) => {
    soundService.playClick();
    const result = toggleSavedPaper(
      {
        id: item.id,
        year: item.year,
        subject: item.subjectTitle,
        paperTitle: item.title,
        classLabel: item.classLabel,
        boardName: item.boardName,
        categoryLabel: item.categoryLabel,
      },
      userUid
    );
    setSavedEntries(result.entries);
  };

  const selectedClass = useMemo(
    () => (selectedClassNumber !== null ? getClassEntryByNumber(selectedClassNumber) : null),
    [selectedClassNumber]
  );

  const activeBoard = useMemo(() => {
    if (!selectedClass) return null;
    return selectedClass.boards.find((b) => b.id === selectedBoardId) ?? selectedClass.boards[0];
  }, [selectedClass, selectedBoardId]);

  const classPapers = useMemo(() => {
    if (!selectedClass || !activeBoard) return [];
    return getPapersForClass(selectedClass.classNumber, activeBoard.id);
  }, [selectedClass, activeBoard]);

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(classPapers.map((item) => item.year)));
    return years.sort((a, b) => b - a);
  }, [classPapers]);

  const filteredClassPapers = useMemo(() => {
    const q = classSearch.trim().toLowerCase();
    return classPapers.filter((item) => {
      if (selectedCategoryBucket !== 'all' && item.categoryBucket !== selectedCategoryBucket) {
        return false;
      }
      if (
        selectedClass &&
        !doesSubjectBelongToHsscGroup(selectedClass.classNumber, selectedHsscGroup, item.subjectSlug)
      ) {
        return false;
      }
      if (selectedSubjectSlug !== 'all' && item.subjectSlug !== selectedSubjectSlug) {
        return false;
      }
      if (selectedYear !== 'all' && item.year !== selectedYear) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subjectTitle.toLowerCase().includes(q) ||
        item.subjectUrduTitle.toLowerCase().includes(q) ||
        item.boardName.toLowerCase().includes(q) ||
        item.classLabel.toLowerCase().includes(q) ||
        item.examinationType.toLowerCase().includes(q) ||
        item.academicYear.toLowerCase().includes(q) ||
        String(item.year).includes(q)
      );
    });
  }, [
    classPapers,
    selectedCategoryBucket,
    selectedClass,
    selectedHsscGroup,
    selectedSubjectSlug,
    selectedYear,
    classSearch,
  ]);

  const filteredBoardClasses = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return BOARD_EXAM_CLASSES_CATALOG.filter((cls) => {
      if (stageFilter === 'exam_assessment' && cls.classNumber !== 5 && cls.classNumber !== 8) {
        return false;
      }
      if (stageFilter === 'ssc' && cls.classNumber !== 9 && cls.classNumber !== 10) {
        return false;
      }
      if (stageFilter === 'hssc' && cls.classNumber !== 11 && cls.classNumber !== 12) {
        return false;
      }
      if (!q) return true;
      return (
        cls.label.toLowerCase().includes(q) ||
        cls.levelLabel.toLowerCase().includes(q) ||
        cls.authoritySummary.toLowerCase().includes(q) ||
        cls.boards.some((b) => b.name.toLowerCase().includes(q)) ||
        cls.subjects.some((s) => s.title.toLowerCase().includes(q))
      );
    });
  }, [stageFilter, globalSearch]);

  const filteredPracticeOnlyClasses = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return PRACTICE_ONLY_CLASSES_CATALOG.filter((cls) => {
      if (!q) return true;
      return (
        cls.label.toLowerCase().includes(q) ||
        cls.levelLabel.toLowerCase().includes(q) ||
        cls.subjects.some((s) => s.title.toLowerCase().includes(q))
      );
    });
  }, [globalSearch]);

  const filteredAllPracticeClasses = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return BOARD_CLASSES_CATALOG.filter((cls) => {
      if (!isBoardExamClass(cls.classNumber)) return false;
      if (!q) return true;
      return (
        cls.label.toLowerCase().includes(q) ||
        cls.subjects.some((s) => s.title.toLowerCase().includes(q))
      );
    });
  }, [globalSearch]);

  const globalPaperMatches = useMemo(() => {
    const q = globalSearch.trim();
    if (q.length < 2) return [];
    return searchBoardPapers(q);
  }, [globalSearch]);

  const openClass = (classNumber: number, preferredTab?: 'official' | 'practice') => {
    const cls = getClassEntryByNumber(classNumber);
    if (!cls) return;
    soundService.playClick();
    const isExam = isBoardExamClass(classNumber);
    setSelectedClassNumber(classNumber);
    setClassSectionTab(isExam ? (preferredTab ?? 'official') : 'practice');
    setSelectedCategoryBucket('all');
    setSelectedHsscGroup('all');
    setSelectedBoardId(cls.boards[0]?.id ?? null);
    setSelectedSubjectSlug('all');
    setSelectedPracticeSubjectSlug(cls.subjects[0]?.slug ?? '');
    setSelectedYear('all');
    setClassSearch('');
    setPracticeSearch('');
  };

  const openPracticeBankForItem = (item: BoardPaperItem) => {
    const bank = getPracticeBankForClassSubject(item.classNumber, item.subjectSlug);
    if (!bank) return;
    soundService.playClick();
    setOpenedItem(bank);
  };

  // LEVEL 3: PAPER READER
  if (openedItem) {
    const fallbackPracticeBank =
      !openedItem.isPracticeBank && openedItem.record.questions.length === 0
        ? getPracticeBankForClassSubject(openedItem.classNumber, openedItem.subjectSlug)
        : null;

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
        onToggleSave={() => handleToggleSaveItem(openedItem)}
        onOpenPractice={
          fallbackPracticeBank
            ? () => {
                soundService.playClick();
                setOpenedItem(fallbackPracticeBank);
              }
            : undefined
        }
        onBack={() => {
          soundService.playClick();
          setOpenedItem(null);
        }}
        backLabel={selectedClass ? selectedClass.label : seniorMode ? 'واپس' : 'Back'}
      />
    );
  }

  // LEVEL 2: INSIDE A SELECTED CLASS (Official / Exam Papers vs Practice Q&A — Strictly Separate)
  if (selectedClass && activeBoard) {
    const isExamClass = isBoardExamClass(selectedClass.classNumber);
    const isHsscClass = selectedClass.classNumber === 11 || selectedClass.classNumber === 12;
    const baseSubjectsForBoard =
      activeBoard.id === 'pectaa_model'
        ? selectedClass.subjects.filter((s) => Boolean(s.hasPectaaGrade8ModelPaper))
        : selectedClass.subjects;
    const availableSubjectsForBoard = baseSubjectsForBoard.filter((s) =>
      doesSubjectBelongToHsscGroup(selectedClass.classNumber, selectedHsscGroup, s.slug)
    );
    const activeHsscGroupDef = isHsscClass
      ? HSSC_GROUPS.find((g) => g.id === selectedHsscGroup) ?? null
      : null;

    const categoryCounts = {
      all: classPapers.length,
      official_annual: classPapers.filter((p) => p.categoryBucket === 'official_annual').length,
      official_model: classPapers.filter((p) => p.categoryBucket === 'official_model').length,
      sba_assessment: classPapers.filter((p) => p.categoryBucket === 'sba_assessment').length,
    };

    const classPracticeBanks = getAllPracticeBanksForClass(selectedClass.classNumber);
    const activePracticeBank =
      classPracticeBanks.find((b) => b.subjectSlug === selectedPracticeSubjectSlug) ??
      classPracticeBanks[0] ??
      null;
    const practiceTrim = practiceSearch.trim().toLowerCase();
    const visiblePracticeQuestions = (activePracticeBank?.record.questions ?? []).filter((q) => {
      if (!practiceTrim) return true;
      return (
        q.originalQuestionNumber.toLowerCase().includes(practiceTrim) ||
        q.questionText.toLowerCase().includes(practiceTrim) ||
        q.sectionLabel.toLowerCase().includes(practiceTrim) ||
        (q.topicTag ?? '').toLowerCase().includes(practiceTrim) ||
        q.correctAnswer.toLowerCase().includes(practiceTrim)
      );
    });

    const effectiveTab: 'official' | 'practice' = isExamClass ? classSectionTab : 'practice';
    const classHeading =
      effectiveTab === 'practice' && activePracticeBank
        ? `${selectedClass.label.toUpperCase()} – ${activePracticeBank.subjectTitle.toUpperCase()}`
        : `${selectedClass.label.toUpperCase()} – PAST PAPERS`;

    return (
      <div className="min-h-screen w-full bg-gradient-to-b from-pink-50 via-white to-rose-50/70 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-white px-4 pt-4 pb-28 space-y-3.5">
        {/* Class Header */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-pink-500/25 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setSelectedClassNumber(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-50 dark:bg-slate-800 hover:bg-pink-100 text-xs font-extrabold text-pink-600 dark:text-pink-300"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{seniorMode ? 'تمام کلاسیں' : 'All Classes'}</span>
            </button>
            <span className="px-2.5 py-1 rounded-full bg-pink-50 dark:bg-slate-800 border border-pink-100 dark:border-slate-700 text-[10px] font-extrabold text-pink-600 dark:text-pink-300">
              {effectiveTab === 'practice'
                ? isExamClass
                  ? 'Practice Material'
                  : 'Non-Board Practice Q&A'
                : activeBoard.shortName}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                {classHeading}
              </h1>
              <p className="text-xs font-semibold text-pink-600 dark:text-pink-400 mt-0.5">
                {effectiveTab === 'practice'
                  ? 'PRACTICE QUESTIONS & ANSWERS (Not an Official Paper)'
                  : `${selectedClass.levelLabel} • ${activeBoard.shortName}`}
              </p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-white font-black text-base shadow-sm shrink-0">
              {selectedClass.classNumber}
            </div>
          </div>

          {isExamClass ? (
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-pink-50/70 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 p-1">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setClassSectionTab('official');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold transition-all ${
                  effectiveTab === 'official'
                    ? 'bg-pink-500 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                Official Past Papers
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setClassSectionTab('practice');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold transition-all ${
                  effectiveTab === 'practice'
                    ? 'bg-pink-500 text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                Practice Q&amp;A
              </button>
            </div>
          ) : (
            <div className="rounded-xl bg-pink-50/70 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 px-3 py-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              {selectedClass.label} is not an official board examination class. Showing curriculum Practice Q&amp;A only.
            </div>
          )}
        </div>

        {effectiveTab === 'practice' ? (
          <div className="space-y-3">
            {/* Subject Selector Chips */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {classPracticeBanks.map((bank) => {
                const active = activePracticeBank?.id === bank.id;
                return (
                  <button
                    key={bank.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setSelectedPracticeSubjectSlug(bank.subjectSlug);
                      setPracticeSearch('');
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold border transition-all ${
                      active
                        ? 'bg-pink-500 border-pink-500 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-900 border-pink-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-pink-300'
                    }`}
                  >
                    {bank.subjectTitle} ({bank.record.questions.length})
                  </button>
                );
              })}
            </div>

            {activePracticeBank ? (
              <>
                {/* Action Bar: Search + Save + Full Reader */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-3 shadow-sm space-y-2.5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={practiceSearch}
                      onChange={(e) => setPracticeSearch(e.target.value)}
                      placeholder={`Search ${activePracticeBank.subjectTitle} topic or question...`}
                      aria-label={`Search ${activePracticeBank.title}`}
                      className="w-full rounded-xl bg-pink-50/50 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 pl-9 pr-8 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-pink-500"
                    />
                    {practiceSearch && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => setPracticeSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setOpenedItem(activePracticeBank);
                      }}
                      className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-xs font-extrabold text-white shadow-sm active:scale-[0.98]"
                    >
                      Open Full Study Reader (Quiz / EN–اردو)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSaveItem(activePracticeBank)}
                      aria-pressed={isPaperSavedInList(savedEntries, activePracticeBank.id)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all ${
                        isPaperSavedInList(savedEntries, activePracticeBank.id)
                          ? 'bg-pink-500 border-pink-500 text-white shadow-sm'
                          : 'bg-pink-50 dark:bg-slate-800 border-pink-200 dark:border-pink-500/35 text-pink-600 dark:text-pink-300'
                      }`}
                    >
                      <Bookmark
                        className="w-3.5 h-3.5"
                        fill={
                          isPaperSavedInList(savedEntries, activePracticeBank.id)
                            ? 'currentColor'
                            : 'none'
                        }
                      />
                      <span>
                        {isPaperSavedInList(savedEntries, activePracticeBank.id)
                          ? 'Saved'
                          : 'Save'}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    <span className="tabular-nums">
                      {visiblePracticeQuestions.length} Questions &amp; Answers
                    </span>
                    <span className="text-pink-600 dark:text-pink-400">
                      Separately labelled practice bank
                    </span>
                  </div>
                </div>

                {/* Inline Q&A Cards — Every Question With Answer Immediately Below */}
                {visiblePracticeQuestions.length === 0 ? (
                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-6 text-center text-xs font-bold text-slate-500">
                    No practice questions match your search.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visiblePracticeQuestions.map((q) => (
                      <InlinePracticeQACard key={q.id} question={q} />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-6 text-center text-xs font-bold text-slate-500">
                No practice questions available for this class yet.
              </div>
            )}
          </div>
        ) : (
          <>

        {/* Search + Category / Board / Group / Subject / Year Filters */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-3 shadow-sm space-y-2.5">
          {/* Category Buckets (Never Mix Annual / Model / SBA) */}
          <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {CATEGORY_FILTER_OPTIONS.filter((opt) =>
              opt.id === 'all' ? true : categoryCounts[opt.id] > 0 || selectedCategoryBucket === opt.id
            ).map((opt) => {
              const active = selectedCategoryBucket === opt.id;
              const count = opt.id === 'all' ? categoryCounts.all : categoryCounts[opt.id];
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSelectedCategoryBucket(opt.id);
                  }}
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition-all tabular-nums ${
                    active
                      ? 'bg-pink-500 border-pink-500 text-white shadow-sm'
                      : 'bg-pink-50/70 dark:bg-slate-800 border-pink-100 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={classSearch}
              onChange={(e) => setClassSearch(e.target.value)}
              placeholder={`Search ${selectedClass.label} by subject, board, or year...`}
              aria-label={`Search ${selectedClass.label} papers`}
              className="w-full rounded-xl bg-pink-50/50 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 pl-9 pr-8 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-pink-500"
            />
            {classSearch && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setClassSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2">
            {/* Board Selector */}
            {selectedClass.boards.length > 1 ? (
              <label className="block">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-1">
                  Board
                </span>
                <select
                  aria-label="Select Board"
                  value={activeBoard.id}
                  onChange={(e) => {
                    soundService.playClick();
                    setSelectedBoardId(e.target.value as BoardId);
                    setSelectedSubjectSlug('all');
                    setSelectedCategoryBucket('all');
                  }}
                  className="w-full rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 px-2.5 py-2 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-pink-500"
                >
                  {selectedClass.boards.map((board) => (
                    <option key={board.id} value={board.id}>
                      {board.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-1">
                  Authority
                </span>
                <div className="rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 px-2.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
                  {selectedClass.authoritySummary}
                </div>
              </div>
            )}

            {/* Year Filter */}
            <label className="block">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-1">
                Year
              </span>
              <select
                aria-label="Filter by Year"
                value={selectedYear === 'all' ? 'all' : String(selectedYear)}
                onChange={(e) => {
                  soundService.playClick();
                  setSelectedYear(e.target.value === 'all' ? 'all' : Number(e.target.value));
                }}
                className="w-full rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 px-2.5 py-2 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-pink-500"
              >
                <option value="all">
                  All Years ({availableYears[0] ?? 2025}–{availableYears[availableYears.length - 1] ?? 2021})
                </option>
                {availableYears.map((year) => (
                  <option key={year} value={String(year)}>
                    {year}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* HSSC Group Selector for Classes 11–12 */}
          {isHsscClass && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
                Study Group (HSSC)
              </span>
              <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSelectedHsscGroup('all');
                    setSelectedSubjectSlug('all');
                  }}
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition-all ${
                    selectedHsscGroup === 'all'
                      ? 'bg-pink-500 border-pink-500 text-white'
                      : 'bg-pink-50 dark:bg-slate-800 border-pink-100 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  All Groups
                </button>
                {HSSC_GROUPS.map((grp) => (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setSelectedHsscGroup(grp.id);
                      setSelectedSubjectSlug('all');
                    }}
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition-all ${
                      selectedHsscGroup === grp.id
                        ? 'bg-pink-500 border-pink-500 text-white'
                        : 'bg-white dark:bg-slate-800 border-pink-100 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {grp.shortLabel}
                  </button>
                ))}
              </div>
              {activeHsscGroupDef && (
                <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {activeHsscGroupDef.note}
                </p>
              )}
            </div>
          )}

          {/* Subject Pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setSelectedSubjectSlug('all');
              }}
              className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold border transition-all ${
                selectedSubjectSlug === 'all'
                  ? 'bg-pink-500 border-pink-500 text-white shadow-sm'
                  : 'bg-pink-50 dark:bg-slate-800 border-pink-100 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              All Subjects
            </button>
            {availableSubjectsForBoard.map((sub) => {
              const active = selectedSubjectSlug === sub.slug;
              return (
                <button
                  key={sub.slug}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSelectedSubjectSlug(sub.slug);
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold border transition-all ${
                    active
                      ? 'bg-pink-500 border-pink-500 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-800 border-pink-100 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-pink-300'
                  }`}
                >
                  {sub.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Paper Count */}
        <div className="flex items-center justify-between px-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            {filteredClassPapers.length} {filteredClassPapers.length === 1 ? 'paper' : 'papers'}
          </span>
          {(selectedCategoryBucket !== 'all' ||
            selectedHsscGroup !== 'all' ||
            selectedSubjectSlug !== 'all' ||
            selectedYear !== 'all' ||
            classSearch.trim()) && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setSelectedCategoryBucket('all');
                setSelectedHsscGroup('all');
                setSelectedSubjectSlug('all');
                setSelectedYear('all');
                setClassSearch('');
              }}
              className="text-pink-600 dark:text-pink-400 font-extrabold"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Paper Cards */}
        {filteredClassPapers.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-6 text-center text-xs font-bold text-slate-500 dark:text-slate-300">
            No papers match your current filters.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredClassPapers.map((item) => (
              <BoardPaperCard
                key={item.id}
                item={item}
                isSaved={isPaperSavedInList(savedEntries, item.id)}
                seniorMode={seniorMode}
                onOpen={() => {
                  soundService.playClick();
                  setOpenedItem(item);
                }}
                onOpenPractice={
                  item.record.questions.length === 0
                    ? () => openPracticeBankForItem(item)
                    : undefined
                }
                onToggleSave={() => handleToggleSaveItem(item)}
              />
            ))}
          </div>
        )}
          </>
        )}
      </div>
    );
  }

  // LEVEL 1: MAIN BOARD PAST PAPERS SCREEN (All 12 Classes + Search + Stage Filters)
  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-pink-50 via-white to-rose-50/70 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-white px-4 pt-4 pb-28 space-y-4">
      {/* Header */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-pink-500/25 p-4 shadow-sm flex items-start justify-between gap-3">
        <div className="min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onBack();
              }}
              className="mb-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-pink-50 dark:bg-slate-800 text-xs font-bold text-pink-600 dark:text-pink-300"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{seniorMode ? 'واپس' : 'Back'}</span>
            </button>
          )}
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
            BOARD PAST PAPERS
          </h1>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
            {seniorMode
              ? 'کلاس، بورڈ، مضمون اور سال کے حساب سے پچھلے امتحانی پرچے تلاش کریں۔'
              : 'Find previous examination papers by class, board, subject and year.'}
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-white shadow-md shrink-0">
          <PastPapersBookIcon className="w-6 h-6" />
        </div>
      </div>

      {/* Top-level Mode Switcher: Board Exam Classes (6) vs Practice Q&A (Classes 1–12) */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-1 shadow-sm">
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            setHomeMode('board');
            setStageFilter('all');
          }}
          className={`py-2 px-3 rounded-xl text-xs font-extrabold transition-all ${
            homeMode === 'board'
              ? 'bg-pink-500 text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-300'
          }`}
        >
          Board Exam Classes (6)
        </button>
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            setHomeMode('practice');
          }}
          className={`py-2 px-3 rounded-xl text-xs font-extrabold transition-all ${
            homeMode === 'practice'
              ? 'bg-pink-500 text-white shadow-sm'
              : 'text-slate-700 dark:text-slate-300'
          }`}
        >
          Practice Q&amp;A (1–12)
        </button>
      </div>

      {/* Search + Stage Filters */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search by class, subject, board, or year..."
            aria-label="Search past papers"
            className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-pink-200/80 dark:border-slate-700 pl-10 pr-9 py-2.5 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 shadow-sm focus:outline-none focus:border-pink-500"
          />
          {globalSearch && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setGlobalSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {homeMode === 'board' && (
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {BOARD_STAGE_FILTERS.map((filter) => {
              const active = stageFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setStageFilter(filter.id);
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold border transition-all ${
                    active
                      ? 'bg-pink-500 border-pink-500 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-pink-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-pink-300'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {homeMode === 'board' ? (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Punjab Examination Classes
            </h2>
            <span className="text-[11px] font-bold text-pink-600 dark:text-pink-400 tabular-nums">
              {filteredBoardClasses.length} {filteredBoardClasses.length === 1 ? 'class' : 'classes'}
            </span>
          </div>

          {filteredBoardClasses.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-6 text-center text-xs font-bold text-slate-500 dark:text-slate-300">
              No exam classes match your search.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {filteredBoardClasses.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => openClass(cls.classNumber, 'official')}
                  className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 hover:border-pink-300 dark:hover:border-pink-500/60 p-3.5 shadow-sm transition-all active:scale-[0.98] flex flex-col justify-between gap-2.5 min-h-[108px]"
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-50 to-rose-100 dark:from-pink-950/70 dark:to-rose-900/40 border border-pink-200/80 dark:border-pink-500/30 flex items-center justify-center shrink-0">
                      <span className="text-base font-black text-pink-600 dark:text-pink-300 tabular-nums">
                        {cls.classNumber}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-pink-400 shrink-0" />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-[15px] font-black text-slate-900 dark:text-white leading-tight truncate">
                      {seniorMode ? cls.urduLabel : cls.label}
                    </h3>
                    <p className="text-[11px] font-semibold text-pink-600 dark:text-pink-400 mt-0.5 truncate">
                      {cls.authoritySummary}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                      {cls.levelLabel}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-1 pt-1">
            Classes 1–4, 6 &amp; 7 are not official board exam classes. Switch to{' '}
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setHomeMode('practice');
              }}
              className="text-pink-600 dark:text-pink-400 font-extrabold underline"
            >
              Practice Q&amp;A (1–12)
            </button>{' '}
            to study their complete question banks.
          </p>
        </section>
      ) : (
        <div className="space-y-4">
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Non-Board Practice Q&amp;A (Classes 1–4, 6–7)
              </h2>
              <span className="text-[11px] font-bold text-pink-600 dark:text-pink-400 tabular-nums">
                {filteredPracticeOnlyClasses.length} classes
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {filteredPracticeOnlyClasses.map((cls) => {
                const count = getAllPracticeBanksForClass(cls.classNumber).reduce(
                  (sum, b) => sum + b.questionCount,
                  0
                );
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => openClass(cls.classNumber, 'practice')}
                    className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 hover:border-pink-300 p-3.5 shadow-sm transition-all active:scale-[0.98] flex flex-col justify-between gap-2 min-h-[100px]"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="w-9 h-9 rounded-xl bg-pink-50 dark:bg-slate-800 border border-pink-200/80 dark:border-pink-500/30 flex items-center justify-center">
                        <span className="text-sm font-black text-pink-600 dark:text-pink-300 tabular-nums">
                          {cls.classNumber}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-pink-400" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">
                        {seniorMode ? cls.urduLabel : cls.label}
                      </h3>
                      <p className="text-[10px] font-bold text-pink-600 dark:text-pink-400 mt-0.5 tabular-nums">
                        {cls.subjects.length} subjects • {count} Q&amp;A
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Exam Classes Practice Q&amp;A (5, 8–12)
              </h2>
              <span className="text-[11px] font-bold text-pink-600 dark:text-pink-400 tabular-nums">
                {filteredAllPracticeClasses.length} classes
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {filteredAllPracticeClasses.map((cls) => {
                const count = getAllPracticeBanksForClass(cls.classNumber).reduce(
                  (sum, b) => sum + b.questionCount,
                  0
                );
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => openClass(cls.classNumber, 'practice')}
                    className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 hover:border-pink-300 p-3.5 shadow-sm transition-all active:scale-[0.98] flex flex-col justify-between gap-2 min-h-[100px]"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="w-9 h-9 rounded-xl bg-pink-50 dark:bg-slate-800 border border-pink-200/80 dark:border-pink-500/30 flex items-center justify-center">
                        <span className="text-sm font-black text-pink-600 dark:text-pink-300 tabular-nums">
                          {cls.classNumber}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-pink-400" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">
                        {seniorMode ? cls.urduLabel : cls.label}
                      </h3>
                      <p className="text-[10px] font-bold text-pink-600 dark:text-pink-400 mt-0.5 tabular-nums">
                        {cls.subjects.length} subjects • {count} Q&amp;A
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Direct Paper Search Results when searching across classes */}
      {globalPaperMatches.length > 0 && (
        <section className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Matching Papers
            </h2>
            <span className="text-[11px] font-bold text-pink-600 dark:text-pink-400 tabular-nums">
              {globalPaperMatches.length} found
            </span>
          </div>
          <div className="space-y-2.5">
            {globalPaperMatches.slice(0, 20).map((item) => (
              <BoardPaperCard
                key={item.id}
                item={item}
                isSaved={isPaperSavedInList(savedEntries, item.id)}
                seniorMode={seniorMode}
                onOpen={() => {
                  soundService.playClick();
                  setOpenedItem(item);
                }}
                onToggleSave={() => handleToggleSaveItem(item)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Honest Coverage Checklist, Two-Step Quality Check & Completion Report */}
      <CoverageChecklistCard seniorMode={seniorMode} />
    </div>
  );
};

interface BoardPaperCardProps {
  item: BoardPaperItem;
  isSaved: boolean;
  seniorMode: boolean;
  onOpen: () => void;
  onOpenPractice?: () => void;
  onToggleSave: () => void;
}

const BoardPaperCard: React.FC<BoardPaperCardProps> = ({
  item,
  isSaved,
  seniorMode,
  onOpen,
  onOpenPractice,
  onToggleSave,
}) => {
  const statusStyles =
    item.availabilityLabel === 'Verified'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700/50'
      : item.availabilityLabel === 'Practice Ready'
      ? 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/60 dark:text-pink-300 dark:border-pink-700/50'
      : item.availabilityLabel === 'Solved (Review)' || item.availabilityLabel === 'Partial'
      ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700/50'
      : item.availabilityLabel === 'Key Only'
      ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-700/50'
      : item.availabilityLabel === 'Official Portal'
      ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700/50'
      : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

  const bucketLabel = PAPER_CATEGORY_BUCKET_LABELS[item.categoryBucket];

  return (
    <article
      className={`rounded-2xl bg-white dark:bg-slate-900 border p-3.5 shadow-sm transition-all space-y-2.5 ${
        isSaved
          ? 'border-pink-300 dark:border-pink-500/60'
          : 'border-pink-100 dark:border-slate-800'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="w-[50px] h-[50px] rounded-2xl bg-gradient-to-br from-pink-50 to-rose-100 dark:from-pink-950/70 dark:to-rose-900/40 border border-pink-200/80 dark:border-pink-500/30 flex flex-col items-center justify-center shrink-0">
          <span className="text-xs font-black text-pink-600 dark:text-pink-300 leading-none tabular-nums">
            {item.isPracticeBank ? 'Q&A' : item.year}
          </span>
          <span className="text-[9px] font-bold text-rose-500/80 dark:text-pink-200/70 mt-1 uppercase">
            C{item.classNumber}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-[14px] font-extrabold text-slate-900 dark:text-white leading-snug">
            {item.title}
          </h3>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            {item.classLabel} • {item.subjectTitle} • {item.boardName}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusStyles}`}>
              {item.availabilityLabel}
            </span>
            <span className="text-[10px] font-extrabold text-pink-600 dark:text-pink-400">
              {bucketLabel}
            </span>
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              • {item.academicYear}
              {item.questionCount > 0 ? ` • ${item.questionCount} Qs` : ''}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-0.5">
        <button
          type="button"
          onClick={onOpen}
          className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:brightness-105 text-xs font-extrabold text-white shadow-sm transition-all active:scale-[0.98]"
        >
          {item.isPracticeBank
            ? 'Open Practice Q&A'
            : seniorMode
            ? 'پرچہ کھولیں'
            : 'Open Paper'}
        </button>
        {onOpenPractice && (
          <button
            type="button"
            onClick={onOpenPractice}
            className="shrink-0 py-2 px-3 rounded-xl bg-pink-50 dark:bg-slate-800 border border-pink-200 dark:border-pink-500/35 text-xs font-extrabold text-pink-600 dark:text-pink-300 hover:bg-pink-100"
          >
            Practice Q&amp;A
          </button>
        )}
        <button
          type="button"
          onClick={onToggleSave}
          aria-pressed={isSaved}
          aria-label={
            isSaved
              ? `Remove ${item.classLabel} ${item.title} from saved papers`
              : `Save ${item.classLabel} ${item.title}`
          }
          className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border transition-all active:scale-95 min-w-[74px] ${
            isSaved
              ? 'bg-pink-500 border-pink-500 text-white shadow-sm'
              : 'bg-pink-50 dark:bg-slate-800 border-pink-200 dark:border-pink-500/35 text-pink-600 dark:text-pink-300 hover:bg-pink-100'
          }`}
        >
          <Bookmark
            className="w-3.5 h-3.5 shrink-0"
            strokeWidth={2.2}
            fill={isSaved ? 'currentColor' : 'none'}
          />
          <span>{isSaved ? (seniorMode ? 'محفوظ' : 'Saved') : seniorMode ? 'محفوظ کریں' : 'Save'}</span>
        </button>
      </div>
    </article>
  );
};

const InlinePracticeQACard: React.FC<{ question: PastPaperQuestion }> = ({ question }) => (
  <article className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-4 space-y-2.5 shadow-sm">
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="px-2 py-0.5 rounded-lg bg-pink-50 dark:bg-slate-800 text-[10px] font-black text-pink-600 dark:text-pink-300 uppercase">
        {question.sectionLabel}
      </span>
      {question.topicTag && question.topicTag.toLowerCase() !== question.sectionLabel.toLowerCase() && (
        <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
          • {question.topicTag}
        </span>
      )}
    </div>

    {question.passage && (
      <div className="rounded-xl bg-rose-50/70 dark:bg-slate-950 border border-pink-200/70 dark:border-slate-800 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
        <strong className="text-pink-600 dark:text-pink-300 block mb-0.5">
          Reading Passage:
        </strong>
        {question.passage}
      </div>
    )}

    <div className="text-sm text-slate-900 dark:text-white leading-relaxed">
      <strong className="text-pink-600 dark:text-pink-300">
        Question {question.originalQuestionNumber}:{' '}
      </strong>
      <span>{question.questionText}</span>
    </div>

    {question.matchingPairs && question.matchingPairs.length > 0 && (
      <div className="rounded-xl border border-pink-100 dark:border-slate-800 overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-pink-50 dark:bg-slate-800 text-pink-700 dark:text-pink-200">
            <tr>
              <th className="text-left px-3 py-1.5 font-black">Column A</th>
              <th className="text-left px-3 py-1.5 font-black">Match (Column B)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pink-50 dark:divide-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">
            {question.matchingPairs.map((pair, idx) => (
              <tr key={idx}>
                <td className="px-3 py-1.5 font-bold">{pair.left}</td>
                <td className="px-3 py-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
                  → {pair.right}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}

    {question.options && question.options.length > 0 && (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
        {question.options.map((opt) => (
          <div
            key={opt}
            className="px-3 py-1.5 rounded-xl bg-pink-50/40 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-semibold"
          >
            {opt}
          </div>
        ))}
      </div>
    )}

    <div className="pt-2 border-t border-pink-100 dark:border-slate-800 space-y-1.5 text-xs leading-relaxed">
      <div>
        <strong className="text-emerald-700 dark:text-emerald-300">Correct Answer: </strong>
        <span className="font-bold text-slate-900 dark:text-white">{question.correctAnswer}</span>
      </div>
      {question.completeSolution && (
        <div className="rounded-xl bg-pink-50/50 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 px-3 py-2 text-[11px] text-slate-700 dark:text-slate-200 whitespace-pre-line">
          {question.completeSolution}
        </div>
      )}
    </div>
  </article>
);

export interface PastPaperDetailMeta {
  classLabel: string;
  boardName: string;
  categoryLabel: string;
  availabilityLabel: string;
  displayTitle: string;
  academicYear?: string;
  examinationType?: string;
  paperType?: string;
  categoryBucket?: PaperCategoryBucket;
  questionCount?: number;
  answerVerificationStatus?: string;
  isPracticeBank?: boolean;
}

export interface PastPaperDetailViewProps {
  paper: PastPaperRecord;
  meta?: PastPaperDetailMeta;
  userUid?: string | null;
  seniorMode?: boolean;
  isSaved: boolean;
  onToggleSave: () => void;
  onOpenPractice?: () => void;
  onBack: () => void;
  backLabel?: string;
}

export const PastPaperDetailView: React.FC<PastPaperDetailViewProps> = ({
  paper,
  meta,
  userUid = null,
  seniorMode = false,
  isSaved,
  onToggleSave,
  onOpenPractice,
  onBack,
  backLabel = 'Back',
}) => {
  const isPracticeBank =
    Boolean(meta?.isPracticeBank) || paper.assessmentType === 'practice_paper';
  const [progress, setProgress] = useState<PastPaperProgress>(() =>
    loadPastPaperProgress(paper.id, userUid)
  );
  const [viewMode, setViewMode] = useState<PaperViewMode>(
    isPracticeBank ? 'complete' : 'qa'
  );
  const [showExplanations, setShowExplanations] = useState(true);
  const [showAnswers, setShowAnswers] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [chapterFilter, setChapterFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [revisionOnly, setRevisionOnly] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setProgress(loadPastPaperProgress(paper.id, userUid));
    setViewMode(
      Boolean(meta?.isPracticeBank) || paper.assessmentType === 'practice_paper'
        ? 'complete'
        : 'qa'
    );
    setCurrentIndex(0);
    setSearchQuery('');
    setChapterFilter('all');
    setTypeFilter('all');
    setPriorityFilter('all');
    setRevisionOnly(false);
  }, [paper.id, userUid, meta?.isPracticeBank, paper.assessmentType]);

  const updateProgress = (updater: (prev: PastPaperProgress) => PastPaperProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      savePastPaperProgress(paper.id, next, userUid);
      return next;
    });
  };

  const summary = useMemo(() => getPastPaperIntegritySummary(paper), [paper]);
  const displayTitle = meta?.displayTitle ?? formatPaperCardTitle(paper);
  const classLabel = meta?.classLabel ?? paper.grade;
  const boardName = meta?.boardName ?? 'PECTAA / SBA';
  const categoryLabel = meta?.categoryLabel ?? paper.assessmentTypeLabel;
  const availabilityLabel =
    meta?.availabilityLabel ??
    (paper.availabilityStatus === 'verified_complete'
      ? 'Verified'
      : paper.availabilityStatus === 'partial_verified'
      ? 'Partial'
      : 'Not yet available');

  const verifiedQuestions = useMemo(
    () => paper.questions.filter((q) => q.verificationStatus === 'verified'),
    [paper.questions]
  );

  const availableChapters = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const q of paper.questions) {
      const ch = q.chapterName?.trim();
      if (ch && !seen.has(ch)) {
        seen.add(ch);
        out.push(ch);
      }
    }
    return out;
  }, [paper.questions]);

  const availableTypes = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const q of paper.questions) {
      if (q.section && !seen.has(q.section)) {
        seen.add(q.section);
        out.push(q.section);
      }
    }
    return out;
  }, [paper.questions]);

  const availablePriorities = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const q of paper.questions) {
      if (q.priority && !seen.has(q.priority)) {
        seen.add(q.priority);
        out.push(q.priority);
      }
    }
    return out;
  }, [paper.questions]);

  const filteredQuestions = useMemo(() => {
    const base = viewMode === 'practice' ? verifiedQuestions : paper.questions;
    const trimmed = searchQuery.trim().toLowerCase();
    return base.filter((q) => {
      if (revisionOnly && !progress.revisionQuestionIds.includes(q.id)) {
        return false;
      }
      if (chapterFilter !== 'all' && q.chapterName !== chapterFilter) {
        return false;
      }
      if (typeFilter !== 'all' && q.section !== typeFilter) {
        return false;
      }
      if (priorityFilter !== 'all' && q.priority !== priorityFilter) {
        return false;
      }
      if (!trimmed) return true;
      return (
        q.originalQuestionNumber.toLowerCase().includes(trimmed) ||
        q.questionText.toLowerCase().includes(trimmed) ||
        q.sectionLabel.toLowerCase().includes(trimmed) ||
        (q.chapterName ?? '').toLowerCase().includes(trimmed) ||
        (q.topicTag ?? '').toLowerCase().includes(trimmed) ||
        q.englishExplanation.toLowerCase().includes(trimmed) ||
        q.urduExplanation.toLowerCase().includes(trimmed)
      );
    });
  }, [
    paper.questions,
    verifiedQuestions,
    viewMode,
    searchQuery,
    chapterFilter,
    typeFilter,
    priorityFilter,
    revisionOnly,
    progress.revisionQuestionIds,
  ]);

  const safeIndex = Math.max(0, Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1)));
  const activeQuestion: PastPaperQuestion | null = filteredQuestions[safeIndex] ?? null;

  const completionPct =
    summary.extractedCount > 0
      ? Math.round((progress.completedQuestionIds.length / summary.extractedCount) * 100)
      : 0;

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-pink-50 via-white to-rose-50/70 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-white px-4 pt-4 pb-28 space-y-4">
      {/* Header */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-pink-500/25 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-50 dark:bg-slate-800 hover:bg-pink-100 text-xs font-extrabold text-pink-600 dark:text-pink-300"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{backLabel}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSave}
            aria-pressed={isSaved}
            aria-label={
              isSaved
                ? `Remove ${displayTitle} from saved papers`
                : `Save ${displayTitle}`
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all active:scale-95 ${
              isSaved
                ? 'bg-pink-500 border-pink-500 text-white shadow-sm'
                : 'bg-pink-50 dark:bg-slate-800 border-pink-200 dark:border-pink-500/35 text-pink-600 dark:text-pink-300 hover:bg-pink-100'
            }`}
          >
            <Bookmark
              className="w-3.5 h-3.5"
              strokeWidth={2.2}
              fill={isSaved ? 'currentColor' : 'none'}
            />
            <span>{isSaved ? (seniorMode ? 'محفوظ' : 'Saved') : seniorMode ? 'محفوظ کریں' : 'Save'}</span>
          </button>
        </div>

        <div>
          <p className="text-[11px] font-extrabold tracking-wider text-pink-600 dark:text-pink-400 uppercase">
            {classLabel} • {boardName} • {paper.year}
          </p>
          <div className="flex items-center justify-between gap-2 mt-0.5">
            <h1 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
              {displayTitle}
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 border ${
                paper.availabilityStatus === 'verified_complete'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300'
                  : availabilityLabel === 'Solved (Review)' || availabilityLabel === 'Partial'
                  ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700/50'
                  : availabilityLabel === 'Official Portal'
                  ? 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/60 dark:text-pink-300'
                  : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
              }`}
            >
              {availabilityLabel}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{categoryLabel}</p>
        </div>

        {summary.extractedCount > 0 && (
          <div className="space-y-1 pt-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <span>Paper Completion Progress</span>
              <span className="tabular-nums">
                {progress.completedQuestionIds.length} / {summary.extractedCount} ({completionPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-pink-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-500 transition-all"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      {paper.questions.length === 0 ? (
        <div className="space-y-3">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-4 shadow-sm space-y-3">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {availabilityLabel === 'Official Portal'
                  ? `${displayTitle} — Official Portal`
                  : 'Official paper not publicly available'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                {availabilityLabel === 'Official Portal'
                  ? 'Official sample paper is hosted on the board portal.'
                  : 'Use the separately labelled Practice Q&A bank to study right away.'}
              </p>
            </div>
            {onOpenPractice && (
              <button
                type="button"
                onClick={onOpenPractice}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-xs font-extrabold text-white shadow-sm active:scale-[0.98]"
              >
                Open {classLabel} {paper.subject} Practice Q&amp;A
              </button>
            )}
          </div>

          <details className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 px-4 py-3 shadow-sm">
            <summary className="cursor-pointer text-xs font-extrabold text-slate-600 dark:text-slate-300 flex items-center gap-2 list-none">
              <FileText className="w-3.5 h-3.5 text-pink-500" />
              <span>Source &amp; Status Details</span>
            </summary>
            <div className="pt-3 mt-2 border-t border-pink-50 dark:border-slate-800 space-y-2.5">
              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {paper.missingPagesNotice}
              </p>
              <div className="divide-y divide-pink-50 dark:divide-slate-800">
                {paper.inspectedSources.map((src) => (
                  <div key={`${paper.id}-${src.name}`} className="py-2 first:pt-0 last:pb-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-900 dark:text-white">
                        {src.name}
                      </span>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-bold text-pink-600 dark:text-pink-400 inline-flex items-center gap-1 shrink-0"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <p className="text-[10px] font-semibold text-rose-600 dark:text-pink-300">
                      {src.inspectedStatus}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </details>
        </div>
      ) : (
        <div className="space-y-3">
          {/* 11-Field Paper Metadata Info (Collapsible) */}
          <details className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 px-4 py-3 shadow-sm">
            <summary className="cursor-pointer text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-2 list-none">
              <FileText className="w-3.5 h-3.5 text-pink-500" />
              <span>Paper Information &amp; Source Record</span>
            </summary>
            <div className="pt-3 mt-2 border-t border-pink-50 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px]">
              {[
                { k: 'Class', v: classLabel },
                { k: 'Board / Authority', v: boardName },
                { k: 'Subject', v: paper.subject },
                { k: 'Academic Year', v: meta?.academicYear ?? paper.academicYear ?? `${paper.year - 1}–${paper.year}` },
                { k: 'Exam Year', v: String(paper.year) },
                { k: 'Examination Type', v: meta?.examinationType ?? paper.examinationType ?? categoryLabel },
                { k: 'Paper Type', v: meta?.paperType ?? paper.paperType ?? 'Combined Objective & Subjective' },
                { k: 'Question Count', v: String(paper.questions.length) },
                { k: 'Availability', v: availabilityLabel },
                { k: 'Verification', v: meta?.answerVerificationStatus ?? paper.answerKeyStatus },
              ].map((row) => (
                <div key={row.k} className="rounded-xl bg-pink-50/40 dark:bg-slate-950 px-2.5 py-1.5">
                  <div className="text-[9px] font-bold uppercase text-slate-400">{row.k}</div>
                  <div className="font-bold text-slate-800 dark:text-slate-100 leading-snug">{row.v}</div>
                </div>
              ))}
              <div className="col-span-2 rounded-xl bg-pink-50/40 dark:bg-slate-950 px-2.5 py-1.5">
                <div className="text-[9px] font-bold uppercase text-slate-400">Original Source</div>
                <div className="font-semibold text-slate-700 dark:text-slate-200 leading-snug">
                  {paper.originalSource}
                </div>
              </div>
            </div>
          </details>

          {isPracticeBank ? (
            <div className="rounded-2xl bg-pink-50/70 dark:bg-slate-900 border border-pink-200/80 dark:border-pink-500/30 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold text-pink-700 dark:text-pink-300">
                Practice Material • Not an Official Past Paper
              </span>
              <span className="text-[11px] font-black text-slate-700 dark:text-slate-200 tabular-nums">
                {paper.questions.length} Q&amp;A
              </span>
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-3.5 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Completeness Report
                </h2>
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                    summary.statusLabel === 'COMPLETE & SOLVED'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300'
                  }`}
                >
                  {summary.statusLabel}
                </span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 text-center">
                {[
                  { label: 'Original', value: summary.totalOriginalQuestions ?? '—' },
                  { label: 'Transcribed', value: summary.transcribedCount },
                  { label: 'MCQs', value: summary.totalMcqs },
                  { label: 'Short', value: summary.totalShortQuestions },
                  { label: 'Long', value: summary.totalLongQuestions },
                  { label: 'Numerical', value: summary.totalNumericalQuestions },
                  { label: 'Sub-Qs', value: summary.totalSubQuestions },
                  { label: 'Answered', value: summary.answeredCount },
                  { label: 'Verified', value: summary.verifiedCount },
                  { label: 'Review', value: summary.pendingReviewCount },
                  { label: 'Missing', value: summary.missingOrUnreadableCount },
                ].map((tile) => (
                  <div
                    key={tile.label}
                    className="rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 px-1.5 py-2"
                  >
                    <div className="text-sm font-black text-slate-900 dark:text-white tabular-nums leading-none">
                      {tile.value}
                    </div>
                    <div className="text-[9px] font-bold text-slate-500 dark:text-slate-400 mt-1 leading-tight">
                      {tile.label}
                    </div>
                  </div>
                ))}
              </div>
              {paper.missingPagesNotice && (
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {paper.missingPagesNotice}
                </p>
              )}
            </div>
          )}

          {/* Study Controls */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-3 space-y-3 shadow-sm">
            <div className="grid grid-cols-3 gap-1.5 text-[11px] font-extrabold">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setViewMode('complete');
                  setCurrentIndex(0);
                }}
                className={`px-2 py-2 rounded-xl transition-all ${
                  viewMode === 'complete'
                    ? 'bg-pink-500 text-white shadow-sm'
                    : 'bg-pink-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                All Qs
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setViewMode('qa');
                  setCurrentIndex(0);
                }}
                className={`px-2 py-2 rounded-xl transition-all ${
                  viewMode === 'qa'
                    ? 'bg-pink-500 text-white shadow-sm'
                    : 'bg-pink-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Q & A
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setViewMode('practice');
                  setCurrentIndex(0);
                }}
                className={`px-2 py-2 rounded-xl transition-all flex items-center justify-center gap-1 ${
                  viewMode === 'practice'
                    ? 'bg-pink-500 text-white shadow-sm'
                    : 'bg-pink-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {verifiedQuestions.length === 0 && <Lock className="w-3 h-3" />}
                <span>Practice</span>
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentIndex(0);
                }}
                placeholder="Search question, chapter or topic..."
                aria-label="Search Question"
                className="w-full rounded-xl bg-pink-50/50 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-pink-500"
              />
            </div>

            {(availableChapters.length > 0 || availableTypes.length > 1 || availablePriorities.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px]">
                {availableChapters.length > 0 && (
                  <select
                    aria-label="Filter by chapter"
                    value={chapterFilter}
                    onChange={(e) => {
                      setChapterFilter(e.target.value);
                      setCurrentIndex(0);
                    }}
                    className="rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 px-2.5 py-1.5 font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-pink-500"
                  >
                    <option value="all">All Chapters ({availableChapters.length})</option>
                    {availableChapters.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                )}
                {availableTypes.length > 1 && (
                  <select
                    aria-label="Filter by question type"
                    value={typeFilter}
                    onChange={(e) => {
                      setTypeFilter(e.target.value);
                      setCurrentIndex(0);
                    }}
                    className="rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 px-2.5 py-1.5 font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-pink-500"
                  >
                    <option value="all">All Question Types</option>
                    {availableTypes.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())}
                      </option>
                    ))}
                  </select>
                )}
                {availablePriorities.length > 0 && (
                  <select
                    aria-label="Filter by priority"
                    value={priorityFilter}
                    onChange={(e) => {
                      setPriorityFilter(e.target.value);
                      setCurrentIndex(0);
                    }}
                    className="rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 px-2.5 py-1.5 font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-pink-500"
                  >
                    <option value="all">All Priorities</option>
                    {availablePriorities.map((pr) => (
                      <option key={pr} value={pr}>
                        {pr} Priority
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setShowAnswers((prev) => !prev);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-pink-50 dark:bg-slate-800 text-pink-700 dark:text-slate-200 font-bold flex items-center gap-1.5"
                >
                  {showAnswers ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showAnswers ? 'Hide Answers' : 'Show Answers'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setShowExplanations((prev) => !prev);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-pink-50 dark:bg-slate-800 text-pink-700 dark:text-slate-200 font-bold flex items-center gap-1.5"
                >
                  {showExplanations ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showExplanations ? 'Hide Steps' : 'Show Steps'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setRevisionOnly((prev) => !prev);
                    setCurrentIndex(0);
                  }}
                  className={`px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 ${
                    revisionOnly
                      ? 'bg-pink-500 text-white'
                      : 'bg-pink-50 dark:bg-slate-800 text-pink-700 dark:text-slate-300'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Revision ({progress.revisionQuestionIds.length})</span>
                </button>
              </div>

              <div className="inline-flex rounded-xl bg-pink-50 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 p-0.5 font-bold">
                {(['en', 'ur', 'both'] as ExplanationLanguage[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      updateProgress((prev) => ({
                        ...prev,
                        preferredLanguage: lang,
                      }));
                    }}
                    className={`px-2 py-1 rounded-lg transition-all ${
                      progress.preferredLanguage === lang
                        ? 'bg-pink-500 text-white'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {lang === 'en' ? 'EN' : lang === 'ur' ? 'اردو' : 'Both'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-6 text-center text-xs font-bold text-slate-500 dark:text-slate-300">
              No questions match your filter.
            </div>
          ) : viewMode === 'complete' ? (
            <div className="space-y-3">
              {filteredQuestions.map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  isPractice={false}
                  showAnswers={showAnswers}
                  showExplanations={showExplanations}
                  language={progress.preferredLanguage}
                  isMarkedForRevision={progress.revisionQuestionIds.includes(q.id)}
                  isCompleted={progress.completedQuestionIds.includes(q.id)}
                  selectedPracticeAnswer={progress.practiceSelections[q.id]}
                  onToggleRevision={() => {
                    soundService.playClick();
                    updateProgress((prev) => ({
                      ...prev,
                      revisionQuestionIds: toggleQuestionIdInList(prev.revisionQuestionIds, q.id),
                    }));
                  }}
                  onToggleComplete={() => {
                    soundService.playClick();
                    updateProgress((prev) => ({
                      ...prev,
                      completedQuestionIds: toggleQuestionIdInList(prev.completedQuestionIds, q.id),
                    }));
                  }}
                  onSelectPracticeAnswer={(ans) => {
                    soundService.playClick();
                    updateProgress((prev) => ({
                      ...prev,
                      practiceSelections: { ...prev.practiceSelections, [q.id]: ans },
                    }));
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {activeQuestion && (
                <QuestionCard
                  question={activeQuestion}
                  isPractice={viewMode === 'practice'}
                  showAnswers={showAnswers}
                  showExplanations={showExplanations}
                  language={progress.preferredLanguage}
                  isMarkedForRevision={progress.revisionQuestionIds.includes(activeQuestion.id)}
                  isCompleted={progress.completedQuestionIds.includes(activeQuestion.id)}
                  selectedPracticeAnswer={progress.practiceSelections[activeQuestion.id]}
                  onToggleRevision={() => {
                    soundService.playClick();
                    updateProgress((prev) => ({
                      ...prev,
                      revisionQuestionIds: toggleQuestionIdInList(
                        prev.revisionQuestionIds,
                        activeQuestion.id
                      ),
                    }));
                  }}
                  onToggleComplete={() => {
                    soundService.playClick();
                    updateProgress((prev) => ({
                      ...prev,
                      completedQuestionIds: toggleQuestionIdInList(
                        prev.completedQuestionIds,
                        activeQuestion.id
                      ),
                    }));
                  }}
                  onSelectPracticeAnswer={(ans) => {
                    soundService.playClick();
                    updateProgress((prev) => ({
                      ...prev,
                      practiceSelections: {
                        ...prev.practiceSelections,
                        [activeQuestion.id]: ans,
                      },
                    }));
                  }}
                />
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={safeIndex <= 0}
                  onClick={() => setCurrentIndex(Math.max(0, safeIndex - 1))}
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-pink-200 dark:border-slate-700 disabled:opacity-40 text-xs font-extrabold text-pink-600 dark:text-white flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                  {safeIndex + 1} / {filteredQuestions.length}
                </span>
                <button
                  type="button"
                  disabled={safeIndex >= filteredQuestions.length - 1}
                  onClick={() =>
                    setCurrentIndex(Math.min(filteredQuestions.length - 1, safeIndex + 1))
                  }
                  className="px-3.5 py-2 rounded-xl bg-pink-500 hover:bg-pink-600 disabled:opacity-40 text-xs font-extrabold text-white flex items-center gap-1"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface QuestionCardProps {
  question: PastPaperQuestion;
  isPractice: boolean;
  showAnswers: boolean;
  showExplanations: boolean;
  language: ExplanationLanguage;
  isMarkedForRevision: boolean;
  isCompleted: boolean;
  selectedPracticeAnswer?: string;
  onToggleRevision: () => void;
  onToggleComplete: () => void;
  onSelectPracticeAnswer: (ans: string) => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  isPractice,
  showAnswers,
  showExplanations,
  language,
  isMarkedForRevision,
  isCompleted,
  selectedPracticeAnswer,
  onToggleRevision,
  onToggleComplete,
  onSelectPracticeAnswer,
}) => {
  const showAnswerNow = showAnswers && (!isPractice || Boolean(selectedPracticeAnswer));
  const isVerified = question.verificationStatus === 'verified';
  const verificationBadgeText =
    question.verificationDetail ??
    (isVerified ? 'Independently Solved and Checked' : 'Requires Expert Review');
  const mcqParsed =
    question.section === 'mcq' && question.options?.length
      ? parseMcqCorrectOption(question.correctAnswer)
      : null;

  return (
    <article className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-4 space-y-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-pink-50 dark:bg-slate-800 text-[10px] font-black text-pink-600 dark:text-pink-300 uppercase">
            {question.sectionLabel}
          </span>
          <span
            className={`px-2 py-0.5 rounded-lg border text-[10px] font-extrabold ${
              isVerified
                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-700/50 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-700/50 text-amber-800 dark:text-amber-300'
            }`}
          >
            {verificationBadgeText}
          </span>
          {question.priority && (
            <span
              className={`px-2 py-0.5 rounded-lg border text-[10px] font-black uppercase ${
                question.priority === 'High'
                  ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-700/50 text-rose-700 dark:text-rose-300'
                  : question.priority === 'Important'
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-700/50 text-indigo-700 dark:text-indigo-300'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {question.priority}
            </span>
          )}
          {typeof question.marks === 'number' && (
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
              {question.marks} mark{question.marks === 1 ? '' : 's'}
            </span>
          )}
          {question.sourcePageRef && (
            <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
              • {question.sourcePageRef}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleRevision}
            className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
              isMarkedForRevision
                ? 'bg-pink-500 text-white'
                : 'bg-pink-50 dark:bg-slate-800 text-pink-600 dark:text-slate-300'
            }`}
          >
            <Bookmark className="w-3 h-3" fill={isMarkedForRevision ? 'currentColor' : 'none'} />
            <span>{isMarkedForRevision ? 'Saved' : 'Revision'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleComplete}
            className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
              isCompleted
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            <CheckCircle2 className="w-3 h-3" />
            <span>{isCompleted ? 'Done' : 'Mark Done'}</span>
          </button>
        </div>
      </div>

      {(question.chapterName || question.topicTag) && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-bold text-slate-500 dark:text-slate-400">
          {question.chapterName && (
            <span className="text-pink-700 dark:text-pink-300">{question.chapterName}</span>
          )}
          {question.chapterName && question.topicTag && <span>•</span>}
          {question.topicTag && <span>Topic: {question.topicTag}</span>}
        </div>
      )}

      {question.passage && (
        <div className="rounded-xl bg-rose-50/70 dark:bg-slate-950 border border-pink-200/70 dark:border-slate-800 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
          <strong className="text-pink-600 dark:text-pink-300 block mb-0.5">
            Reading Passage:
          </strong>
          {question.passage}
        </div>
      )}

      <div className="text-sm text-slate-900 dark:text-white leading-relaxed">
        <strong className="text-pink-600 dark:text-pink-300">
          Question {question.originalQuestionNumber}:{' '}
        </strong>
        <span>{question.questionText}</span>
      </div>

      {question.matchingPairs && question.matchingPairs.length > 0 && (
        <div className="rounded-xl border border-pink-100 dark:border-slate-800 overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-pink-50 dark:bg-slate-800 text-pink-700 dark:text-pink-200">
              <tr>
                <th className="text-left px-3 py-1.5 font-black">Column A</th>
                <th className="text-left px-3 py-1.5 font-black">Match (Column B)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pink-50 dark:divide-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">
              {question.matchingPairs.map((pair, idx) => (
                <tr key={idx}>
                  <td className="px-3 py-1.5 font-bold">{pair.left}</td>
                  <td className="px-3 py-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
                    → {pair.right}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {question.diagramId && (
        <ScienceDiagram diagramId={question.diagramId} />
      )}

      {question.diagramNote && (
        <div className="rounded-xl bg-pink-50/50 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
          <strong className="text-slate-900 dark:text-slate-100">Diagram: </strong>
          {question.diagramNote}
        </div>
      )}

      {question.tableData && (
        <div className="overflow-x-auto rounded-xl border border-pink-100 dark:border-slate-800">
          <table className="w-full text-xs text-left">
            <thead className="bg-pink-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100">
              <tr>
                {question.tableData.headers.map((h) => (
                  <th key={h} className="px-3 py-2 font-black">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-slate-950 divide-y divide-pink-50 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
              {question.tableData.rows.map((row, idx) => (
                <tr key={idx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {question.options && question.options.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
          {question.options.map((opt) => {
            const selected = selectedPracticeAnswer === opt;
            return isPractice ? (
              <button
                key={opt}
                type="button"
                onClick={() => onSelectPracticeAnswer(opt)}
                className={`text-left px-3 py-2 rounded-xl border transition-all font-semibold ${
                  selected
                    ? 'bg-pink-500 border-pink-500 text-white'
                    : 'bg-pink-50/40 dark:bg-slate-950 border-pink-100 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                }`}
              >
                {opt}
              </button>
            ) : (
              <div
                key={opt}
                className="px-3 py-2 rounded-xl bg-pink-50/40 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-semibold"
              >
                {opt}
              </div>
            );
          })}
        </div>
      )}

      {showAnswerNow && (
        <div className="space-y-2.5 pt-2 border-t border-pink-100 dark:border-slate-800">
          <div className="text-xs leading-relaxed space-y-0.5">
            {mcqParsed && (
              <div>
                <strong
                  className={
                    isVerified
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-amber-700 dark:text-amber-300'
                  }
                >
                  Correct Option:{' '}
                </strong>
                <span className="font-black text-slate-900 dark:text-white">
                  {mcqParsed.letter}
                </span>
              </div>
            )}
            <div>
              <strong
                className={
                  isVerified
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-amber-700 dark:text-amber-300'
                }
              >
                Correct Answer:{' '}
              </strong>
              <span className="font-bold text-slate-900 dark:text-white">
                {mcqParsed ? mcqParsed.text : question.correctAnswer}
              </span>
            </div>
          </div>

          {question.answerKeyDiscrepancyNote && (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/50 px-3 py-2 text-[11px] font-semibold text-amber-900 dark:text-amber-200 leading-relaxed">
              Source Note: {question.answerKeyDiscrepancyNote}
            </div>
          )}

          <div className="rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 p-3 text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
            <strong className="text-pink-700 dark:text-sky-300 block mb-1">
              Complete Solution:
            </strong>
            {question.completeSolution}
          </div>

          {showExplanations && (
            <div className="rounded-xl bg-slate-50 dark:bg-indigo-950/45 border border-slate-200/80 dark:border-indigo-500/30 p-3 space-y-2 text-xs leading-relaxed">
              {(language === 'en' || language === 'both') && (
                <div className="text-slate-700 dark:text-slate-100">
                  <strong className="text-slate-900 dark:text-indigo-300 block mb-0.5">
                    Easy Explanation:
                  </strong>
                  {question.englishExplanation}
                </div>
              )}
              {(language === 'ur' || language === 'both') && (
                <div
                  dir="rtl"
                  className="text-right text-slate-700 dark:text-slate-100 font-medium"
                >
                  <strong className="text-slate-900 dark:text-indigo-300 block mb-0.5">
                    آسان وضاحت:
                  </strong>
                  {question.urduExplanation}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
};
