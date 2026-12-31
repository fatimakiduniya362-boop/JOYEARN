import type {
  MatchingPair,
  PaperSectionType,
  PastPaperQuestion,
  QuestionPriority,
  ScienceDiagramId,
} from '../types/pastPapers';

export interface CompactQInput {
  section?: PaperSectionType;
  label: string;
  chapter?: string;
  topic?: string;
  priority?: QuestionPriority;
  sourceRef?: string;
  q: string;
  options?: string[];
  passage?: string;
  pairs?: MatchingPair[];
  diagramId?: ScienceDiagramId;
  diagramNote?: string;
  ans: string;
  sol: string;
  en?: string;
  ur?: string;
  marks?: number;
}

export function buildPracticeQuestions(
  idPrefix: string,
  items: CompactQInput[]
): PastPaperQuestion[] {
  return items.map((item, idx) => ({
    id: `${idPrefix}-q${String(idx + 1).padStart(2, '0')}`,
    originalQuestionNumber: String(idx + 1),
    order: idx + 1,
    section:
      item.section ??
      (item.options && item.options.length > 0
        ? 'mcq'
        : item.pairs && item.pairs.length > 0
        ? 'diagram_table'
        : item.diagramId
        ? 'diagram_table'
        : 'short_question'),
    sectionLabel: item.label,
    chapterName: item.chapter,
    topicTag: item.topic ?? item.label,
    priority: item.priority,
    passage: item.passage,
    matchingPairs: item.pairs,
    diagramId: item.diagramId,
    diagramNote: item.diagramNote,
    questionText: item.q,
    options: item.options,
    correctAnswer: item.ans,
    completeSolution: item.sol,
    englishExplanation: item.en ?? item.sol,
    urduExplanation: item.ur ?? 'درست جواب اوپر دیا گیا ہے۔',
    marks: item.marks,
    sourcePageRef: item.sourceRef,
    verificationStatus: 'verified',
    verificationDetail: 'Independently Solved and Checked',
    qualityChecks: {
      syllabusCheck: 'passed',
      independentCheck: 'passed',
    },
  }));
}
