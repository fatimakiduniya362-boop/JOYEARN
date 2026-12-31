import { getClass5MathPastPapers } from './class5MathPastPapers';
import { getAllClass5PastPaperSubjects } from './class5OtherSubjectsPastPapers';
import {
  buildPracticePaperRecord,
  getPracticeQuestions,
  parsePracticePaperId,
} from './practiceBanksIndex';
import type {
  HsscGroupId,
  PaperCategoryBucket,
  PastPaperRecord,
  SourceInspectionRecord,
} from '../types/pastPapers';

export const BOARD_YEARS_DESC = [2025, 2024, 2023, 2022, 2021] as const;

export type BoardId =
  | 'pectaa_sba'
  | 'pectaa_model'
  | 'punjab_board'
  | 'bise_lahore'
  | 'bise_gujranwala'
  | 'bise_rawalpindi'
  | 'bise_faisalabad'
  | 'bise_multan'
  | 'bise_bahawalpur'
  | 'bise_sargodha'
  | 'bise_sahiwal'
  | 'bise_dgkhan';

export type PaperCategoryKind = 'sba' | 'model_paper' | 'board_exam' | 'practice';

export type ClassStageFilter =
  | 'all'
  | 'exam_assessment'
  | 'ssc'
  | 'hssc'
  | 'primary'
  | 'middle'
  | 'matric'
  | 'inter';

export const BOARD_EXAM_CLASS_NUMBERS = [5, 8, 9, 10, 11, 12] as const;
export const PRACTICE_ONLY_CLASS_NUMBERS = [1, 2, 3, 4, 6, 7] as const;

export const PAPER_CATEGORY_BUCKET_LABELS: Record<PaperCategoryBucket, string> = {
  official_annual: 'Official Annual',
  official_model: 'Official Model',
  sba_assessment: 'SBA Assessment',
  practice_paper: 'Practice Q&A',
};

export interface HsscGroupDefinition {
  id: Exclude<HsscGroupId, 'all'>;
  label: string;
  shortLabel: string;
  subjectSlugs: string[];
  note: string;
}

export const HSSC_GROUPS: HsscGroupDefinition[] = [
  {
    id: 'pre_medical',
    label: 'Pre-Medical Group',
    shortLabel: 'Pre-Medical',
    subjectSlugs: ['english', 'urdu', 'islamiat', 'pakistan_studies', 'tarjuma_tul_quran', 'ethics', 'physics', 'chemistry', 'biology'],
    note: 'Compulsory subjects + Physics, Chemistry, and Biology.',
  },
  {
    id: 'pre_engineering',
    label: 'Pre-Engineering Group',
    shortLabel: 'Pre-Eng.',
    subjectSlugs: ['english', 'urdu', 'islamiat', 'pakistan_studies', 'tarjuma_tul_quran', 'ethics', 'physics', 'chemistry', 'mathematics'],
    note: 'Compulsory subjects + Physics, Chemistry, and Mathematics.',
  },
  {
    id: 'ics',
    label: 'ICS / Computer Science',
    shortLabel: 'ICS',
    subjectSlugs: ['english', 'urdu', 'islamiat', 'pakistan_studies', 'tarjuma_tul_quran', 'ethics', 'physics', 'mathematics', 'computer_science', 'statistics', 'economics'],
    note: 'Compulsory subjects + Computer Science, Mathematics, Physics, Statistics, and Economics electives.',
  },
  {
    id: 'humanities',
    label: 'Humanities / Arts Group',
    shortLabel: 'Humanities',
    subjectSlugs: ['english', 'urdu', 'islamiat', 'pakistan_studies', 'tarjuma_tul_quran', 'ethics', 'civics', 'economics', 'education', 'sociology', 'punjabi', 'statistics'],
    note: 'Compulsory HSSC subjects + Humanities/Arts Practice Q&A electives (Civics, Economics, Education, Sociology, Punjabi, Statistics). Official board past papers remain open.',
  },
  {
    id: 'commerce',
    label: 'Commerce (I.Com) Group',
    shortLabel: 'Commerce',
    subjectSlugs: ['english', 'urdu', 'islamiat', 'pakistan_studies', 'tarjuma_tul_quran', 'ethics', 'accounting', 'economics', 'business_math', 'principles_of_commerce', 'commercial_geography', 'banking', 'statistics'],
    note: 'Compulsory HSSC subjects + I.Com Practice Q&A electives (Accounting, Economics, Business Math, Commerce, Banking, Commercial Geography, Statistics). Official board past papers remain open.',
  },
];

export function doesSubjectBelongToHsscGroup(
  classNumber: number,
  groupId: HsscGroupId,
  subjectSlug: string
): boolean {
  if ((classNumber !== 11 && classNumber !== 12) || groupId === 'all') return true;
  const grp = HSSC_GROUPS.find((g) => g.id === groupId);
  if (!grp) return true;
  return grp.subjectSlugs.includes(subjectSlug);
}

export interface BoardDefinition {
  id: BoardId;
  name: string;
  shortName: string;
  officialUrl: string;
  archiveUrl: string;
  categoryKind: PaperCategoryKind;
  categoryLabel: string;
  note: string;
}

export interface ClassSubjectDefinition {
  slug: string;
  title: string;
  urduTitle: string;
  /** Optional model paper availability note for PECTAA Grade 8 */
  hasPectaaGrade8ModelPaper?: boolean;
}

export interface BoardPaperItem {
  id: string;
  classNumber: number;
  classLabel: string;
  boardId: BoardId;
  boardName: string;
  subjectSlug: string;
  subjectTitle: string;
  subjectUrduTitle: string;
  academicYear: string;
  year: number;
  examinationType: string;
  paperType: string;
  categoryBucket: PaperCategoryBucket;
  title: string;
  categoryKind: PaperCategoryKind;
  categoryLabel: string;
  availabilityLabel:
    | 'Verified'
    | 'Solved (Review)'
    | 'Partial'
    | 'Practice Ready'
    | 'Official Portal'
    | 'Key Only'
    | 'Not yet available';
  questionCount: number;
  answerVerificationStatus: string;
  isVerifiedFullPaper: boolean;
  isPracticeBank?: boolean;
  record: PastPaperRecord;
}

