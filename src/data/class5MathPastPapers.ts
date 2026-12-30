import type {
  PastPaperIntegritySummary,
  PastPaperQuestion,
  PastPaperRecord,
  SourceInspectionRecord,
} from '../types/pastPapers';
import {
  KEY_2023_OFFICIAL_SBA_GRADE5_MATH,
  getVerified2019PecModelMathPaper,
  getVerified2024SbaMathPaper,
} from './verifiedMathPapers';

export const PAST_PAPERS_SCHEMA_VERSION = '2026-12-30.v2';

const SHARED_INSPECTED_SOURCES_2021_2025: SourceInspectionRecord[] = [
  {
    name: 'PECTAA Official Portal (pectaa.edu.pk)',
    url: 'https://pectaa.edu.pk/model-papers/',
    sourceKind: 'official_authority',
    inspectedStatus: 'HTTP 200 — Inspected directly',
    finding:
      'Model Papers page lists only Grade 8 model papers (English, Urdu, Science, ALP). Media library search for "math", "sba", and "grade-5" returned 0 PDFs; downloads, item-bank-system, large-scale-assessments, and analysis-reports pages expose no public Grade 5 Math paper PDFs.',
  },
  {
    name: 'PEC Official Website (pec.edu.pk)',
    url: 'https://www.pec.edu.pk',
    sourceKind: 'official_authority',
    inspectedStatus: 'HTTP 502 Bad Gateway',
    finding:
      'Direct access returned HTTP 502 Bad Gateway; no downloadable Grade 5 Math paper PDF or official answer key could be opened.',
  },
  {
    name: 'PECTAA Item Bank System (ibs.pectaa.edu.pk)',
    url: 'https://ibs.pectaa.edu.pk',
    sourceKind: 'official_portal',
    inspectedStatus: 'HTTP 502 / EMIS Login Required',
    finding:
      'Official Punjab SBA papers and rubrics are generated per school inside the authenticated EMIS portal and are not publicly downloadable without school credentials.',
  },
  {
    name: 'Ilmkidunya PEC 5th Class Math Archive',
    url: 'https://www.ilmkidunya.com/past_papers/pec-5th-class-mathematics-past-papers.aspx',
    sourceKind: 'archive',
    inspectedStatus: 'HTTP 200 — Inspected directly',
    finding:
      'Archive lists centralized PEC 5th Class Mathematics papers from 2008 through 2018 only. Zero papers exist for 2019, 2020, 2021, 2022, 2023, 2024, or 2025.',
  },
  {
    name: 'Taleem360 / Result.pk / BeyondTaleem',
    url: 'https://www.taleem360.com',
    sourceKind: 'third_party',
    inspectedStatus: 'HTTP 200 — Checked directly',
    finding:
      'Result.pk provided accessible Grade 5 SBA 2024 Model Paper PDF and 2019 PEC Math Part B PDF (both now integrated). No complete public annual exam PDFs for 2021, 2022, 2023, or 2025 were accessible.',
  },
  {
    name: 'Third-Party Document Uploads (Scribd / YouTube)',
    url: 'https://www.scribd.com',
    sourceKind: 'third_party',
    inspectedStatus: 'Not openly downloadable for full-page verification',
    finding:
      'Search results mention user-uploaded SBA copies and video walkthroughs, which are login/preview gated or video-only and cannot be verified page-by-page as authoritative complete PDFs.',
  },
];

const KEY_2023_SUMMARY_TEXT = Object.entries(KEY_2023_OFFICIAL_SBA_GRADE5_MATH)
  .map(([q, opt]) => `${q}:${opt}`)
  .join(', ');

const OFFICIAL_ACCESS_GUIDANCE =
  'Official Punjab Class 5 Mathematics School-Based Assessment (SBA) papers and answer-key rubrics are issued through registered school EMIS accounts on the PECTAA/PEC Item Bank System (IBS). Once you obtain an authentic, complete PDF paper and rubric, its exact verified questions can be loaded into this record.';

/**
 * Raw dataset ordered newest-first (2025 -> 2019).
 *
 * INTEGRITY GUARANTEE:
 * Zero placeholder, synthetic, or search-snippet questions are inserted here.
 * - 2024 (SBA 2023-24 Model Paper): 35/35 questions extracted & answered (34 verified, Q22 flagged needs_review).
 * - 2019 (PEC Model Paper Part A + B): 36/36 questions extracted & answered (34 verified, Q8 & Q10 flagged needs_review).
 * - 2023 (SBA): Official 25-MCQ answer key verified from biselahore-edu.com; question PDF blocked (HTTP 403 on gotest.com.pk).
 * - 2025, 2022, 2021: Truthfully marked `unavailable` until full original PDFs are accessible.
 */
