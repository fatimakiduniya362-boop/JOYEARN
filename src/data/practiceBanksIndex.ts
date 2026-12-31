import { PRIMARY_PRACTICE_BANKS } from './practiceBankPrimary1to5';
import { MIDDLE_PRACTICE_BANKS } from './practiceBankMiddle6to8';
import { SENIOR_PRACTICE_BANKS } from './practiceBankSenior9to12';
import {
  ELECTIVE_PRACTICE_BANKS,
  SUPPLEMENTARY_WRITING_AND_DIAGRAMS,
} from './practiceBankElectivesAndWriting';
import { CLASS9_CHAPTER_SUPPLEMENTS } from './practiceBankClass9Chapters';
import type { PastPaperQuestion, PastPaperRecord } from '../types/pastPapers';

function buildMergedPracticeBanks(): Record<string, PastPaperQuestion[]> {
  const merged: Record<string, PastPaperQuestion[]> = {
    ...PRIMARY_PRACTICE_BANKS,
    ...MIDDLE_PRACTICE_BANKS,
    ...SENIOR_PRACTICE_BANKS,
    ...ELECTIVE_PRACTICE_BANKS,
  };

  for (const sourceMap of [SUPPLEMENTARY_WRITING_AND_DIAGRAMS, CLASS9_CHAPTER_SUPPLEMENTS]) {
    for (const [key, extraItems] of Object.entries(sourceMap)) {
      const existing = merged[key] ?? [];
      const offset = existing.length;
      const appended = extraItems.map((q, idx) => ({
        ...q,
        originalQuestionNumber: String(offset + idx + 1),
        order: offset + idx + 1,
      }));
      merged[key] = [...existing, ...appended];
    }
  }

  return merged;
}

const ALL_PRACTICE_BANK_QUESTIONS: Record<string, PastPaperQuestion[]> = buildMergedPracticeBanks();

export function getPracticeQuestions(
  classNumber: number,
  subjectSlug: string
): PastPaperQuestion[] {
  return ALL_PRACTICE_BANK_QUESTIONS[`${classNumber}:${subjectSlug}`] ?? [];
}

export function buildPracticePaperId(classNumber: number, subjectSlug: string): string {
  return `practice-class-${classNumber}-${subjectSlug}`;
}

export function parsePracticePaperId(
  paperId: string
): { classNumber: number; subjectSlug: string } | null {
  const m = /^practice-class-(\d{1,2})-([a-z0-9_]+)$/.exec((paperId || '').trim());
  if (!m) return null;
  return {
    classNumber: Number(m[1]),
    subjectSlug: m[2],
  };
}

export function buildPracticePaperRecord(params: {
  classNumber: number;
  classLabel: string;
  subjectSlug: string;
  subjectTitle: string;
}): PastPaperRecord | null {
  const questions = getPracticeQuestions(params.classNumber, params.subjectSlug);
  if (questions.length === 0) return null;

  const id = buildPracticePaperId(params.classNumber, params.subjectSlug);
  const titleUpper = `${params.classLabel.toUpperCase()} – ${params.subjectTitle.toUpperCase()}`;

  return {
    id,
    year: 2025,
    academicYear: '2024–2025',
    examinationType: 'Practice Material (Not an Official Past Paper)',
    paperType: 'Practice Q&A Bank',
    categoryBucket: 'practice_paper',
    paperTitle: `${titleUpper} – Practice Questions & Answers`,
    subject: params.subjectTitle,
    grade: 'Class 5', // legacy literal compatibility; true class shown in BoardPaperItem.classLabel
    assessmentType: 'practice_paper',
    assessmentTypeLabel: 'Practice Material (Not an Official Past Paper)',
    availabilityStatus: 'verified_complete',
    originalSource: 'JoyEarn Curriculum-Based Practice Bank (separately labelled from official exams)',
    answerKeyStatus: `All ${questions.length} practice questions include answers & explanations`,
    inspectedSources: [
      {
        name: 'Curriculum-Based Practice Question Bank',
        url: 'https://pectaa.edu.pk',
        sourceKind: 'official_authority',
        inspectedStatus: 'Practice Material — Separate from Official Past Papers',
        finding: `Contains ${questions.length} grade-appropriate ${params.classLabel} ${params.subjectTitle} practice questions with verified answers and step-by-step explanations. NOT an official PECTAA, SBA, or BISE board exam paper.`,
      },
    ],
    totalOriginalQuestions: questions.length,
    missingPagesNotice: '',
    accessGuidance:
      'Practice Material only — use this bank to learn concepts, revise answers, and prepare for exams alongside official past papers.',
    questions,
  };
}

export function getPracticeBankStats(): {
  totalBanks: number;
  totalQuestions: number;
  byClass: Record<number, { banks: number; questions: number }>;
} {
  let totalBanks = 0;
  let totalQuestions = 0;
  const byClass: Record<number, { banks: number; questions: number }> = {};

  for (const [key, list] of Object.entries(ALL_PRACTICE_BANK_QUESTIONS)) {
    const classNum = Number(key.split(':')[0]);
    if (!byClass[classNum]) byClass[classNum] = { banks: 0, questions: 0 };
    if (list.length > 0) {
      totalBanks += 1;
      totalQuestions += list.length;
      byClass[classNum].banks += 1;
      byClass[classNum].questions += list.length;
    }
  }
  return { totalBanks, totalQuestions, byClass };
}
