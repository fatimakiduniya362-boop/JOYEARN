export type AssessmentType =
  | 'original_past_paper'
  | 'sba_assessment'
  | 'term_assessment'
  | 'school_examination'
  | 'model_paper'
  | 'practice_paper'
  | 'unavailable';

export type PaperAvailabilityStatus =
  | 'verified_complete'
  | 'partial_verified'
  | 'unavailable';

export type VerificationStatus =
  | 'verified'
  | 'needs_review'
  | 'unverified';

export type PaperSectionType =
  | 'mcq'
  | 'fill_in_blanks'
  | 'true_false'
  | 'short_question'
  | 'long_question'
  | 'calculation'
  | 'word_problem'
  | 'geometry'
  | 'diagram_table'
  | 'other';

export type ExplanationLanguage = 'en' | 'ur' | 'both';

export interface QuestionTableData {
  headers: string[];
  rows: string[][];
}

export interface MatchingPair {
  left: string;
  right: string;
}

export interface PastPaperQuestion {
  id: string;
  originalQuestionNumber: string;
  order: number;
  section: PaperSectionType;
  sectionLabel: string;
  topicTag?: string;
  passage?: string;
  matchingPairs?: MatchingPair[];
  questionText: string;
  options?: string[];
  diagramNote?: string;
  tableData?: QuestionTableData;
  correctAnswer: string;
  completeSolution: string;
  englishExplanation: string;
  urduExplanation: string;
  marks?: number;
  verificationStatus: VerificationStatus;
  answerKeyDiscrepancyNote?: string;
  sourcePageRef?: string;
}

export interface SourceInspectionRecord {
  name: string;
  url: string;
  sourceKind: 'official_authority' | 'official_portal' | 'archive' | 'third_party';
  inspectedStatus: string;
  finding: string;
}

export type PastPaperSubjectId =
  | 'mathematics'
  | 'english'
  | 'urdu'
  | 'general_science'
  | 'islamiat'
  | 'social_studies'
  | 'nazra_quran'
  | 'ethics'
  | 'general_knowledge'
  | 'tarjuma_tul_quran';

export type SubjectCurriculumStatus =
  | 'active_class_5'
  | 'alternative_non_muslim'
  | 'not_separate_class_5_subject';

export interface PastPaperRecord {
  id: string;
  year: number;
  paperTitle: string;
  subject: string;
  grade: 'Class 5';
  assessmentType: AssessmentType;
  assessmentTypeLabel: string;
  availabilityStatus: PaperAvailabilityStatus;
  originalSource: string;
  answerKeyStatus: string;
  inspectedSources: SourceInspectionRecord[];
  totalOriginalQuestions: number | null;
  missingPagesNotice: string;
  accessGuidance: string;
  questions: PastPaperQuestion[];
}

export interface PastPaperSubjectEntry {
  id: PastPaperSubjectId;
  title: string;
  urduTitle: string;
  curriculumStatus: SubjectCurriculumStatus;
  curriculumNote: string;
  archiveCutoffNote: string;
  accentColor: string;
  iconEmoji: string;
  papers: PastPaperRecord[];
}

export interface PastPaperProgress {
  completedQuestionIds: string[];
  revisionQuestionIds: string[];
  practiceSelections: Record<string, string>;
  preferredLanguage: ExplanationLanguage;
  updatedAt: number;
}

export interface PastPaperIntegritySummary {
  paperId: string;
  year: number;
  totalOriginalQuestions: number | null;
  extractedCount: number;
  answeredCount: number;
  verifiedCount: number;
  unverifiedOrReviewCount: number;
  duplicateQuestionIds: string[];
  isComplete: boolean;
}

export interface SavedPaperEntry {
  paperId: string;
  year: number;
  title: string;
  subject: string;
  classLabel?: string;
  boardName?: string;
  categoryLabel?: string;
  savedAt: string;
}

export interface SavedPapersState {
  entries: SavedPaperEntry[];
  updatedAt: string;
}