const RAW_CLASS_5_MATH_PAPERS: PastPaperRecord[] = [
  {
    id: 'class5-math-2025',
    year: 2025,
    academicYear: '2024–2025',
    examinationType: 'School-Based Assessment (SBA)',
    paperType: 'Combined Objective & Subjective',
    categoryBucket: 'sba_assessment',
    paperTitle: '2025 – Mathematics',
    subject: 'Mathematics',
    grade: 'Class 5',
    assessmentType: 'unavailable',
    assessmentTypeLabel: 'Original Paper Unavailable (SBA Cycle)',
    availabilityStatus: 'unavailable',
    originalSource: 'No openly accessible complete official PDF verified (PECTAA / PEC IBS required)',
    answerKeyStatus: 'Official answer key / rubric not publicly downloadable',
    inspectedSources: SHARED_INSPECTED_SOURCES_2021_2025,
    totalOriginalQuestions: null,
    missingPagesNotice:
      'All pages of the 2025 Grade 5 Mathematics SBA paper and official marking rubric are unavailable publicly for full-page inspection. No questions have been invented or copied from search snippets.',
    accessGuidance: OFFICIAL_ACCESS_GUIDANCE,
    questions: [],
  },
  getVerified2024SbaMathPaper(),
  {
    id: 'class5-math-2023',
    year: 2023,
    academicYear: '2022–2023',
    examinationType: 'School-Based Assessment (SBA)',
    paperType: 'Answer Key Only (Question PDF Blocked)',
    categoryBucket: 'sba_assessment',
    paperTitle: '2023 – Mathematics',
    subject: 'Mathematics',
    grade: 'Class 5',
    assessmentType: 'unavailable',
    assessmentTypeLabel: 'Question PDF Blocked (Answer Key Verified)',
    availabilityStatus: 'unavailable',
    originalSource: 'BISE Lahore Edu archive (answer key PDF verified); GoTest question PDF returned HTTP 403',
    answerKeyStatus: `Official 25-MCQ answer key verified (${KEY_2023_SUMMARY_TEXT}) — question paper PDF blocked (HTTP 403)`,
    inspectedSources: [
      {
        name: 'BISE Lahore Edu — 2023 Grade 5 Math SBA Answer Key PDF',
        url: 'https://biselahore-edu.com/wp-content/uploads/2026/11/5th-class-math-sba-answer-key-2023.pdf',
        sourceKind: 'third_party',
        inspectedStatus: 'HTTP 200 — 1-page PDF inspected directly',
        finding: `Verified 25-item objective answer key: ${KEY_2023_SUMMARY_TEXT}. Contains answers only (no question statements).`,
      },
      {
        name: 'GoTest — 2023 Class 5 Past Paper PDF',
        url: 'https://gotest.com.pk/wp-content/uploads/2021/01/5th-Class-past-papers-pdf-2023.pdf',
        sourceKind: 'third_party',
        inspectedStatus: 'HTTP 403 Forbidden (blocked even with browser headers)',
        finding:
          'Server denied download access (HTTP 403), so question statements could not be inspected. Zero questions were invented.',
      },
      ...SHARED_INSPECTED_SOURCES_2021_2025,
    ],
    totalOriginalQuestions: 25,
    missingPagesNotice:
      'The official 2023 SBA Grade 5 Math answer key (Q1–Q25) was verified from biselahore-edu.com, but the matching question paper PDF on gotest.com.pk returned HTTP 403 Forbidden. No question text has been guessed or fabricated.',
    accessGuidance:
      'Upload or provide an unlocked copy of the 2023 SBA Grade 5 Mathematics question PDF to pair all 25 question statements with the already-verified answer key listed in Source Information.',
    questions: [],
  },
  {
    id: 'class5-math-2022',
    year: 2022,
    academicYear: '2021–2022',
    examinationType: 'School-Based Assessment (SBA)',
    paperType: 'Combined Objective & Subjective',
    categoryBucket: 'sba_assessment',
    paperTitle: '2022 – Mathematics',
    subject: 'Mathematics',
    grade: 'Class 5',
    assessmentType: 'unavailable',
    assessmentTypeLabel: 'Original Paper Unavailable (SBA Cycle)',
    availabilityStatus: 'unavailable',
    originalSource: 'No openly accessible complete official PDF verified (PEC / District SBA)',
    answerKeyStatus: 'Official answer key / rubric not publicly downloadable',
    inspectedSources: SHARED_INSPECTED_SOURCES_2021_2025,
    totalOriginalQuestions: null,
    missingPagesNotice:
      'All pages of the 2022 Grade 5 Mathematics SBA paper and official marking rubric are unavailable publicly for full-page inspection. No questions have been invented or copied from search snippets.',
    accessGuidance: OFFICIAL_ACCESS_GUIDANCE,
    questions: [],
  },
  {
    id: 'class5-math-2021',
    year: 2021,
    academicYear: '2020–2021',
    examinationType: 'School-Based Assessment (SBA)',
    paperType: 'Combined Objective & Subjective',
    categoryBucket: 'sba_assessment',
    paperTitle: '2021 – Mathematics',
    subject: 'Mathematics',
    grade: 'Class 5',
    assessmentType: 'unavailable',
    assessmentTypeLabel: 'Original Paper Unavailable (Post-PEC Transition)',
    availabilityStatus: 'unavailable',
    originalSource: 'No openly accessible complete official PDF verified (Centralized PEC archive stops at 2018)',
    answerKeyStatus: 'Official answer key / rubric not publicly downloadable',
    inspectedSources: SHARED_INSPECTED_SOURCES_2021_2025,
    totalOriginalQuestions: null,
    missingPagesNotice:
      'All pages of the 2021 Grade 5 Mathematics paper and official answer key are unavailable publicly for full-page inspection. Public PEC archive (ilmkidunya.com) stops at 2018. No questions have been invented.',
    accessGuidance: OFFICIAL_ACCESS_GUIDANCE,
    questions: [],
  },
  getVerified2019PecModelMathPaper(),
];

