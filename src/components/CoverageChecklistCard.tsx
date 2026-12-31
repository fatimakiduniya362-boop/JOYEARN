import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  ShieldCheck,
} from 'lucide-react';
import { buildQualityCoverageReport } from '../data/coverageChecklist';
import { soundService } from '../services/soundService';

interface CoverageChecklistCardProps {
  seniorMode?: boolean;
}

export const CoverageChecklistCard: React.FC<CoverageChecklistCardProps> = ({
  seniorMode = false,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [selectedClassNum, setSelectedClassNum] = useState<number | null>(null);

  const report = useMemo(() => buildQualityCoverageReport(), []);

  return (
    <section
      aria-label="Coverage Checklist and Quality Report"
      className="rounded-3xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-pink-500/25 shadow-sm overflow-hidden"
    >
      <button
        type="button"
        onClick={() => {
          soundService.playClick();
          setExpanded((v) => !v);
        }}
        className="w-full p-4 flex items-start justify-between gap-3 text-left"
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-pink-50 dark:bg-slate-800 border border-pink-200/80 dark:border-pink-500/30 flex items-center justify-center text-pink-600 dark:text-pink-300 shrink-0">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
              {seniorMode
                ? 'کوریج چیک لسٹ اور معیار کی رپورٹ'
                : 'Coverage Checklist & Quality Report'}
            </h2>
            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
              {report.totalClassesCovered} classes • {report.totalUniqueSubjects} subjects •{' '}
              {report.totalVerifiedQuestions}/{report.totalQuestionsCreated} verified •{' '}
              {report.needsReviewQuestions} review pending
            </p>
          </div>
        </div>
        <div className="text-pink-500 shrink-0 mt-1">
          {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-pink-100/80 dark:border-slate-800 pt-3">
          {/* Honest Completion Notice */}
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-700/40 p-3 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="text-[11px] font-semibold text-amber-900 dark:text-amber-100 leading-relaxed">
              Full textbook coverage is <strong>in progress (not 100%)</strong>. Only questions
              that passed both quality checks are marked verified; unclear PDF items remain
              separated under <strong>Needs Review</strong>.
            </p>
          </div>

          {/* Summary KPI Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <div className="rounded-2xl bg-pink-50/70 dark:bg-slate-800/70 p-2.5 border border-pink-100 dark:border-slate-700">
              <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Classes
              </div>
              <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                {report.totalClassesCovered}
              </div>
              <div className="text-[10px] font-semibold text-pink-600 dark:text-pink-300">
                {report.officialBoardClasses} board • {report.practiceOnlyClasses} practice
              </div>
            </div>
            <div className="rounded-2xl bg-pink-50/70 dark:bg-slate-800/70 p-2.5 border border-pink-100 dark:border-slate-700">
              <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Subjects / Banks
              </div>
              <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                {report.totalUniqueSubjects} / {report.totalClassSubjectBanks}
              </div>
              <div className="text-[10px] font-semibold text-pink-600 dark:text-pink-300">
                {report.totalTopicTagsReviewed} topics tagged
              </div>
            </div>
            <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 p-2.5 border border-emerald-200/70 dark:border-emerald-700/40">
              <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                Verified Q&amp;A
              </div>
              <div className="text-base font-black text-emerald-900 dark:text-emerald-100 tabular-nums">
                {report.totalVerifiedQuestions}
              </div>
              <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                {report.totalQuestionsCreated} total created
              </div>
            </div>
            <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 p-2.5 border border-amber-200/70 dark:border-amber-700/40">
              <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                Needs Review
              </div>
              <div className="text-base font-black text-amber-900 dark:text-amber-100 tabular-nums">
                {report.needsReviewQuestions}
              </div>
              <div className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                kept separate
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-2.5 border border-slate-200 dark:border-slate-700">
              <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                6-Step Numericals
              </div>
              <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                {report.numericalWithFullSteps}/{report.numericalQuestionsTotal}
              </div>
              <div className="text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                {report.labelledDiagramsCount} SVG diagrams live
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-2.5 border border-slate-200 dark:border-slate-700">
              <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                Official Papers
              </div>
              <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                {report.officialPapersObtained} / {report.officialPapersStillUnavailable}
              </div>
              <div className="text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                obtained / unavailable
              </div>
            </div>
            <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 p-2.5 border border-amber-200/70 dark:border-amber-700/40 col-span-2 sm:col-span-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-[10px] font-bold uppercase text-amber-800 dark:text-amber-200">
                  Textbook Audit Status
                </div>
                <div className="text-[10px] font-black text-amber-900 dark:text-amber-100 tabular-nums">
                  {report.textbookChaptersFullyReviewed} books fully completed •{' '}
                  {report.textbookChaptersPendingAudit} pending full chapter audit •{' '}
                  {report.totalTextbookQuestionsIdentified} Qs identified so far
                </div>
              </div>
              <p className="text-[10px] font-semibold text-amber-900/90 dark:text-amber-100/90 mt-1 leading-snug">
                {report.textbookChaptersNote}
              </p>
            </div>
          </div>

          {/* Subject & Elective Group Coverage */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-700 p-3 space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Subject &amp; Elective Coverage ({report.totalUniqueSubjects} unique)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {report.subjectGroupCoverage.map((grp) => (
                <div
                  key={grp.kind}
                  className="rounded-xl bg-pink-50/50 dark:bg-slate-800/60 border border-pink-100/80 dark:border-slate-700 px-2.5 py-1.5"
                >
                  <div className="text-[9px] font-bold uppercase text-slate-500 dark:text-slate-400 truncate">
                    {grp.label}
                  </div>
                  <div className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                    {grp.uniqueCount}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Two-Step Quality Check Box */}
          <div className="rounded-2xl bg-pink-50/50 dark:bg-slate-800/50 border border-pink-100 dark:border-slate-700 p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 dark:text-white">
              <ShieldCheck className="w-4 h-4 text-pink-500" />
              <span>Two-Step Quality Check</span>
            </div>
            <p className="text-[11px] text-slate-700 dark:text-slate-300">
              <strong>Check 1:</strong> {report.twoStepCheckSummary.check1Label}.
            </p>
            <p className="text-[11px] text-slate-700 dark:text-slate-300">
              <strong>Check 2:</strong> {report.twoStepCheckSummary.check2Label}.
            </p>
            <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 pt-0.5 tabular-nums">
              Passed both checks: {report.twoStepCheckSummary.passedBothChecks} • Held for review:{' '}
              {report.twoStepCheckSummary.heldForReview}
            </p>
          </div>

          {/* Remaining Work */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Topics &amp; Work Still Remaining
            </h3>
            <ul className="space-y-1.5">
              {report.remainingTopicsSummary.map((item, idx) => (
                <li
                  key={idx}
                  className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-pink-500 before:font-black"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Class-by-Class Checklist */}
          <div className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Class-by-Class Coverage Checklist (Classes 1–12)
            </h3>
            <div className="space-y-1.5">
              {report.classes.map((cls) => {
                const isOpen = selectedClassNum === cls.classNumber;
                return (
                  <div
                    key={cls.classNumber}
                    className="rounded-2xl border border-pink-100 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-900"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setSelectedClassNum(isOpen ? null : cls.classNumber);
                      }}
                      className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-black text-slate-900 dark:text-white">
                          {cls.classLabel}{' '}
                          <span className="text-[10px] font-bold text-pink-600 dark:text-pink-300">
                            ({cls.isBoardExamClass ? 'Exam + Practice' : 'Practice Q&A'})
                          </span>
                        </div>
                        <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                          {cls.subjectsCovered}/{cls.totalSubjects} subjects •{' '}
                          {cls.distinctTopicsReviewed} topics • {cls.verifiedQuestions} verified
                          {cls.needsReviewQuestions > 0
                            ? ` • ${cls.needsReviewQuestions} review pending`
                            : ''}
                        </div>
                      </div>
                      <span className="text-pink-500 shrink-0">
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-3 pb-3 pt-1 border-t border-pink-50 dark:border-slate-800 space-y-1.5">
                        {cls.subjects.map((subj) => (
                          <div
                            key={subj.subjectSlug}
                            className="rounded-xl bg-pink-50/40 dark:bg-slate-800/50 p-2.5 flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-[11px] font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                                <span>{subj.subjectTitle}</span>
                                <span className="text-[9px] font-bold uppercase text-slate-500 dark:text-slate-400">
                                  ({subj.subjectKind})
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
                                {subj.topicTagsReviewed.length} topics •{' '}
                                {subj.verifiedCount} verified
                                {subj.needsReviewCount > 0
                                  ? ` • ${subj.needsReviewCount} review`
                                  : ''}
                                {subj.officialSolvedQuestionCount > 0
                                  ? ` (${subj.officialSolvedQuestionCount} official/model)`
                                  : ''}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                                {subj.remainingNote}
                              </div>
                            </div>
                            <span
                              className={`shrink-0 inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-md ${
                                subj.needsReviewCount > 0
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                              }`}
                            >
                              {subj.needsReviewCount > 0 ? (
                                <AlertTriangle className="w-3 h-3" />
                              ) : (
                                <CheckCircle2 className="w-3 h-3" />
                              )}
                              {subj.needsReviewCount > 0 ? 'Review' : 'Partial'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