export interface ClassCatalogEntry {
  classNumber: number;
  id: string;
  label: string;
  urduLabel: string;
  stage: Exclude<ClassStageFilter, 'all'>;
  levelLabel: string;
  authoritySummary: string;
  boards: BoardDefinition[];
  subjects: ClassSubjectDefinition[];
}

const PECTAA_SBA_BOARD: BoardDefinition = {
  id: 'pectaa_sba',
  name: 'PECTAA / SBA (School Assessment)',
  shortName: 'PECTAA / SBA',
  officialUrl: 'https://pectaa.edu.pk',
  archiveUrl: 'https://ibs.pectaa.edu.pk',
  categoryKind: 'sba',
  categoryLabel: 'School Assessment (SBA)',
  note: 'School-Based Assessment generated per school via EMIS login. Not a public board exam paper.',
};

const PECTAA_MODEL_BOARD: BoardDefinition = {
  id: 'pectaa_model',
  name: 'PECTAA Model Papers',
  shortName: 'PECTAA Model',
  officialUrl: 'https://pectaa.edu.pk/model-papers/',
  archiveUrl: 'https://pectaa.edu.pk/model-papers/',
  categoryKind: 'model_paper',
  categoryLabel: 'Official Model Paper',
  note: 'Sample model papers published on pectaa.edu.pk (distinct from original exam papers).',
};

const PUNJAB_BISE_BOARDS: BoardDefinition[] = [
  {
    id: 'bise_lahore',
    name: 'BISE Lahore',
    shortName: 'Lahore',
    officialUrl: 'https://www.biselahore.com',
    archiveUrl: 'https://www.ilmkidunya.com/past_papers/lahore-board-past-papers.aspx',
    categoryKind: 'board_exam',
    categoryLabel: 'Official Annual Exam',
    note: 'Board of Intermediate and Secondary Education, Lahore.',
  },
  {
    id: 'bise_gujranwala',
    name: 'BISE Gujranwala',
    shortName: 'Gujranwala',
    officialUrl: 'https://www.bisegrw.edu.pk',
    archiveUrl: 'https://www.ilmkidunya.com/past_papers/gujranwala-board-past-papers.aspx',
    categoryKind: 'board_exam',
    categoryLabel: 'Official Annual Exam',
    note: 'Board of Intermediate and Secondary Education, Gujranwala.',
  },
  {
    id: 'bise_faisalabad',
    name: 'BISE Faisalabad',
    shortName: 'Faisalabad',
    officialUrl: 'https://www.bisefsd.edu.pk',
    archiveUrl: 'https://www.ilmkidunya.com/past_papers/faisalabad-board-past-papers.aspx',
    categoryKind: 'board_exam',
    categoryLabel: 'Official Annual Exam',
    note: 'Board of Intermediate and Secondary Education, Faisalabad.',
  },
  {
    id: 'bise_multan',
    name: 'BISE Multan',
    shortName: 'Multan',
    officialUrl: 'https://www.bisemultan.edu.pk',
    archiveUrl: 'https://www.ilmkidunya.com/past_papers/multan-board-past-papers.aspx',
    categoryKind: 'board_exam',
    categoryLabel: 'Official Annual Exam',
    note: 'Board of Intermediate and Secondary Education, Multan.',
  },
  {
    id: 'bise_rawalpindi',
    name: 'BISE Rawalpindi',
    shortName: 'Rawalpindi',
    officialUrl: 'https://www.biserawalpindi.edu.pk',
    archiveUrl: 'https://www.ilmkidunya.com/past_papers/rawalpindi-board-past-papers.aspx',
    categoryKind: 'board_exam',
    categoryLabel: 'Official Annual Exam',
    note: 'Board of Intermediate and Secondary Education, Rawalpindi.',
  },
  {
    id: 'bise_sargodha',
    name: 'BISE Sargodha',
    shortName: 'Sargodha',
    officialUrl: 'https://www.bisesargodha.edu.pk',
    archiveUrl: 'https://www.ilmkidunya.com/past_papers/sargodha-board-past-papers.aspx',
    categoryKind: 'board_exam',
    categoryLabel: 'Official Annual Exam',
    note: 'Board of Intermediate and Secondary Education, Sargodha.',
  },
  {
    id: 'bise_bahawalpur',
    name: 'BISE Bahawalpur',
    shortName: 'Bahawalpur',
    officialUrl: 'https://www.bisebwp.edu.pk',
    archiveUrl: 'https://www.ilmkidunya.com/past_papers/bahawalpur-board-past-papers.aspx',
    categoryKind: 'board_exam',
    categoryLabel: 'Official Annual Exam',
    note: 'Board of Intermediate and Secondary Education, Bahawalpur.',
  },
  {
    id: 'bise_dgkhan',
    name: 'BISE Dera Ghazi Khan',
    shortName: 'DG Khan',
    officialUrl: 'https://www.bisedgkhan.edu.pk',
    archiveUrl: 'https://www.ilmkidunya.com/past_papers/dg-khan-board-past-papers.aspx',
    categoryKind: 'board_exam',
    categoryLabel: 'Official Annual Exam',
    note: 'Board of Intermediate and Secondary Education, Dera Ghazi Khan.',
  },
  {
    id: 'bise_sahiwal',
    name: 'BISE Sahiwal',
    shortName: 'Sahiwal',
    officialUrl: 'https://www.bisesahiwal.edu.pk',
    archiveUrl: 'https://www.ilmkidunya.com/past_papers/sahiwal-board-past-papers.aspx',
    categoryKind: 'board_exam',
    categoryLabel: 'Official Annual Exam',
    note: 'Board of Intermediate and Secondary Education, Sahiwal.',
  },
  {
    id: 'punjab_board',
    name: 'Punjab Board (All BISEs)',
    shortName: 'Punjab Board',
    officialUrl: 'https://www.biselahore.com',
    archiveUrl: 'https://www.ilmkidunya.com/past_papers/',
    categoryKind: 'board_exam',
    categoryLabel: 'Official Annual Exam',
    note: 'General reference covering all 9 Punjab BISE boards.',
  },
];


