import {
  deduplicatePapers,
  getClass5MathPastPapers,
} from './class5MathPastPapers';
import type {
  PastPaperRecord,
  PastPaperSubjectEntry,
  PastPaperSubjectId,
  SourceInspectionRecord,
} from '../types/pastPapers';

const YEARS_DESC = [2025, 2024, 2023, 2022, 2021] as const;

const COMMON_PECTAA_SOURCE: SourceInspectionRecord = {
  name: 'PECTAA Official Portal (pectaa.edu.pk)',
  url: 'https://pectaa.edu.pk/model-papers/',
  sourceKind: 'official_authority',
  inspectedStatus: 'HTTP 200 — Inspected directly',
  finding:
    'Model Papers page lists only Grade 8 model papers (English, Urdu, Science, ALP). No downloadable Grade 5 past paper PDFs or official answer keys are publicly published for 2021–2025.',
};

const COMMON_PEC_SOURCE: SourceInspectionRecord = {
  name: 'PEC Official Website (pec.edu.pk)',
  url: 'https://www.pec.edu.pk',
  sourceKind: 'official_authority',
  inspectedStatus: 'HTTP 502 Bad Gateway',
  finding:
    'Direct access returned HTTP 502 Bad Gateway; no downloadable paper PDF or answer key could be inspected.',
};

const COMMON_IBS_SOURCE: SourceInspectionRecord = {
  name: 'PECTAA Item Bank System (ibs.pectaa.edu.pk)',
  url: 'https://ibs.pectaa.edu.pk',
  sourceKind: 'official_portal',
  inspectedStatus: 'HTTP 502 / EMIS Login Required',
  finding:
    'Official Punjab SBA papers, rubrics, and answer keys are generated per school using authenticated EMIS credentials and are not publicly open for download.',
};

const COMMON_SCRIBD_NOTE: SourceInspectionRecord = {
  name: 'Third-Party Uploads (Scribd / YouTube)',
  url: 'https://www.scribd.com',
  sourceKind: 'third_party',
  inspectedStatus: 'Not openly downloadable for full-page verification',
  finding:
    'Search results mention user-uploaded SBA copies or walkthrough videos, which are login/preview gated or video-only. Search snippets were NOT used to fabricate or transcribe unverified paper questions.',
};

const ACCESS_GUIDANCE_SBA =
  'Official Punjab Class 5 School-Based Assessment (SBA) papers and marking rubrics are generated through registered school EMIS accounts on the PECTAA/PEC Item Bank System (IBS). Once an authentic complete PDF and rubric are provided, verified questions and bilingual answers can be added cleanly to this record.';

function buildSubjectSources(
  archiveUrl: string,
  archiveName: string,
  archiveFinding: string
): SourceInspectionRecord[] {
  return [
    COMMON_PECTAA_SOURCE,
    COMMON_PEC_SOURCE,
    COMMON_IBS_SOURCE,
    {
      name: archiveName,
      url: archiveUrl,
      sourceKind: 'archive',
      inspectedStatus: 'HTTP 200 — Inspected directly',
      finding: archiveFinding,
    },
    COMMON_SCRIBD_NOTE,
  ];
}

function buildUnavailableYearPapers(params: {
  idPrefix: string;
  subjectLabel: string;
  assessmentLabelByYear?: Partial<Record<number, string>>;
  originalSourceNote: string;
  answerKeyNote: string;
  missingNoticePrefix: string;
  accessGuidance: string;
  sources: SourceInspectionRecord[];
}): PastPaperRecord[] {
  const list: PastPaperRecord[] = YEARS_DESC.map((year) => ({
    id: `${params.idPrefix}-${year}`,
    year,
    paperTitle: `${year} – ${params.subjectLabel}`,
    subject: params.subjectLabel,
    grade: 'Class 5',
    assessmentType: 'unavailable',
    assessmentTypeLabel:
      params.assessmentLabelByYear?.[year] ??
      'Original Paper Unavailable (SBA Cycle)',
    availabilityStatus: 'unavailable',
    originalSource: params.originalSourceNote,
    answerKeyStatus: params.answerKeyNote,
    inspectedSources: params.sources,
    totalOriginalQuestions: null,
    missingPagesNotice: `${params.missingNoticePrefix} (${year}). Zero questions have been invented or copied from unverified search snippets.`,
    accessGuidance: params.accessGuidance,
    questions: [],
  }));
  return deduplicatePapers(list);
}