export function deduplicateQuestions(questions: PastPaperQuestion[]): PastPaperQuestion[] {
  const seen = new Set<string>();
  const unique: PastPaperQuestion[] = [];
  for (const q of questions) {
    const key = q.id.trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(q);
  }
  return unique.sort((a, b) => a.order - b.order);
}

export function deduplicatePapers(papers: PastPaperRecord[]): PastPaperRecord[] {
  const seenIds = new Set<string>();
  const seenYears = new Set<number>();
  const unique: PastPaperRecord[] = [];
  for (const paper of papers) {
    if (seenIds.has(paper.id) || seenYears.has(paper.year)) continue;
    seenIds.add(paper.id);
    seenYears.add(paper.year);
    unique.push({
      ...paper,
      questions: deduplicateQuestions(paper.questions),
    });
  }
  return unique.sort((a, b) => b.year - a.year);
}

export function getClass5MathPastPapers(): PastPaperRecord[] {
  return deduplicatePapers(RAW_CLASS_5_MATH_PAPERS);
}

export function getPastPaperIntegritySummary(paper: PastPaperRecord): PastPaperIntegritySummary {
  const seen = new Set<string>();
  const duplicateQuestionIds: string[] = [];
  let answeredCount = 0;
  let verifiedCount = 0;
  let unverifiedOrReviewCount = 0;
  let totalMcqs = 0;
  let totalShortQuestions = 0;
  let totalLongQuestions = 0;
  let totalNumericalQuestions = 0;
  let totalSubQuestions = 0;

  for (const q of paper.questions) {
    if (seen.has(q.id)) {
      duplicateQuestionIds.push(q.id);
    } else {
      seen.add(q.id);
    }
    if (q.correctAnswer.trim().length > 0 && q.completeSolution.trim().length > 0) {
      answeredCount += 1;
    }
    if (q.verificationStatus === 'verified') {
      verifiedCount += 1;
    } else {
      unverifiedOrReviewCount += 1;
    }

    if (q.section === 'mcq') totalMcqs += 1;
    if (
      q.section === 'short_question' ||
      q.section === 'definition' ||
      q.section === 'fill_in_blanks' ||
      q.section === 'true_false' ||
      q.section === 'matching'
    ) {
      totalShortQuestions += 1;
    }
    if (q.section === 'long_question' || q.section === 'geometry' || q.section === 'diagram_table') {
      totalLongQuestions += 1;
    }
    if (q.section === 'numerical' || q.section === 'calculation' || q.section === 'word_problem') {
      totalNumericalQuestions += 1;
    }
    if (typeof q.subQuestionCount === 'number' && q.subQuestionCount > 0) {
      totalSubQuestions += q.subQuestionCount;
    } else if (/\([a-z]\)/i.test(q.originalQuestionNumber)) {
      totalSubQuestions += 1;
    }
  }

  const extractedCount = paper.questions.length;
  const missingOrUnreadableCount =
    paper.totalOriginalQuestions !== null
      ? Math.max(0, paper.totalOriginalQuestions - extractedCount)
      : 0;

  const isComplete =
    paper.totalOriginalQuestions !== null &&
    paper.totalOriginalQuestions > 0 &&
    extractedCount === paper.totalOriginalQuestions &&
    answeredCount === extractedCount &&
    verifiedCount === extractedCount &&
    unverifiedOrReviewCount === 0 &&
    duplicateQuestionIds.length === 0;

  const statusLabel: PastPaperIntegritySummary['statusLabel'] = isComplete
    ? 'COMPLETE & SOLVED'
    : extractedCount === 0
    ? paper.paperType?.toLowerCase().includes('answer key only')
      ? 'KEY ONLY'
      : 'UNAVAILABLE'
    : paper.totalOriginalQuestions !== null && extractedCount === paper.totalOriginalQuestions
    ? 'SOLVED (REVIEW PENDING)'
    : 'PARTIAL';

  return {
    paperId: paper.id,
    year: paper.year,
    totalOriginalQuestions: paper.totalOriginalQuestions,
    extractedCount,
    transcribedCount: extractedCount,
    totalMcqs,
    totalShortQuestions,
    totalLongQuestions,
    totalNumericalQuestions,
    totalSubQuestions,
    answeredCount,
    verifiedCount,
    unverifiedOrReviewCount,
    pendingReviewCount: unverifiedOrReviewCount,
    missingOrUnreadableCount,
    duplicateQuestionIds,
    isComplete,
    statusLabel,
  };
}