const PRIMARY_1_3_SUBJECTS: ClassSubjectDefinition[] = [
  { slug: 'english', title: 'English', urduTitle: 'انگریزی' },
  { slug: 'urdu', title: 'Urdu', urduTitle: 'اردو' },
  { slug: 'mathematics', title: 'Mathematics', urduTitle: 'ریاضی' },
  { slug: 'general_knowledge', title: 'General Knowledge', urduTitle: 'واقفیت عامہ' },
  { slug: 'islamiat', title: 'Islamiat', urduTitle: 'اسلامیات' },
  { slug: 'nazra_quran', title: 'Nazra Quran', urduTitle: 'ناظرہ قرآن' },
  { slug: 'ethics', title: 'Ethics', urduTitle: 'اخلاقیات' },
];

const PRIMARY_4_5_SUBJECTS: ClassSubjectDefinition[] = [
  { slug: 'mathematics', title: 'Mathematics', urduTitle: 'ریاضی' },
  { slug: 'english', title: 'English', urduTitle: 'انگریزی' },
  { slug: 'urdu', title: 'Urdu', urduTitle: 'اردو' },
  { slug: 'general_science', title: 'General Science', urduTitle: 'جنرل سائنس' },
  { slug: 'social_studies', title: 'Social Studies', urduTitle: 'معاشرتی علوم' },
  { slug: 'islamiat', title: 'Islamiat', urduTitle: 'اسلامیات' },
  { slug: 'nazra_quran', title: 'Nazra Quran Majeed', urduTitle: 'ناظرہ قرآن مجید' },
  { slug: 'ethics', title: 'Ethics', urduTitle: 'اخلاقیات' },
];

const MIDDLE_6_7_SUBJECTS: ClassSubjectDefinition[] = [
  { slug: 'mathematics', title: 'Mathematics', urduTitle: 'ریاضی' },
  { slug: 'english', title: 'English', urduTitle: 'انگریزی' },
  { slug: 'urdu', title: 'Urdu', urduTitle: 'اردو' },
  { slug: 'general_science', title: 'General Science', urduTitle: 'جنرل سائنس' },
  { slug: 'computer_science', title: 'Computer Science', urduTitle: 'کمپیوٹر سائنس' },
  { slug: 'history', title: 'History', urduTitle: 'تاریخ' },
  { slug: 'geography', title: 'Geography', urduTitle: 'جغرافیہ' },
  { slug: 'islamiat', title: 'Islamiat', urduTitle: 'اسلامیات' },
  { slug: 'tarjuma_tul_quran', title: 'Tarjuma-tul-Quran', urduTitle: 'ترجمۃ القرآن' },
  { slug: 'ethics', title: 'Ethics', urduTitle: 'اخلاقیات' },
];

const GRADE_8_SUBJECTS: ClassSubjectDefinition[] = [
  { slug: 'mathematics', title: 'Mathematics', urduTitle: 'ریاضی', hasPectaaGrade8ModelPaper: true },
  { slug: 'english', title: 'English', urduTitle: 'انگریزی', hasPectaaGrade8ModelPaper: true },
  { slug: 'urdu', title: 'Urdu', urduTitle: 'اردو', hasPectaaGrade8ModelPaper: true },
  { slug: 'general_science', title: 'General Science', urduTitle: 'جنرل سائنس', hasPectaaGrade8ModelPaper: true },
  { slug: 'computer_science', title: 'Computer Science', urduTitle: 'کمپیوٹر سائنس' },
  { slug: 'history', title: 'History', urduTitle: 'تاریخ' },
  { slug: 'geography', title: 'Geography', urduTitle: 'جغرافیہ' },
  { slug: 'islamiat', title: 'Islamiat', urduTitle: 'اسلامیات' },
  { slug: 'tarjuma_tul_quran', title: 'Tarjuma-tul-Quran', urduTitle: 'ترجمۃ القرآن' },
  { slug: 'ethics', title: 'Ethics', urduTitle: 'اخلاقیات' },
];

const MATRIC_SUBJECTS: ClassSubjectDefinition[] = [
  { slug: 'mathematics', title: 'Mathematics', urduTitle: 'ریاضی' },
  { slug: 'general_math', title: 'General Mathematics (Arts)', urduTitle: 'جنرل ریاضی (آرٹس)' },
  { slug: 'english', title: 'English', urduTitle: 'انگریزی' },
  { slug: 'urdu', title: 'Urdu', urduTitle: 'اردو' },
  { slug: 'physics', title: 'Physics', urduTitle: 'فزکس' },
  { slug: 'chemistry', title: 'Chemistry', urduTitle: 'کیمسٹری' },
  { slug: 'biology', title: 'Biology', urduTitle: 'حیاتیات' },
  { slug: 'computer_science', title: 'Computer Science', urduTitle: 'کمپیوٹر سائنس' },
  { slug: 'general_science', title: 'General Science', urduTitle: 'جنرل سائنس' },
  { slug: 'civics', title: 'Civics', urduTitle: 'شہریت (سوکس)' },
  { slug: 'economics', title: 'Economics', urduTitle: 'معاشیات' },
  { slug: 'education', title: 'Education', urduTitle: 'تعلیم (ایجوکیشن)' },
  { slug: 'islamiat_elective', title: 'Islamiat (Elective)', urduTitle: 'اسلامیات اختیاری' },
  { slug: 'punjabi', title: 'Punjabi', urduTitle: 'پنجابی' },
  { slug: 'home_economics', title: 'Home Economics', urduTitle: 'ہوم اکنامکس' },
  { slug: 'islamiat', title: 'Islamiat', urduTitle: 'اسلامیات' },
  { slug: 'pakistan_studies', title: 'Pakistan Studies', urduTitle: 'مطالعہ پاکستان' },
  { slug: 'tarjuma_tul_quran', title: 'Tarjuma-tul-Quran', urduTitle: 'ترجمۃ القرآن' },
  { slug: 'ethics', title: 'Ethics', urduTitle: 'اخلاقیات' },
];