/**
 * Complete Class 5 Punjab Curriculum Past Papers catalog (Mathematics preserved untouched + all other subjects).
 *
 * INTEGRITY GUARANTEE:
 * - Mathematics records come directly from unmodified `getClass5MathPastPapers()`.
 * - Zero invented questions, zero guessed answers, zero fabricated Arabic verses or translations.
 * - Curriculum-accurate distinction between active Grade 5 subjects (English, Urdu, General Science,
 *   Islamiat, Social Studies, Nazra Quran Majeed, Ethics) and subjects that are NOT separate Class 5
 *   subjects under Punjab SNC/PECTAA (General Knowledge [Grades 1–3], Tarjuma-tul-Quran [starts Grade 6]).
 */
export function getAllClass5PastPaperSubjects(): PastPaperSubjectEntry[] {
  const mathPapers = getClass5MathPastPapers();

  const subjects: PastPaperSubjectEntry[] = [
    {
      id: 'mathematics',
      title: 'Mathematics',
      urduTitle: 'ریاضی',
      curriculumStatus: 'active_class_5',
      curriculumNote:
        'Core Class 5 Punjab SNC/PECTAA subject (2021–2025). Preserved separately from existing Mathematics Past Papers module.',
      archiveCutoffNote: 'Ilmkidunya PEC archive stops at 2018; 2021–2025 SBA PDFs require EMIS login.',
      accentColor: 'from-pink-600/30 via-rose-600/20 to-indigo-600/30',
      iconEmoji: '∑',
      papers: mathPapers,
    },
    {
      id: 'english',
      title: 'English',
      urduTitle: 'انگریزی',
      curriculumStatus: 'active_class_5',
      curriculumNote:
        'Core Class 5 Punjab SNC/PECTAA subject covering grammar, vocabulary, reading comprehension, sentence formation, tenses, spelling, and writing.',
      archiveCutoffNote: 'Ilmkidunya PEC English archive stops at 2018.',
      accentColor: 'from-sky-600/30 via-blue-600/20 to-indigo-600/30',
      iconEmoji: 'Aa',
      papers: buildUnavailableYearPapers({
        idPrefix: 'class5-english',
        subjectLabel: 'English',
        originalSourceNote:
          'No openly accessible complete official PDF verified (PECTAA / PEC IBS required)',
        answerKeyNote: 'Official answer key / rubric not publicly downloadable',
        missingNoticePrefix:
          'All pages of the Class 5 English SBA paper and official marking rubric are unavailable publicly for full-page inspection',
        accessGuidance: ACCESS_GUIDANCE_SBA,
        sources: buildSubjectSources(
          'https://www.ilmkidunya.com/past_papers/pec-5th-class-english-past-papers.aspx',
          'Ilmkidunya PEC 5th Class English Archive',
          'Archive lists centralized PEC English papers up to 2018 only (2018-objective-english-64065, 2018-subjective-english-64064). Zero 2021–2025 papers exist there.'
        ),
      }),
    },
    {
      id: 'urdu',
      title: 'Urdu',
      urduTitle: 'اردو',
      curriculumStatus: 'active_class_5',
      curriculumNote:
        'Core Class 5 Punjab SNC/PECTAA subject covering قواعد، الفاظ، فہمِ عبارت، جملے، تشریح اور تحریری سوالات۔',
      archiveCutoffNote: 'Ilmkidunya PEC Urdu archive stops at 2018.',
      accentColor: 'from-emerald-600/30 via-teal-600/20 to-cyan-600/30',
      iconEmoji: 'اردو',
      papers: buildUnavailableYearPapers({
        idPrefix: 'class5-urdu',
        subjectLabel: 'Urdu',
        originalSourceNote:
          'No openly accessible complete official PDF verified (PECTAA / PEC IBS required)',
        answerKeyNote: 'Official answer key / rubric not publicly downloadable',
        missingNoticePrefix:
          'All pages of the Class 5 Urdu SBA paper and official marking rubric are unavailable publicly for full-page inspection',
        accessGuidance: ACCESS_GUIDANCE_SBA,
        sources: buildSubjectSources(
          'https://www.ilmkidunya.com/past_papers/pec-5th-class-urdu-past-papers.aspx',
          'Ilmkidunya PEC 5th Class Urdu Archive',
          'Archive lists centralized PEC Urdu papers up to 2018 only (2018-urdu-objective-64085, 2018-urdu-subjective-64086). Zero 2021–2025 papers exist there.'
        ),
      }),
    },
    {
      id: 'general_science',
      title: 'General Science',
      urduTitle: 'جنرل سائنس',
      curriculumStatus: 'active_class_5',
      curriculumNote:
        'Core Class 5 Punjab SNC/PECTAA subject covering concepts, definitions, diagrams, short answers, and scientific explanations.',
      archiveCutoffNote: 'Ilmkidunya PEC General Science archive stops at 2018.',
      accentColor: 'from-cyan-600/30 via-emerald-600/20 to-teal-600/30',
      iconEmoji: '⚗',
      papers: buildUnavailableYearPapers({
        idPrefix: 'class5-science',
        subjectLabel: 'General Science',
        originalSourceNote:
          'No openly accessible complete official PDF verified (PECTAA / PEC IBS required)',
        answerKeyNote: 'Official answer key / rubric not publicly downloadable',
        missingNoticePrefix:
          'All pages of the Class 5 General Science SBA paper and official marking rubric are unavailable publicly for full-page inspection',
        accessGuidance: ACCESS_GUIDANCE_SBA,
        sources: buildSubjectSources(
          'https://www.ilmkidunya.com/past_papers/pec-5th-class-general-science-past-papers.aspx',
          'Ilmkidunya PEC 5th Class Science Archive',
          'Archive lists centralized PEC Science papers up to 2018 only (2018-science-objective/subjective). Zero 2021–2025 papers exist there.'
        ),
      }),
    },
    {
      id: 'islamiat',
      title: 'Islamiat',
      urduTitle: 'اسلامیات',
      curriculumStatus: 'active_class_5',
      curriculumNote:
        'Core Class 5 Punjab SNC/PECTAA subject for Muslim students covering beliefs, Seerah, ethics, Hadith, and selected Quranic verses with translation.',
      archiveCutoffNote: 'Ilmkidunya PEC Islamiat archive stops at 2018.',
      accentColor: 'from-green-600/30 via-emerald-600/20 to-lime-600/25',
      iconEmoji: '☪',
      papers: buildUnavailableYearPapers({
        idPrefix: 'class5-islamiat',
        subjectLabel: 'Islamiat',
        originalSourceNote:
          'No openly accessible complete official PDF verified (PECTAA / PEC IBS required)',
        answerKeyNote: 'Official answer key / rubric not publicly downloadable',
        missingNoticePrefix:
          'All pages of the Class 5 Islamiat SBA paper and official marking rubric are unavailable publicly for full-page inspection',
        accessGuidance: ACCESS_GUIDANCE_SBA,
        sources: buildSubjectSources(
          'https://www.ilmkidunya.com/past_papers/pec-5th-class-islamiat-past-papers.aspx',
          'Ilmkidunya PEC 5th Class Islamiat Archive',
          'Archive lists centralized PEC Islamiat papers up to 2018 only (2018-islamiat-objective/subjective). Zero 2021–2025 papers exist there.'
        ),
      }),
    },
    {
      id: 'social_studies',
      title: 'Social Studies',
      urduTitle: 'معاشرتی علوم',
      curriculumStatus: 'active_class_5',
      curriculumNote:
        'Core Class 5 Punjab SNC/PECTAA subject (Masharti Uloom / formerly Pak Studies) covering history, geography, citizenship, culture, and basic economics.',
      archiveCutoffNote: 'Ilmkidunya PEC Pak Studies archive stops at 2013.',
      accentColor: 'from-amber-600/30 via-orange-600/20 to-yellow-600/25',
      iconEmoji: '🌍',
      papers: buildUnavailableYearPapers({
        idPrefix: 'class5-social-studies',
        subjectLabel: 'Social Studies',
        originalSourceNote:
          'No openly accessible complete official PDF verified (PECTAA / PEC IBS required)',
        answerKeyNote: 'Official answer key / rubric not publicly downloadable',
        missingNoticePrefix:
          'All pages of the Class 5 Social Studies SBA paper and official marking rubric are unavailable publicly for full-page inspection',
        accessGuidance: ACCESS_GUIDANCE_SBA,
        sources: buildSubjectSources(
          'https://www.ilmkidunya.com/past_papers/pec-5th-class-pak-studies-past-papers.aspx',
          'Ilmkidunya PEC 5th Class Pak Studies Archive',
          'Archive lists centralized PEC Pak Studies papers up to 2013 only (2013-pak-studies-objective/subjective). Zero 2021–2025 papers exist there.'
        ),
      }),
    },
    {
      id: 'nazra_quran',
      title: 'Nazra Quran Majeed',
      urduTitle: 'ناظرہ قرآن مجید',
      curriculumStatus: 'active_class_5',
      curriculumNote:
        'Compulsory Class 5 Punjab curriculum subject covering Parahs 19–30 recitation (Tilawat), Tajweed rules, and selected Duas — assessed via oral/written SBA rubrics.',
      archiveCutoffNote: 'No open PDF archive exists for Grade 5 Nazra Quran SBA rubrics (2021–2025).',
      accentColor: 'from-emerald-700/30 via-green-600/20 to-teal-600/25',
      iconEmoji: '📖',
      papers: buildUnavailableYearPapers({
        idPrefix: 'class5-nazra-quran',
        subjectLabel: 'Nazra Quran Majeed',
        assessmentLabelByYear: {
          2025: 'Unavailable (Oral / Written SBA Rubric)',
          2024: 'Unavailable (Oral / Written SBA Rubric)',
          2023: 'Unavailable (Oral / Written SBA Rubric)',
          2022: 'Unavailable (Oral / Written SBA Rubric)',
          2021: 'Unavailable (Oral / Written SBA Rubric)',
        },
        originalSourceNote:
          'No openly accessible complete official PDF or oral rubric verified (PECTAA / PEC IBS required)',
        answerKeyNote: 'Official SBA recitation/written rubric not publicly downloadable',
        missingNoticePrefix:
          'Official Class 5 Nazra Quran Majeed SBA assessment sheets and rubrics are unavailable publicly for inspection. No Quranic verses or translations have been invented',
        accessGuidance: ACCESS_GUIDANCE_SBA,
        sources: [
          COMMON_PECTAA_SOURCE,
          COMMON_IBS_SOURCE,
          COMMON_SCRIBD_NOTE,
        ],
      }),
    },
    {
      id: 'ethics',
      title: 'Ethics (Non-Muslim Students)',
      urduTitle: 'اخلاقیات',
      curriculumStatus: 'alternative_non_muslim',
      curriculumNote:
        'Official alternative subject to Islamiat for non-Muslim Class 5 students under the Punjab curriculum.',
      archiveCutoffNote: 'Ilmkidunya PEC Ethics archive stops at 2012.',
      accentColor: 'from-violet-600/30 via-purple-600/20 to-indigo-600/30',
      iconEmoji: '⚖',
      papers: buildUnavailableYearPapers({
        idPrefix: 'class5-ethics',
        subjectLabel: 'Ethics',
        originalSourceNote:
          'No openly accessible complete official PDF verified (PECTAA / PEC IBS required)',
        answerKeyNote: 'Official answer key / rubric not publicly downloadable',
        missingNoticePrefix:
          'All pages of the Class 5 Ethics SBA paper and official rubric are unavailable publicly for full-page inspection',
        accessGuidance: ACCESS_GUIDANCE_SBA,
        sources: buildSubjectSources(
          'https://www.ilmkidunya.com/past_papers/pec-5th-class-ethics-past-papers.aspx',
          'Ilmkidunya PEC 5th Class Ethics Archive',
          'Archive lists centralized PEC Ethics papers up to 2012 only (2012-ethics-objective/subjective). Zero 2021–2025 papers exist there.'
        ),
      }),
    },
    {
      id: 'general_knowledge',
      title: 'General Knowledge',
      urduTitle: 'واقفیت عامہ',
      curriculumStatus: 'not_separate_class_5_subject',
      curriculumNote:
        'Under the Punjab Single National Curriculum (SNC / PECTAA), General Knowledge (Waqfiyat-e-Aama) is strictly a Grades 1–3 subject. In Grades 4 and 5, it splits into two separate subjects: General Science and Social Studies.',
      archiveCutoffNote: 'Not a standalone Class 5 exam subject (2021–2025).',
      accentColor: 'from-slate-600/40 via-slate-700/30 to-slate-800/40',
      iconEmoji: 'ℹ',
      papers: buildUnavailableYearPapers({
        idPrefix: 'class5-general-knowledge',
        subjectLabel: 'General Knowledge',
        assessmentLabelByYear: {
          2025: 'Not a Separate Class 5 Subject (See Science & Social Studies)',
          2024: 'Not a Separate Class 5 Subject (See Science & Social Studies)',
          2023: 'Not a Separate Class 5 Subject (See Science & Social Studies)',
          2022: 'Not a Separate Class 5 Subject (See Science & Social Studies)',
          2021: 'Not a Separate Class 5 Subject (See Science & Social Studies)',
        },
        originalSourceNote:
          'Punjab SNC/PECTAA curriculum assigns General Knowledge to Grades 1–3 only',
        answerKeyNote: 'Not applicable as a separate Class 5 paper',
        missingNoticePrefix:
          'General Knowledge is NOT taught or examined as a separate Class 5 subject under Punjab SNC (2021–2025). Please open General Science and Social Studies instead',
        accessGuidance:
          'Under Punjab SNC, Grades 4–5 split General Knowledge into General Science and Social Studies (Masharti Uloom).',
        sources: [COMMON_PECTAA_SOURCE],
      }),
    },
    {
      id: 'tarjuma_tul_quran',
      title: 'Tarjuma-tul-Quran',
      urduTitle: 'ترجمۃ القرآن المجید',
      curriculumStatus: 'not_separate_class_5_subject',
      curriculumNote:
        'Under the Punjab SNC / PECTAA scheme of studies, standalone Tarjuma-tul-Quran-ul-Majeed begins formally in Grade 6 (Middle School). In Class 5, Quranic study is taught through Nazra Quran Majeed (Parahs 19–30) and selected verses/translations inside Islamiat.',
      archiveCutoffNote: 'Standalone textbook/paper begins at Grade 6 — not Class 5.',
      accentColor: 'from-slate-600/40 via-slate-700/30 to-emerald-950/40',
      iconEmoji: '۞',
      papers: buildUnavailableYearPapers({
        idPrefix: 'class5-tarjuma-tul-quran',
        subjectLabel: 'Tarjuma-tul-Quran',
        assessmentLabelByYear: {
          2025: 'Not a Standalone Class 5 Paper (Starts Grade 6)',
          2024: 'Not a Standalone Class 5 Paper (Starts Grade 6)',
          2023: 'Not a Standalone Class 5 Paper (Starts Grade 6)',
          2022: 'Not a Standalone Class 5 Paper (Starts Grade 6)',
          2021: 'Not a Standalone Class 5 Paper (Starts Grade 6)',
        },
        originalSourceNote:
          'Punjab SNC/PECTAA places standalone Tarjuma-tul-Quran-ul-Majeed starting in Grade 6',
        answerKeyNote: 'Not applicable as a standalone Class 5 paper; see Nazra Quran Majeed & Islamiat',
        missingNoticePrefix:
          'Standalone Tarjuma-tul-Quran-ul-Majeed is NOT part of the Class 5 Punjab SNC exam scheme (starts Grade 6). No verses or translations have been invented',
        accessGuidance:
          'For Class 5 Quranic studies in Punjab, refer to Nazra Quran Majeed (Parahs 19–30) and the Quranic translation portions inside Islamiat.',
        sources: [COMMON_PECTAA_SOURCE],
      }),
    },
  ];

  // Guarantee unique subject IDs & deduplicated newest-first papers
  const seen = new Set<PastPaperSubjectId>();
  return subjects.filter((s) => {
    if (seen.has(s.id)) return false;
    seen.add(s.id);
    return true;
  });
}
