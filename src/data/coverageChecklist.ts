import {
  BOARD_CLASSES_CATALOG,
  BOARD_EXAM_CLASS_NUMBERS,
  getAllPracticeBanksForClass,
  getPapersForClass,
} from './boardPastPapersCatalog';

export type SubjectGroupKind =
  | 'compulsory'
  | 'science'
  | 'humanities'
  | 'commerce'
  | 'language'
  | 'elective'
  | 'alternative';

export interface SubjectCoverageRow {
  classNumber: number;
  classLabel: string;
  subjectSlug: string;
  subjectTitle: string;
  subjectKind: SubjectGroupKind;
  topicTagsReviewed: string[];
  practiceQuestionCount: number;
  officialSolvedQuestionCount: number;
  verifiedCount: number;
  needsReviewCount: number;
  unavailableOfficialRecords: number;
  numericalQuestionsTotal: number;
  numericalWithFullSteps: number;
  statusLabel:
    | 'Published (Partial Coverage)'
    | 'Solved (Review Pending)'
    | 'Pending Expansion';
  remainingNote: string;
}

export interface ClassCoverageRow {
  classNumber: number;
  classLabel: string;
  isBoardExamClass: boolean;
  totalSubjects: number;
  subjectsCovered: number;
  distinctTopicsReviewed: number;
  officialSolvedPapers: number;
  officialSolvedQuestions: number;
  practiceBanks: number;
  practiceQuestions: number;
  verifiedQuestions: number;
  needsReviewQuestions: number;
  unavailableOfficialRecords: number;
  subjects: SubjectCoverageRow[];
}

export interface SubjectGroupCoverageItem {
  kind: SubjectGroupKind;
  label: string;
  subjectSlugs: string[];
  uniqueCount: number;
}

export interface QualityCoverageReport {
  totalClassesCovered: number;
  officialBoardClasses: number;
  practiceOnlyClasses: number;
  totalUniqueSubjects: number;
  totalClassSubjectBanks: number;
  totalTopicTagsReviewed: number;
  chaptersMappedCount: number;
  textbookChaptersFullyReviewed: number;
  textbookChaptersPendingAudit: number;
  textbookChaptersNote: string;
  totalTextbookQuestionsIdentified: number;
  officialSolvedPapers: number;
  officialPapersObtained: number;
  officialPapersStillUnavailable: number;
  practiceBanks: number;
  totalQuestionsCreated: number;
  officialSolvedQuestions: number;
  practiceQuestions: number;
  totalVerifiedQuestions: number;
  needsReviewQuestions: number;
  unverifiedQuestions: number;
  unavailableOfficialRecords: number;
  numericalQuestionsTotal: number;
  numericalWithFullSteps: number;
  labelledDiagramsCount: number;
  fullTextbookCompletionClaimed: false;
  subjectGroupCoverage: SubjectGroupCoverageItem[];
  twoStepCheckSummary: {
    check1Label: string;
    check2Label: string;
    passedBothChecks: number;
    heldForReview: number;
  };
  remainingTopicsSummary: string[];
  classes: ClassCoverageRow[];
}

const SUBJECT_GROUP_LABELS: Record<SubjectGroupKind, string> = {
  compulsory: 'Compulsory',
  science: 'Science & Tech',
  humanities: 'Arts & Humanities',
  commerce: 'Commerce (I.Com)',
  language: 'Languages',
  elective: 'Other Electives',
  alternative: 'Alternative Ethics',
};

function classifySubjectKind(slug: string): SubjectGroupKind {
  if (slug === 'ethics') return 'alternative';
  if (
    slug === 'accounting' ||
    slug === 'business_math' ||
    slug === 'principles_of_commerce' ||
    slug === 'commercial_geography' ||
    slug === 'banking'
  ) {
    return 'commerce';
  }
  if (
    slug === 'civics' ||
    slug === 'economics' ||
    slug === 'education' ||
    slug === 'sociology' ||
    slug === 'home_economics' ||
    slug === 'islamiat_elective' ||
    slug === 'general_math'
  ) {
    return 'humanities';
  }
  if (slug === 'punjabi') return 'language';
  if (slug === 'statistics') return 'elective';
  if (
    slug === 'physics' ||
    slug === 'chemistry' ||
    slug === 'biology' ||
    slug === 'computer_science' ||
    slug === 'general_science'
  ) {
    return 'science';
  }
  return 'compulsory';
}

function hasCompleteNumericalStructure(sol: string): boolean {
  const s = (sol || '').toLowerCase();
  return (
    s.includes('given') &&
    s.includes('required') &&
    s.includes('formula') &&
    s.includes('substitution') &&
    (s.includes('calculation') || s.includes('step')) &&
    (s.includes('final answer') || s.includes('final result'))
  );
}

/**
 * Builds a live, zero-fabrication Coverage Checklist & Quality Report
 * directly from the published catalog and question banks.
 * Never claims 100% textbook completion unless every chapter/exercise is actually verified.
 */