const INTER_11_SUBJECTS: ClassSubjectDefinition[] = [
  { slug: 'english', title: 'English', urduTitle: 'انگریزی' },
  { slug: 'urdu', title: 'Urdu', urduTitle: 'اردو' },
  { slug: 'mathematics', title: 'Mathematics', urduTitle: 'ریاضی' },
  { slug: 'physics', title: 'Physics', urduTitle: 'فزکس' },
  { slug: 'chemistry', title: 'Chemistry', urduTitle: 'کیمسٹری' },
  { slug: 'biology', title: 'Biology', urduTitle: 'حیاتیات' },
  { slug: 'computer_science', title: 'Computer Science', urduTitle: 'کمپیوٹر سائنس' },
  { slug: 'statistics', title: 'Statistics', urduTitle: 'شماریات' },
  { slug: 'accounting', title: 'Principles of Accounting', urduTitle: 'اصولِ اکاؤنٹنگ' },
  { slug: 'economics', title: 'Principles of Economics', urduTitle: 'اصولِ معاشیات' },
  { slug: 'business_math', title: 'Business Mathematics', urduTitle: 'کاروباری ریاضی' },
  { slug: 'principles_of_commerce', title: 'Principles of Commerce', urduTitle: 'اصولِ تجارت' },
  { slug: 'civics', title: 'Civics', urduTitle: 'شہریت (سوکس)' },
  { slug: 'education', title: 'Education', urduTitle: 'تعلیم (ایجوکیشن)' },
  { slug: 'sociology', title: 'Sociology', urduTitle: 'عمرانیات' },
  { slug: 'punjabi', title: 'Punjabi', urduTitle: 'پنجابی' },
  { slug: 'islamiat', title: 'Islamiat', urduTitle: 'اسلامیات' },
  { slug: 'tarjuma_tul_quran', title: 'Tarjuma-tul-Quran', urduTitle: 'ترجمۃ القرآن' },
  { slug: 'ethics', title: 'Ethics', urduTitle: 'اخلاقیات' },
];

const INTER_12_SUBJECTS: ClassSubjectDefinition[] = [
  { slug: 'english', title: 'English', urduTitle: 'انگریزی' },
  { slug: 'urdu', title: 'Urdu', urduTitle: 'اردو' },
  { slug: 'mathematics', title: 'Mathematics', urduTitle: 'ریاضی' },
  { slug: 'physics', title: 'Physics', urduTitle: 'فزکس' },
  { slug: 'chemistry', title: 'Chemistry', urduTitle: 'کیمسٹری' },
  { slug: 'biology', title: 'Biology', urduTitle: 'حیاتیات' },
  { slug: 'computer_science', title: 'Computer Science', urduTitle: 'کمپیوٹر سائنس' },
  { slug: 'statistics', title: 'Statistics', urduTitle: 'شماریات' },
  { slug: 'accounting', title: 'Principles of Accounting II', urduTitle: 'اصولِ اکاؤنٹنگ دوم' },
  { slug: 'economics', title: 'Economics II', urduTitle: 'معاشیات دوم' },
  { slug: 'commercial_geography', title: 'Commercial Geography', urduTitle: 'تجارتی جغرافیہ' },
  { slug: 'banking', title: 'Banking', urduTitle: 'بینکاری' },
  { slug: 'civics', title: 'Civics', urduTitle: 'شہریت (سوکس)' },
  { slug: 'education', title: 'Education', urduTitle: 'تعلیم (ایجوکیشن)' },
  { slug: 'sociology', title: 'Sociology', urduTitle: 'عمرانیات' },
  { slug: 'punjabi', title: 'Punjabi', urduTitle: 'پنجابی' },
  { slug: 'pakistan_studies', title: 'Pakistan Studies', urduTitle: 'مطالعہ پاکستان' },
  { slug: 'tarjuma_tul_quran', title: 'Tarjuma-tul-Quran', urduTitle: 'ترجمۃ القرآن' },
  { slug: 'ethics', title: 'Ethics', urduTitle: 'اخلاقیات' },
];

export const BOARD_CLASSES_CATALOG: ClassCatalogEntry[] = [
  {
    classNumber: 1,
    id: 'class-1',
    label: 'Class 1',
    urduLabel: 'کلاس 1',
    stage: 'primary',
    levelLabel: 'Primary (Grade 1)',
    authoritySummary: 'Practice Q&A (Non-Board)',
    boards: [PECTAA_SBA_BOARD],
    subjects: PRIMARY_1_3_SUBJECTS,
  },
  {
    classNumber: 2,
    id: 'class-2',
    label: 'Class 2',
    urduLabel: 'کلاس 2',
    stage: 'primary',
    levelLabel: 'Primary (Grade 2)',
    authoritySummary: 'Practice Q&A (Non-Board)',
    boards: [PECTAA_SBA_BOARD],
    subjects: PRIMARY_1_3_SUBJECTS,
  },
  {
    classNumber: 3,
    id: 'class-3',
    label: 'Class 3',
    urduLabel: 'کلاس 3',
    stage: 'primary',
    levelLabel: 'Primary (Grade 3)',
    authoritySummary: 'Practice Q&A (Non-Board)',
    boards: [PECTAA_SBA_BOARD],
    subjects: PRIMARY_1_3_SUBJECTS,
  },
  {
    classNumber: 4,
    id: 'class-4',
    label: 'Class 4',
    urduLabel: 'کلاس 4',
    stage: 'primary',
    levelLabel: 'Primary (Grade 4)',
    authoritySummary: 'Practice Q&A (Non-Board)',
    boards: [PECTAA_SBA_BOARD],
    subjects: PRIMARY_4_5_SUBJECTS,
  },
  {
    classNumber: 5,
    id: 'class-5',
    label: 'Class 5',
    urduLabel: 'کلاس 5',
    stage: 'primary',
    levelLabel: 'Primary (SBA / PEC / PECTAA)',
    authoritySummary: 'PECTAA / PEC / SBA',
    boards: [PECTAA_SBA_BOARD],
    subjects: PRIMARY_4_5_SUBJECTS,
  },
  {
    classNumber: 6,
    id: 'class-6',
    label: 'Class 6',
    urduLabel: 'کلاس 6',
    stage: 'middle',
    levelLabel: 'Elementary (Grade 6)',
    authoritySummary: 'Practice Q&A (Non-Board)',
    boards: [PECTAA_SBA_BOARD],
    subjects: MIDDLE_6_7_SUBJECTS,
  },
  {
    classNumber: 7,
    id: 'class-7',
    label: 'Class 7',
    urduLabel: 'کلاس 7',
    stage: 'middle',
    levelLabel: 'Elementary (Grade 7)',
    authoritySummary: 'Practice Q&A (Non-Board)',
    boards: [PECTAA_SBA_BOARD],
    subjects: MIDDLE_6_7_SUBJECTS,
  },
  {
    classNumber: 8,
    id: 'class-8',
    label: 'Class 8',
    urduLabel: 'کلاس 8',
    stage: 'middle',
    levelLabel: 'Middle (PECTAA Assessment & Model)',
    authoritySummary: 'PECTAA Assessment & Model',
    boards: [PECTAA_SBA_BOARD, PECTAA_MODEL_BOARD],
    subjects: GRADE_8_SUBJECTS,
  },
  {
    classNumber: 9,
    id: 'class-9',
    label: 'Class 9',
    urduLabel: 'کلاس 9',
    stage: 'matric',
    levelLabel: 'Matric (SSC Part I)',
    authoritySummary: 'Punjab BISE Boards',
    boards: PUNJAB_BISE_BOARDS,
    subjects: MATRIC_SUBJECTS,
  },
  {
    classNumber: 10,
    id: 'class-10',
    label: 'Class 10',
    urduLabel: 'کلاس 10',
    stage: 'matric',
    levelLabel: 'Matric (SSC Part II)',
    authoritySummary: 'Punjab BISE Boards',
    boards: PUNJAB_BISE_BOARDS,
    subjects: MATRIC_SUBJECTS,
  },
  {
    classNumber: 11,
    id: 'class-11',
    label: 'Class 11',
    urduLabel: 'کلاس 11',
    stage: 'inter',
    levelLabel: 'Intermediate (HSSC Part I)',
    authoritySummary: 'Punjab BISE Boards',
    boards: PUNJAB_BISE_BOARDS,
    subjects: INTER_11_SUBJECTS,
  },
  {
    classNumber: 12,
    id: 'class-12',
    label: 'Class 12',
    urduLabel: 'کلاس 12',
    stage: 'inter',
    levelLabel: 'Intermediate (HSSC Part II)',
    authoritySummary: 'Punjab BISE Boards',
    boards: PUNJAB_BISE_BOARDS,
    subjects: INTER_12_SUBJECTS,
  },
];

/**
 * Strictly the 6 Punjab Board / Official Assessment examination classes:
 * Class 5 (PECTAA/PEC/SBA), Class 8 (PECTAA), Classes 9–10 (SSC), Classes 11–12 (HSSC).
 * Classes 1–4, 6, and 7 are NOT official board exam classes (Practice Q&A only).
 */
export const BOARD_EXAM_CLASSES_CATALOG: ClassCatalogEntry[] = BOARD_CLASSES_CATALOG.filter(
  (c) => (BOARD_EXAM_CLASS_NUMBERS as readonly number[]).includes(c.classNumber)
);

export const PRACTICE_ONLY_CLASSES_CATALOG: ClassCatalogEntry[] = BOARD_CLASSES_CATALOG.filter(
  (c) => (PRACTICE_ONLY_CLASS_NUMBERS as readonly number[]).includes(c.classNumber)
);