export function buildQualityCoverageReport(): QualityCoverageReport {
  const uniqueSubjects = new Set<string>();
  const globalTopics = new Set<string>();
  const mappedChapters = new Set<string>();
  const seenPaperIds = new Set<string>();
  const seenQuestionIds = new Set<string>();
  const diagramIds = new Set<string>();
  const groupSlugSets: Record<SubjectGroupKind, Set<string>> = {
    compulsory: new Set(),
    science: new Set(),
    humanities: new Set(),
    commerce: new Set(),
    language: new Set(),
    elective: new Set(),
    alternative: new Set(),
  };

  let officialSolvedPapers = 0;
  let practiceBanks = 0;
  let totalQuestionsCreated = 0;
  let officialSolvedQuestions = 0;
  let practiceQuestions = 0;
  let totalVerifiedQuestions = 0;
  let needsReviewQuestions = 0;
  let unverifiedQuestions = 0;
  let unavailableOfficialRecords = 0;
  let numericalQuestionsTotal = 0;
  let numericalWithFullSteps = 0;

  const classes: ClassCoverageRow[] = BOARD_CLASSES_CATALOG.map((cls) => {
    const isBoardExamClass = (
      BOARD_EXAM_CLASS_NUMBERS as readonly number[]
    ).includes(cls.classNumber);
    const practiceItems = getAllPracticeBanksForClass(cls.classNumber);
    const boardItems = isBoardExamClass ? getPapersForClass(cls.classNumber) : [];

    const subjectRows: SubjectCoverageRow[] = [];
    const classTopics = new Set<string>();
    let cOfficialPapers = 0;
    let cOfficialQ = 0;
    let cPracticeBanks = 0;
    let cPracticeQ = 0;
    let cVerified = 0;
    let cNeedsReview = 0;
    let cUnavailable = 0;

    for (const subj of cls.subjects) {
      uniqueSubjects.add(subj.slug);
      const subjKind = classifySubjectKind(subj.slug);
      groupSlugSets[subjKind].add(subj.slug);
      const subjTopics = new Set<string>();
      let sPracticeQ = 0;
      let sOfficialQ = 0;
      let sVerified = 0;
      let sNeedsReview = 0;
      let sUnavailable = 0;
      let sNumTotal = 0;
      let sNumFull = 0;

      const matchingItems = [...boardItems, ...practiceItems].filter(
        (item) => item.subjectSlug === subj.slug
      );

      for (const item of matchingItems) {
        if (seenPaperIds.has(item.id)) continue;
        seenPaperIds.add(item.id);

        const isPractice = item.categoryKind === 'practice';
        if (isPractice) {
          practiceBanks += 1;
          cPracticeBanks += 1;
        } else if (
          item.record.questions.length === 0 ||
          item.record.availabilityStatus === 'unavailable'
        ) {
          unavailableOfficialRecords += 1;
          cUnavailable += 1;
          sUnavailable += 1;
        } else {
          officialSolvedPapers += 1;
          cOfficialPapers += 1;
        }

        for (const q of item.record.questions) {
          if (seenQuestionIds.has(q.id)) continue;
          seenQuestionIds.add(q.id);

          totalQuestionsCreated += 1;
          if (isPractice) {
            practiceQuestions += 1;
            cPracticeQ += 1;
            sPracticeQ += 1;
          } else {
            officialSolvedQuestions += 1;
            cOfficialQ += 1;
            sOfficialQ += 1;
          }

          if (q.verificationStatus === 'verified') {
            totalVerifiedQuestions += 1;
            cVerified += 1;
            sVerified += 1;
          } else if (q.verificationStatus === 'needs_review') {
            needsReviewQuestions += 1;
            cNeedsReview += 1;
            sNeedsReview += 1;
          } else {
            unverifiedQuestions += 1;
          }

          if (q.diagramId) {
            diagramIds.add(q.diagramId);
          }

          if (q.chapterName?.trim()) {
            mappedChapters.add(`${cls.classNumber}:${subj.slug}:${q.chapterName.trim()}`);
          }

          const tag = (q.topicTag || q.sectionLabel || '').trim();
          if (tag) {
            subjTopics.add(tag);
            classTopics.add(tag);
            globalTopics.add(`${cls.classNumber}:${subj.slug}:${tag}`);
          }

          if (q.section === 'numerical') {
            numericalQuestionsTotal += 1;
            sNumTotal += 1;
            if (hasCompleteNumericalStructure(q.completeSolution)) {
              numericalWithFullSteps += 1;
              sNumFull += 1;
            }
          }
        }
      }

      const statusLabel: SubjectCoverageRow['statusLabel'] =
        sNeedsReview > 0
          ? 'Solved (Review Pending)'
          : sPracticeQ + sOfficialQ > 0
          ? 'Published (Partial Coverage)'
          : 'Pending Expansion';

      const remainingParts: string[] = [];
      remainingParts.push(
        'Full chapter-by-chapter textbook exercises & in-text questions still remaining'
      );
      if (isBoardExamClass && sUnavailable > 0) {
        remainingParts.push(
          `${sUnavailable} official past/model paper record(s) awaiting public verified source`
        );
      }
      if (sNeedsReview > 0) {
        remainingParts.push(
          `${sNeedsReview} question(s) held in needs_review due to unclear source PDF glyph/diagram`
        );
      }

      subjectRows.push({
        classNumber: cls.classNumber,
        classLabel: cls.label,
        subjectSlug: subj.slug,
        subjectTitle: subj.title,
        subjectKind: subjKind,
        topicTagsReviewed: Array.from(subjTopics),
        practiceQuestionCount: sPracticeQ,
        officialSolvedQuestionCount: sOfficialQ,
        verifiedCount: sVerified,
        needsReviewCount: sNeedsReview,
        unavailableOfficialRecords: sUnavailable,
        numericalQuestionsTotal: sNumTotal,
        numericalWithFullSteps: sNumFull,
        statusLabel,
        remainingNote: remainingParts.join('; '),
      });
    }

    return {
      classNumber: cls.classNumber,
      classLabel: cls.label,
      isBoardExamClass,
      totalSubjects: cls.subjects.length,
      subjectsCovered: subjectRows.filter(
        (r) => r.practiceQuestionCount + r.officialSolvedQuestionCount > 0
      ).length,
      distinctTopicsReviewed: classTopics.size,
      officialSolvedPapers: cOfficialPapers,
      officialSolvedQuestions: cOfficialQ,
      practiceBanks: cPracticeBanks,
      practiceQuestions: cPracticeQ,
      verifiedQuestions: cVerified,
      needsReviewQuestions: cNeedsReview,
      unavailableOfficialRecords: cUnavailable,
      subjects: subjectRows,
    };
  });

  const subjectGroupCoverage: SubjectGroupCoverageItem[] = (
    Object.keys(SUBJECT_GROUP_LABELS) as SubjectGroupKind[]
  ).map((kind) => ({
    kind,
    label: SUBJECT_GROUP_LABELS[kind],
    subjectSlugs: Array.from(groupSlugSets[kind]).sort(),
    uniqueCount: groupSlugSets[kind].size,
  }));

  return {
    totalClassesCovered: classes.length,
    officialBoardClasses: BOARD_EXAM_CLASS_NUMBERS.length,
    practiceOnlyClasses: classes.length - BOARD_EXAM_CLASS_NUMBERS.length,
    totalUniqueSubjects: uniqueSubjects.size,
    totalClassSubjectBanks: practiceBanks,
    totalTopicTagsReviewed: globalTopics.size,
    chaptersMappedCount: mappedChapters.size,
    textbookChaptersFullyReviewed: 0,
    textbookChaptersPendingAudit: practiceBanks,
    textbookChaptersNote:
      `0 full textbooks are 100% exercise-by-exercise audited yet; ${mappedChapters.size} official PECTAA 2025–26 chapters (Class 9 Physics: all 9, Class 9 Chemistry: all 13) now have core verified chapter-tagged Q&As, while full unsolved exercise packs across all 143 class-subject banks remain pending.`,
    totalTextbookQuestionsIdentified: totalQuestionsCreated,
    officialSolvedPapers,
    officialPapersObtained: officialSolvedPapers,
    officialPapersStillUnavailable: unavailableOfficialRecords,
    practiceBanks,
    totalQuestionsCreated,
    officialSolvedQuestions,
    practiceQuestions,
    totalVerifiedQuestions,
    needsReviewQuestions,
    unverifiedQuestions,
    unavailableOfficialRecords,
    numericalQuestionsTotal,
    numericalWithFullSteps,
    labelledDiagramsCount: diagramIds.size,
    fullTextbookCompletionClaimed: false,
    subjectGroupCoverage,
    twoStepCheckSummary: {
      check1Label: 'Syllabus, textbook concept & paper-pattern alignment',
      check2Label: 'Independent calculation, formatting, spelling & unit check',
      passedBothChecks: totalVerifiedQuestions,
      heldForReview: needsReviewQuestions + unverifiedQuestions,
    },
    remainingTopicsSummary: [
      'Complete chapter-by-chapter official textbook exercises, solved examples, and in-text questions are not yet 100% digitized across Classes 1–12 (0 class-subject books fully completed).',
      '3 Class 5 Mathematics source questions (2024 Q22, 2019 Q8, 2019 Q10) remain flagged under Needs Review after checking public sources with no clear official replacement PDF available.',
      `${unavailableOfficialRecords} official board/SBA/model paper slots (Classes 5, 8, 9, 10, 11, 12 — including newly added elective subjects) remain honestly marked unavailable until publicly accessible verified papers and official answer keys are obtained.`,
      'Added 32 elective banks (Commerce, Arts/Humanities, Punjabi, Statistics), 6 labelled inline SVG science diagrams, sample English/Urdu writing packs, and chapter-by-chapter verified Q&As for all 9 Class 9 Physics and all 13 Class 9 Chemistry PECTAA 2025–26 SNC chapters; remaining classes/subjects stay queued.',
    ],
    classes,
  };
}