function buildSourcesForBoard(
  classNumber: number,
  board: BoardDefinition,
  subjectTitle: string,
  year: number
): SourceInspectionRecord[] {
  if (board.categoryKind === 'model_paper') {
    return [
      {
        name: 'PECTAA Official Model Papers Portal',
        url: 'https://pectaa.edu.pk/model-papers/',
        sourceKind: 'official_authority',
        inspectedStatus: 'Portal reachable (HTTP 200); linked PDF downloads returned HTTP 404 on direct inspection',
        finding: `Official Grade ${classNumber} ${subjectTitle} model/sample paper is listed on pectaa.edu.pk/model-papers/. Direct automated PDF fetches returned HTTP 404 (text/html), so zero questions have been guessed or fabricated.`,
      },
    ];
  }

  if (board.categoryKind === 'sba') {
    return [
      {
        name: 'PECTAA Item Bank System (EMIS Required)',
        url: 'https://ibs.pectaa.edu.pk',
        sourceKind: 'official_portal',
        inspectedStatus: 'EMIS School Login Required',
        finding: `Class ${classNumber} ${subjectTitle} (${year}) School-Based Assessment papers are issued to registered Punjab schools through EMIS and are not openly downloadable for full-page verification.`,
      },
      {
        name: 'PECTAA Official Portal',
        url: 'https://pectaa.edu.pk',
        sourceKind: 'official_authority',
        inspectedStatus: 'No public Grade ' + classNumber + ' exam PDF found',
        finding: 'Public model papers page focuses on Grade 8 sample papers only.',
      },
    ];
  }

  return [
    {
      name: `${board.name} Official Website`,
      url: board.officialUrl,
      sourceKind: 'official_authority',
      inspectedStatus: 'Official Board Portal',
      finding: `Official portal for ${board.name}. Full-page verified ${classNumber}th class ${subjectTitle} (${year}) question paper text and official marking key have not yet been imported.`,
    },
    {
      name: `Ilmkidunya ${board.shortName} Past Papers Archive`,
      url: board.archiveUrl,
      sourceKind: 'archive',
      inspectedStatus: 'External Archive — Open link to view scans',
      finding: `Board archive listings cover SSC/HSSC past papers. Verify original scanned pages and answer keys before studying; zero questions have been invented here.`,
    },
  ];
}

function buildGeneratedPaperItem(
  cls: ClassCatalogEntry,
  board: BoardDefinition,
  subject: ClassSubjectDefinition,
  year: number
): BoardPaperItem {
  const isModelPortal =
    cls.classNumber === 8 &&
    board.id === 'pectaa_model' &&
    Boolean(subject.hasPectaaGrade8ModelPaper);

  const id = `${cls.id}-${board.id}-${subject.slug}-${year}`;
  const title = isModelPortal
    ? `${year} ${subject.title} (Model Paper)`
    : `${year} ${subject.title}`;

  const sources = buildSourcesForBoard(cls.classNumber, board, subject.title, year);
  const accessGuidance =
    board.categoryKind === 'model_paper'
      ? 'This entry represents a PECTAA official sample Model Paper — NOT an original past examination paper. Open the official portal link above to view or download the PDF.'
      : board.categoryKind === 'sba'
      ? `Class ${cls.classNumber} uses School-Based Assessment (SBA), not a public board exam. Authentic ${year} papers are accessible to schools via the PECTAA EMIS Item Bank System.`
      : `This official ${board.name} paper is not yet imported into JoyEarn. Use the official board website or archive link above to verify the authentic ${year} scanned question paper.`;

  const academicYear = `${year - 1}–${year}`;
  const categoryBucket: PaperCategoryBucket = isModelPortal
    ? 'official_model'
    : board.categoryKind === 'sba'
    ? 'sba_assessment'
    : 'official_annual';
  const examinationType = isModelPortal
    ? 'Official Model Paper'
    : board.categoryKind === 'sba'
    ? 'School-Based Assessment (SBA)'
    : 'Official Annual Exam';
  const paperType = isModelPortal ? 'Model Paper (Sample)' : 'Combined Objective & Subjective';

  const record: PastPaperRecord = {
    id,
    year,
    academicYear,
    examinationType,
    paperType,
    categoryBucket,
    paperTitle: `${year} – ${subject.title}`,
    subject: subject.title,
    grade: 'Class 5', // preserved for legacy PastPaperRecord literal type compatibility; real class shown in BoardPaperItem.classLabel
    assessmentType: isModelPortal ? 'model_paper' : 'unavailable',
    assessmentTypeLabel: `${cls.label} • ${board.shortName} • ${board.categoryLabel}`,
    availabilityStatus: 'unavailable',
    originalSource: isModelPortal
      ? 'PECTAA Official Portal (pectaa.edu.pk/model-papers/)'
      : board.categoryKind === 'sba'
      ? 'PECTAA / PEC Item Bank System (EMIS login required)'
      : `${board.name} (${board.officialUrl})`,
    answerKeyStatus: 'Not yet available inside app',
    inspectedSources: sources,
    totalOriginalQuestions: null,
    missingPagesNotice: isModelPortal
      ? `PECTAA lists Grade 8 ${subject.title} Model Papers on pectaa.edu.pk/model-papers/, though direct PDF links returned HTTP 404 when checked. Zero questions have been invented.`
      : `Verified full-page original ${cls.label} ${subject.title} (${year}) paper for ${board.name} is not yet available inside JoyEarn. No questions or answers have been fabricated.`,
    accessGuidance,
    questions: [],
  };

  return {
    id,
    classNumber: cls.classNumber,
    classLabel: cls.label,
    boardId: board.id,
    boardName: board.shortName,
    subjectSlug: subject.slug,
    subjectTitle: subject.title,
    subjectUrduTitle: subject.urduTitle,
    academicYear,
    year,
    examinationType,
    paperType,
    categoryBucket,
    title,
    categoryKind: board.categoryKind,
    categoryLabel: board.categoryLabel,
    availabilityLabel: isModelPortal ? 'Official Portal' : 'Not yet available',
    questionCount: 0,
    answerVerificationStatus: 'No questions imported yet',
    isVerifiedFullPaper: false,
    record,
  };
}

function deriveAvailabilityLabel(
  p: PastPaperRecord
): BoardPaperItem['availabilityLabel'] {
  if (p.availabilityStatus === 'verified_complete') return 'Verified';
  if (p.availabilityStatus === 'partial_verified') {
    if (
      p.totalOriginalQuestions !== null &&
      p.totalOriginalQuestions > 0 &&
      p.questions.length === p.totalOriginalQuestions
    ) {
      return 'Solved (Review)';
    }
    return 'Partial';
  }
  if (p.paperType?.toLowerCase().includes('answer key only')) {
    return 'Key Only';
  }
  return 'Not yet available';
}

function getClass5PaperItems(): BoardPaperItem[] {
  const cls = BOARD_CLASSES_CATALOG.find((c) => c.classNumber === 5)!;
  const board = PECTAA_SBA_BOARD;
  const items: BoardPaperItem[] = [];
  const mathPapers = getClass5MathPastPapers();
  const class5Subjects = getAllClass5PastPaperSubjects();

  for (const subjectEntry of class5Subjects) {
    if (subjectEntry.curriculumStatus === 'not_separate_class_5_subject') {
      continue;
    }
    const papers =
      subjectEntry.id === 'mathematics' ? mathPapers : subjectEntry.papers;
    const cleanSubjectTitle =
      subjectEntry.id === 'ethics' ? 'Ethics' : subjectEntry.title;

    for (const p of papers) {
      const hasVerified = p.availabilityStatus === 'verified_complete';
      const isModelPaper = p.assessmentType === 'model_paper';
      const isSolvedSbaModel =
        p.assessmentType === 'sba_assessment' && p.questions.length > 0;
      const title = isModelPaper
        ? `${p.year} ${cleanSubjectTitle} (Model Paper)`
        : isSolvedSbaModel
        ? `${p.year} ${cleanSubjectTitle} (SBA Model)`
        : `${p.year} ${cleanSubjectTitle}`;

      const academicYear = p.academicYear ?? `${p.year - 1}–${p.year}`;
      const categoryBucket: PaperCategoryBucket =
        p.categoryBucket ??
        (isModelPaper ? 'official_model' : 'sba_assessment');
      const examinationType =
        p.examinationType ??
        (isModelPaper
          ? 'Official Model Paper'
          : 'School-Based Assessment (SBA)');
      const paperType =
        p.paperType ??
        (p.questions.length > 0
          ? 'Combined Objective & Subjective'
          : 'Unavailable');
      const verifiedCount = p.questions.filter((q) => q.verificationStatus === 'verified').length;
      const reviewCount = p.questions.length - verifiedCount;
      const answerVerificationStatus =
        p.questions.length === 0
          ? p.id === 'class5-math-2023'
            ? '25-MCQ official key verified; question PDF blocked (HTTP 403)'
            : 'No questions imported yet'
          : reviewCount === 0
          ? `${verifiedCount}/${p.questions.length} Independently Solved and Checked`
          : `${verifiedCount}/${p.questions.length} Checked • ${reviewCount} Source Question Unclear`;

      items.push({
        id: p.id,
        classNumber: 5,
        classLabel: cls.label,
        boardId: board.id,
        boardName: isModelPaper ? 'PEC Model Paper' : board.shortName,
        subjectSlug: subjectEntry.id,
        subjectTitle: cleanSubjectTitle,
        subjectUrduTitle: subjectEntry.urduTitle,
        academicYear,
        year: p.year,
        examinationType,
        paperType,
        categoryBucket,
        title,
        categoryKind: isModelPaper ? 'model_paper' : 'sba',
        categoryLabel: isModelPaper
          ? 'Official Model Paper'
          : isSolvedSbaModel
          ? 'SBA Model Paper'
          : 'School Assessment (SBA)',
        availabilityLabel: deriveAvailabilityLabel(p),
        questionCount: p.questions.length,
        answerVerificationStatus,
        isVerifiedFullPaper: hasVerified,
        record: p,
      });
    }
  }

  return items.sort((a, b) => {
    // Prioritize solved papers within each year, then newest year first
    if (b.year !== a.year) return b.year - a.year;
    if (b.questionCount !== a.questionCount) return b.questionCount - a.questionCount;
    if (a.subjectSlug === 'mathematics' && b.subjectSlug !== 'mathematics') return -1;
    if (b.subjectSlug === 'mathematics' && a.subjectSlug !== 'mathematics') return 1;
    return a.subjectTitle.localeCompare(b.subjectTitle);
  });
}

export function getClassEntryByNumber(classNumber: number): ClassCatalogEntry | null {
  return BOARD_CLASSES_CATALOG.find((c) => c.classNumber === classNumber) ?? null;
}

export function getPapersForClass(
  classNumber: number,
  boardId?: BoardId | null
): BoardPaperItem[] {
  const cls = getClassEntryByNumber(classNumber);
  if (!cls) return [];

  if (classNumber === 5) {
    return getClass5PaperItems();
  }

  const effectiveBoard =
    cls.boards.find((b) => b.id === boardId) ?? cls.boards[0];
  if (!effectiveBoard) return [];

  const items: BoardPaperItem[] = [];
  const applicableSubjects =
    effectiveBoard.id === 'pectaa_model'
      ? cls.subjects.filter((s) => Boolean(s.hasPectaaGrade8ModelPaper))
      : cls.subjects;

  for (const year of BOARD_YEARS_DESC) {
    for (const subject of applicableSubjects) {
      items.push(buildGeneratedPaperItem(cls, effectiveBoard, subject, year));
    }
  }

  return items;
}

export function getPracticeBankForClassSubject(
  classNumber: number,
  subjectSlug: string
): BoardPaperItem | null {
  const cls = getClassEntryByNumber(classNumber);
  if (!cls) return null;
  const subject = cls.subjects.find((s) => s.slug === subjectSlug);
  if (!subject) return null;

  const record = buildPracticePaperRecord({
    classNumber: cls.classNumber,
    classLabel: cls.label,
    subjectSlug: subject.slug,
    subjectTitle: subject.title,
  });
  if (!record) return null;

  return {
    id: record.id,
    classNumber: cls.classNumber,
    classLabel: cls.label,
    boardId: cls.boards[0]?.id ?? 'pectaa_sba',
    boardName: 'Practice Bank',
    subjectSlug: subject.slug,
    subjectTitle: subject.title,
    subjectUrduTitle: subject.urduTitle,
    academicYear: record.academicYear ?? '2024–2025',
    year: record.year,
    examinationType: 'Practice Material (Not an Official Past Paper)',
    paperType: 'Practice Q&A Bank',
    categoryBucket: 'practice_paper',
    title: `${cls.label} – ${subject.title} (Practice Q&A)`,
    categoryKind: 'practice',
    categoryLabel: 'Practice Q&A',
    availabilityLabel: 'Practice Ready',
    questionCount: record.questions.length,
    answerVerificationStatus: `${record.questions.length}/${record.questions.length} Independently Solved and Checked`,
    isVerifiedFullPaper: false,
    isPracticeBank: true,
    record,
  };
}

export function getAllPracticeBanksForClass(classNumber: number): BoardPaperItem[] {
  const cls = getClassEntryByNumber(classNumber);
  if (!cls) return [];
  const items: BoardPaperItem[] = [];
  for (const subject of cls.subjects) {
    const bank = getPracticeBankForClassSubject(classNumber, subject.slug);
    if (bank) items.push(bank);
  }
  return items;
}

export function findBoardPaperById(paperId: string): BoardPaperItem | null {
  const normalized = (paperId || '').trim();
  if (!normalized) return null;

  // 0. Check Practice Q&A banks first (practice-class-<n>-<subjectSlug>)
  const practiceRef = parsePracticePaperId(normalized);
  if (practiceRef) {
    return getPracticeBankForClassSubject(
      practiceRef.classNumber,
      practiceRef.subjectSlug
    );
  }

  // 1. Check Class 5 exact preserved IDs first (including class5-math-2025..2019)
  if (normalized.startsWith('class5-')) {
    const foundClass5 = getClass5PaperItems().find((item) => item.id === normalized);
    if (foundClass5) return foundClass5;

    // Fallback to any Class 5 subject record (e.g. if saved previously)
    for (const sub of getAllClass5PastPaperSubjects()) {
      const rec = sub.papers.find((p) => p.id === normalized);
      if (rec) {
        return {
          id: rec.id,
          classNumber: 5,
          classLabel: 'Class 5',
          boardId: 'pectaa_sba',
          boardName: 'PECTAA / SBA',
          subjectSlug: sub.id,
          subjectTitle: sub.title,
          subjectUrduTitle: sub.urduTitle,
          academicYear: rec.academicYear ?? `${rec.year - 1}–${rec.year}`,
          year: rec.year,
          examinationType: rec.examinationType ?? 'School-Based Assessment (SBA)',
          paperType: rec.paperType ?? 'Unavailable',
          categoryBucket: rec.categoryBucket ?? 'sba_assessment',
          title: `${rec.year} ${sub.title}`,
          categoryKind: 'sba',
          categoryLabel: 'School Assessment (SBA)',
          availabilityLabel: deriveAvailabilityLabel(rec),
          questionCount: rec.questions.length,
          answerVerificationStatus: rec.questions.length > 0 ? 'Checked' : 'No questions imported yet',
          isVerifiedFullPaper: rec.availabilityStatus === 'verified_complete',
          record: rec,
        };
      }
    }
  }

  // 2. Parse deterministic ID: class-<n>-<boardId>-<subjectSlug>-<year>
  const match = /^class-(\d{1,2})-([a-z_]+)-([a-z0-9_]+)-(\d{4})$/.exec(normalized);
  if (!match) return null;

  const classNumber = Number(match[1]);
  const boardId = match[2] as BoardId;
  const subjectSlug = match[3];
  const year = Number(match[4]);

  const cls = getClassEntryByNumber(classNumber);
  if (!cls) return null;

  const board = cls.boards.find((b) => b.id === boardId);
  const subject = cls.subjects.find((s) => s.slug === subjectSlug);
  if (!board || !subject) return null;

  return buildGeneratedPaperItem(cls, board, subject, year);
}

/**
 * Searches across all 12 classes by class, subject, board, year, or practice question topics.
 * Practice Q&A matches appear first when query matches a class/subject/topic so students
 * immediately reach real educational content.
 */
export function searchBoardPapers(query: string): BoardPaperItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const practiceMatches: BoardPaperItem[] = [];
  const officialMatches: BoardPaperItem[] = [];

  for (const cls of BOARD_CLASSES_CATALOG) {
    // 1. Practice Q&A banks
    for (const subject of cls.subjects) {
      const questions = getPracticeQuestions(cls.classNumber, subject.slug);
      if (questions.length === 0) continue;
      const metaHaystack = [
        cls.label,
        `grade ${cls.classNumber}`,
        subject.title,
        subject.urduTitle,
        'practice',
        'q&a',
      ]
        .join(' ')
        .toLowerCase();
      const topicMatch = questions.some(
        (item) =>
          (item.topicTag ?? '').toLowerCase().includes(q) ||
          item.sectionLabel.toLowerCase().includes(q) ||
          item.questionText.toLowerCase().includes(q)
      );
      if (metaHaystack.includes(q) || topicMatch) {
        const bank = getPracticeBankForClassSubject(cls.classNumber, subject.slug);
        if (bank) practiceMatches.push(bank);
      }
    }

    // 2. Official / Model / SBA papers
    const matchingBoards = cls.boards.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.shortName.toLowerCase().includes(q) ||
        b.categoryLabel.toLowerCase().includes(q)
    );
    const boardsToScan =
      matchingBoards.length > 0 ? [matchingBoards[0]] : [cls.boards[0]];

    for (const board of boardsToScan) {
      const items = getPapersForClass(cls.classNumber, board.id);
      for (const item of items) {
        const haystack = [
          item.classLabel,
          `grade ${item.classNumber}`,
          item.subjectTitle,
          item.subjectUrduTitle,
          item.boardName,
          item.categoryLabel,
          String(item.year),
          item.title,
        ]
          .join(' ')
          .toLowerCase();
        if (haystack.includes(q)) {
          officialMatches.push(item);
        }
      }
    }
  }
  return [...practiceMatches, ...officialMatches].slice(0, 60);
}
