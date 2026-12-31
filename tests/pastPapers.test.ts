import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BOARD_CLASSES_CATALOG,
  BOARD_EXAM_CLASSES_CATALOG,
  BOARD_EXAM_CLASS_NUMBERS,
  HSSC_GROUPS,
  PAPER_CATEGORY_BUCKET_LABELS,
  PRACTICE_ONLY_CLASSES_CATALOG,
  PRACTICE_ONLY_CLASS_NUMBERS,
  doesSubjectBelongToHsscGroup,
  findBoardPaperById,
  getAllPracticeBanksForClass,
  getPapersForClass,
  getPracticeBankForClassSubject,
  searchBoardPapers,
} from '../src/data/boardPastPapersCatalog';
import {
  getPracticeBankStats,
  getPracticeQuestions,
} from '../src/data/practiceBanksIndex';
import { buildQualityCoverageReport } from '../src/data/coverageChecklist';
import {
  deduplicatePapers,
  deduplicateQuestions,
  getClass5MathPastPapers,
  getPastPaperIntegritySummary,
} from '../src/data/class5MathPastPapers';
import { getAllClass5PastPaperSubjects } from '../src/data/class5OtherSubjectsPastPapers';
import {
  DEFAULT_PAST_PAPER_PROGRESS,
  loadPastPaperProgress,
  savePastPaperProgress,
  toggleQuestionIdInList,
} from '../src/services/pastPapersStorage';
import {
  addSavedPaperEntry,
  isPaperSavedInList,
  loadSavedPapers,
  normalizeSavedPaperEntries,
  removeSavedPaper,
  toggleSavedPaper,
} from '../src/services/savedPapersService';
import type { PastPaperQuestion } from '../src/types/pastPapers';

const store = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
  },
});

function run() {
  // 1. All 12 classes present in ascending order (Class 1 -> Class 12)
  assert.deepEqual(
    BOARD_CLASSES_CATALOG.map((c) => c.classNumber),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
  );
  assert.deepEqual(
    BOARD_CLASSES_CATALOG.map((c) => c.label),
    [
      'Class 1',
      'Class 2',
      'Class 3',
      'Class 4',
      'Class 5',
      'Class 6',
      'Class 7',
      'Class 8',
      'Class 9',
      'Class 10',
      'Class 11',
      'Class 12',
    ]
  );

  // 2. Verify board accuracy & honest labeling (SBA vs Model Paper vs Board Exam)
  for (let classNum = 1; classNum <= 7; classNum++) {
    const papers = getPapersForClass(classNum);
    assert.ok(papers.length > 0, `Class ${classNum} should have papers`);
    for (const p of papers) {
      if (p.id === 'class5-math-2024') {
        assert.equal(p.categoryKind, 'sba');
        assert.equal(p.record.questions.length, 35);
        assert.equal(p.availabilityLabel, 'Solved (Review)');
      } else if (p.id === 'class5-math-2019-model') {
        assert.equal(p.categoryKind, 'model_paper');
        assert.equal(p.record.questions.length, 36);
        assert.equal(p.availabilityLabel, 'Solved (Review)');
      } else if (p.id === 'class5-math-2023') {
        assert.equal(p.categoryKind, 'sba');
        assert.equal(p.categoryBucket, 'sba_assessment');
        assert.equal(p.record.questions.length, 0);
        assert.equal(p.availabilityLabel, 'Key Only');
      } else {
        assert.equal(p.categoryKind, 'sba', `${p.id} should be sba`);
        assert.equal(p.record.questions.length, 0, `${p.id} should have 0 questions`);
        assert.equal(p.availabilityLabel, 'Not yet available', `${p.id} should be Not yet available`);
      }
    }
  }

  // Class 8 distinguishes PECTAA/SBA from PECTAA Model Papers
  const class8Sba = getPapersForClass(8, 'pectaa_sba');
  const class8Model = getPapersForClass(8, 'pectaa_model');
  assert.ok(class8Sba.every((p) => p.categoryKind === 'sba'));
  assert.ok(class8Model.length > 0);
  assert.ok(class8Model.every((p) => p.categoryKind === 'model_paper'));
  assert.ok(class8Model.every((p) => p.availabilityLabel === 'Official Portal'));
  assert.ok(class8Model.every((p) => p.title.includes('(Model Paper)')));

  // Classes 9-12 include all Punjab BISE boards and honest "Not yet available" status
  for (let classNum = 9; classNum <= 12; classNum++) {
    const lahorePapers = getPapersForClass(classNum, 'bise_lahore');
    const multanPapers = getPapersForClass(classNum, 'bise_multan');
    assert.ok(lahorePapers.length > 0);
    assert.ok(lahorePapers.every((p) => p.categoryKind === 'board_exam' && p.boardId === 'bise_lahore'));
    assert.ok(multanPapers.every((p) => p.categoryKind === 'board_exam' && p.boardId === 'bise_multan'));
    assert.ok(lahorePapers.every((p) => p.availabilityLabel === 'Not yet available'));
    assert.ok(lahorePapers.every((p) => p.record.questions.length === 0));
  }

  // 3. Unique paper IDs & exact lookup across all 12 classes (zero duplicates)
  const seenIds = new Set<string>();
  for (const cls of BOARD_CLASSES_CATALOG) {
    for (const board of cls.boards) {
      const items = getPapersForClass(cls.classNumber, board.id);
      if (cls.classNumber === 5 && board.id !== cls.boards[0].id) continue;
      for (const item of items) {
        assert.ok(!seenIds.has(item.id), `Duplicate ID detected: ${item.id}`);
        seenIds.add(item.id);
        const resolved = findBoardPaperById(item.id);
        assert.ok(resolved, `Could not resolve paper by ID: ${item.id}`);
        assert.equal(resolved.id, item.id);
        assert.equal(resolved.classNumber, item.classNumber);
        assert.equal(resolved.year, item.year);
      }
    }
  }

  // 4. Existing Class 5 Math module preserved + solved 2024 SBA & 2019 PEC Model papers
  const mathPapers = getClass5MathPastPapers();
  assert.deepEqual(mathPapers.map((p) => p.year), [2025, 2024, 2023, 2022, 2021, 2019]);
  assert.equal(findBoardPaperById('class5-math-2025')?.classNumber, 5);
  assert.equal(findBoardPaperById('class5-math-2021')?.year, 2021);
  assert.equal(findBoardPaperById('class5-math-2019-model')?.classNumber, 5);
  assert.equal(findBoardPaperById('class5-math-2019-model')?.categoryKind, 'model_paper');
  assert.equal(findBoardPaperById('class5-math-2019-model')?.availabilityLabel, 'Solved (Review)');
  assert.equal(findBoardPaperById('class5-math-2024')?.availabilityLabel, 'Solved (Review)');
  assert.equal(getAllClass5PastPaperSubjects().length, 10);

  // Strict completeness checks for 2024 SBA Math (35 Qs: 34 verified, 1 needs_review)
  const p2024 = mathPapers.find((p) => p.id === 'class5-math-2024')!;
  const s2024 = getPastPaperIntegritySummary(p2024);
  assert.equal(p2024.availabilityStatus, 'partial_verified');
  assert.equal(s2024.totalOriginalQuestions, 35);
  assert.equal(s2024.extractedCount, 35);
  assert.equal(s2024.answeredCount, 35);
  assert.equal(s2024.verifiedCount, 34);
  assert.equal(s2024.unverifiedOrReviewCount, 1);
  assert.equal(s2024.duplicateQuestionIds.length, 0);
  assert.equal(s2024.isComplete, false);
  assert.ok(
    p2024.questions.every(
      (q) =>
        q.correctAnswer.trim().length > 0 &&
        q.completeSolution.includes('Step 1:') &&
        q.completeSolution.includes('Final Result:')
    )
  );
  assert.equal(p2024.questions.find((q) => q.originalQuestionNumber === '22')?.verificationStatus, 'needs_review');

  // Strict completeness checks for 2019 PEC Model Math (36 Qs: 34 verified, 2 needs_review)
  const p2019 = mathPapers.find((p) => p.id === 'class5-math-2019-model')!;
  const s2019 = getPastPaperIntegritySummary(p2019);
  assert.equal(p2019.availabilityStatus, 'partial_verified');
  assert.equal(p2019.assessmentType, 'model_paper');
  assert.equal(s2019.totalOriginalQuestions, 36);
  assert.equal(s2019.extractedCount, 36);
  assert.equal(s2019.answeredCount, 36);
  assert.equal(s2019.verifiedCount, 34);
  assert.equal(s2019.unverifiedOrReviewCount, 2);
  assert.equal(s2019.duplicateQuestionIds.length, 0);
  assert.equal(s2019.isComplete, false);
  assert.ok(
    p2019.questions.every(
      (q) =>
        q.correctAnswer.trim().length > 0 &&
        q.completeSolution.includes('Step 1:') &&
        q.completeSolution.includes('Final Result:')
    )
  );
  assert.equal(p2019.questions.find((q) => q.originalQuestionNumber === '8')?.verificationStatus, 'needs_review');
  assert.equal(p2019.questions.find((q) => q.originalQuestionNumber === '10')?.verificationStatus, 'needs_review');

  // 2023 keeps official key metadata honestly without fabricating question statements
  const p2023 = mathPapers.find((p) => p.id === 'class5-math-2023')!;
  const s2023 = getPastPaperIntegritySummary(p2023);
  assert.equal(p2023.availabilityStatus, 'unavailable');
  assert.equal(p2023.questions.length, 0);
  assert.equal(s2023.statusLabel, 'KEY ONLY');
  assert.equal(s2023.missingOrUnreadableCount, 25);
  assert.ok(p2023.answerKeyStatus.includes('1:d'));
  assert.ok(p2023.answerKeyStatus.includes('25:d'));

  // 2025, 2022, 2021 remain honestly unavailable
  for (const yr of [2025, 2022, 2021]) {
    const p = mathPapers.find((item) => item.year === yr)!;
    assert.equal(p.availabilityStatus, 'unavailable');
    assert.equal(p.questions.length, 0);
  }

  // 5. Cross-class search (class, subject, board, year)
  assert.ok(searchBoardPapers('Physics').length > 0);
  assert.ok(searchBoardPapers('Lahore').some((p) => p.boardId === 'bise_lahore'));
  assert.ok(searchBoardPapers('2024').every((p) => p.year === 2024));
  assert.ok(searchBoardPapers('Class 9').every((p) => p.classNumber === 9));

  // 6. Deduplication & progress helpers
  const sampleQ = (id: string, order: number): PastPaperQuestion => ({
    id,
    originalQuestionNumber: String(order),
    order,
    section: 'mcq',
    sectionLabel: 'MCQ',
    questionText: 'Sample',
    options: ['(a) 1', '(b) 2'],
    correctAnswer: '(b) 2',
    completeSolution: '1 + 1 = 2',
    englishExplanation: 'Add 1 and 1.',
    urduExplanation: '1 اور 1 جمع کریں۔',
    verificationStatus: 'verified',
  });
  assert.deepEqual(
    deduplicateQuestions([sampleQ('q2', 2), sampleQ('q1', 1), sampleQ('q1', 1)]).map((q) => q.id),
    ['q1', 'q2']
  );
  assert.equal(deduplicatePapers([mathPapers[0], mathPapers[0], mathPapers[1]]).length, 2);
  assert.equal(getPastPaperIntegritySummary(mathPapers[0]).extractedCount, 0);

  store.clear();
  assert.deepEqual(loadPastPaperProgress('class5-math-2025', 'u1'), DEFAULT_PAST_PAPER_PROGRESS);
  assert.deepEqual(toggleQuestionIdInList([], 'q1'), ['q1']);
  savePastPaperProgress(
    'class5-math-2025',
    {
      completedQuestionIds: ['q1'],
      revisionQuestionIds: [],
      practiceSelections: {},
      preferredLanguage: 'en',
      updatedAt: 0,
    },
    'u1'
  );
  assert.deepEqual(loadPastPaperProgress('class5-math-2025', 'u1').completedQuestionIds, ['q1']);

  // 7. Save / Unsave / Persistence / Dedup / Isolation across Classes 1-12
  store.clear();
  const class9Physics2024 = findBoardPaperById('class-9-bise_lahore-physics-2024')!;
  const class5Math2025 = findBoardPaperById('class5-math-2025')!;
  assert.ok(class9Physics2024 && class5Math2025);

  const s1 = toggleSavedPaper(
    {
      id: class9Physics2024.id,
      year: class9Physics2024.year,
      subject: class9Physics2024.subjectTitle,
      paperTitle: class9Physics2024.title,
      classLabel: class9Physics2024.classLabel,
      boardName: class9Physics2024.boardName,
      categoryLabel: class9Physics2024.categoryLabel,
    },
    'student_1'
  );
  assert.equal(s1.isSaved, true);
  assert.equal(isPaperSavedInList(s1.entries, class9Physics2024.id), true);
  assert.equal(isPaperSavedInList(s1.entries, class5Math2025.id), false);
  assert.deepEqual(loadSavedPapers('student_2'), []);

  // Duplicate prevention
  const dup = addSavedPaperEntry(s1.entries, {
    id: class9Physics2024.id,
    year: class9Physics2024.year,
    subject: class9Physics2024.subjectTitle,
    paperTitle: class9Physics2024.title,
  });
  assert.equal(dup.length, 1);
  assert.equal(
    normalizeSavedPaperEntries([dup[0], dup[0]]).length,
    1
  );

  // Save solved 2024 SBA Math & 2019 Model Paper too, then remove only Class 9 Physics
  const solved2024 = findBoardPaperById('class5-math-2024')!;
  const solved2019 = findBoardPaperById('class5-math-2019-model')!;
  toggleSavedPaper(class5Math2025.record, 'student_1');
  toggleSavedPaper(solved2024.record, 'student_1');
  toggleSavedPaper(solved2019.record, 'student_1');
  assert.equal(loadSavedPapers('student_1').length, 4);
  removeSavedPaper(class9Physics2024.id, 'student_1');
  assert.deepEqual(
    loadSavedPapers('student_1').map((e) => e.paperId).sort(),
    [solved2019.id, solved2024.id, class5Math2025.id].sort()
  );

  // 8. Verify Exact 5 Bottom Navigation Tabs & Default Launch Screen = BOARD PAST PAPERS (NOT Reels!)
  const navSrc = fs.readFileSync(path.resolve('src/components/AndroidBottomNav.tsx'), 'utf8');
  const screenSrc = fs.readFileSync(path.resolve('src/components/PastPapersScreen.tsx'), 'utf8');
  const savedSrc = fs.readFileSync(path.resolve('src/components/SavedPapersScreen.tsx'), 'utf8');
  const appSrc = fs.readFileSync(path.resolve('src/App.tsx'), 'utf8');

  const labelMatches = Array.from(navSrc.matchAll(/label:\s*'([^']+)'/g)).map((m) => m[1]);
  assert.deepEqual(labelMatches, ['PAST PAPERS', 'GAMES', 'TASKS', 'VIOLET', 'SAVE']);
  assert.ok(!labelMatches.includes('Profile'));
  assert.ok(!labelMatches.includes('Reels'));

  // App opens on 'past_papers' (not 'home' Reels feed)
  assert.ok(appSrc.includes("useState<NavTab>('past_papers')"));
  assert.ok(appSrc.includes("useRef<NavTab[]>(['past_papers'])"));
  assert.ok(appSrc.includes("useRef<NavTab>('past_papers')"));

  // Required headings & no Reels elements inside PastPapersScreen
  assert.ok(screenSrc.includes('BOARD PAST PAPERS'));
  assert.ok(screenSrc.includes('Find previous examination papers by class, board, subject and year.'));
  assert.ok(screenSrc.includes('Not yet available'));
  assert.ok(screenSrc.includes('Open Paper'));
  assert.ok(!screenSrc.includes('For You'));
  assert.ok(!screenSrc.includes('Following'));
  assert.ok(!screenSrc.includes('Explore'));

  // Saved screen exact empty state and cross-class lookup
  assert.ok(savedSrc.includes('SAVED PAPERS'));
  assert.ok(savedSrc.includes('No saved papers yet. Save a paper to see it here.'));
  assert.ok(savedSrc.includes('findBoardPaperById'));

  // Profile, login, games, tasks, wallet preserved
  assert.ok(appSrc.includes("activeTab === 'profile'"));
  assert.ok(appSrc.includes('<ProfilePage'));

  // 9. Practice Q&A Library: Complete coverage across Classes 1–12 & strict separation from Official Papers
  const practiceStats = getPracticeBankStats();
  assert.equal(practiceStats.totalBanks, 143);
  assert.equal(practiceStats.totalQuestions, 595);

  const globalPracticeIds = new Set<string>();
  const globalPracticeTexts = new Map<string, string>();

  for (const cls of BOARD_CLASSES_CATALOG) {
    const classBanks = getAllPracticeBanksForClass(cls.classNumber);
    assert.equal(
      classBanks.length,
      cls.subjects.length,
      `Class ${cls.classNumber} should have a Practice Q&A bank for every subject`
    );

    for (const sub of cls.subjects) {
      const bank = getPracticeBankForClassSubject(cls.classNumber, sub.slug);
      assert.ok(bank, `Missing Practice Q&A bank for Class ${cls.classNumber} ${sub.slug}`);
      assert.equal(bank.isPracticeBank, true);
      assert.equal(bank.categoryKind, 'practice');
      assert.equal(bank.availabilityLabel, 'Practice Ready');
      assert.equal(bank.isVerifiedFullPaper, false);
      assert.equal(bank.record.assessmentType, 'practice_paper');
      assert.ok(
        bank.record.assessmentTypeLabel.includes('Not an Official Past Paper'),
        `Practice bank ${bank.id} must clearly disclose it is not an official past paper`
      );
      assert.ok(bank.record.questions.length > 0);

      // Must resolve identically by ID (for Saved Papers reload)
      const resolvedBank = findBoardPaperById(bank.id);
      assert.ok(resolvedBank);
      assert.equal(resolvedBank.record.questions.length, bank.record.questions.length);

      for (const q of bank.record.questions) {
        assert.ok(!globalPracticeIds.has(q.id), `Duplicate global practice question ID: ${q.id}`);
        globalPracticeIds.add(q.id);

        const normQ = q.questionText.trim().toLowerCase();
        assert.ok(
          !globalPracticeTexts.has(normQ),
          `Duplicate question text across banks: "${normQ}" (${globalPracticeTexts.get(normQ)} vs ${bank.id})`
        );
        globalPracticeTexts.set(normQ, bank.id);

        assert.ok(q.questionText.trim().length > 0);
        assert.ok(q.correctAnswer.trim().length > 0);
        assert.ok(q.completeSolution.trim().length > 0);

        // MCQ answer consistency check
        if (q.options && q.options.length > 0) {
          const prefix = /^\(([a-d])\)/i.exec(q.correctAnswer.trim());
          const matchesOption = prefix
            ? q.options.some((opt) =>
                opt.trim().toLowerCase().startsWith(`(${prefix[1].toLowerCase()})`)
              )
            : q.options.some((opt) =>
                opt.trim().toLowerCase().includes(q.correctAnswer.trim().toLowerCase())
              );
          assert.ok(matchesOption, `MCQ answer mismatch in ${q.id}: ${q.correctAnswer}`);
        }

        // Reading comprehension must attach passage
        if (
          `${q.sectionLabel} ${q.topicTag ?? ''}`.toLowerCase().includes('comprehension')
        ) {
          assert.ok(q.passage && q.passage.trim().length > 0, `Missing passage on ${q.id}`);
        }
        // Matching pairs if present must be non-empty
        if (q.matchingPairs) {
          assert.ok(q.matchingPairs.length > 0, `Empty matchingPairs on ${q.id}`);
        }
      }
    }
  }

  // Flagship Class 1 English Practice Q&A: 84 Qs covering all 27 requested topics
  const c1English = getPracticeQuestions(1, 'english');
  assert.equal(c1English.length, 84);
  const c1TopicSet = new Set(c1English.map((q) => (q.topicTag ?? q.sectionLabel).toLowerCase()));
  assert.equal(c1TopicSet.size, 27);
  const requiredC1Topics = [
    'capital letters',
    'small letters',
    'alphabet recognition',
    'missing letters',
    'alphabet sequencing',
    'vowels and consonants',
    'beginning sounds',
    'ending sounds',
    'matching words and pictures',
    'naming words',
    'common objects',
    'animals and birds',
    'colours',
    'fruits and vegetables',
    'singular and plural',
    'opposite words',
    'simple vocabulary',
    'articles (a/an)',
    'simple grammar',
    'fill in the blanks',
    'choose the correct answer',
    'complete the sentences',
    'make simple sentences',
    'reading comprehension',
    'short passages with comprehension questions',
    'correct spelling',
    'word recognition',
  ];
  for (const topic of requiredC1Topics) {
    assert.ok(c1TopicSet.has(topic), `Missing Class 1 English topic: ${topic}`);
  }
  assert.ok(c1English.filter((q) => Boolean(q.passage)).length >= 6);
  assert.ok(c1English.filter((q) => Boolean(q.matchingPairs?.length)).length >= 4);

  // Strict Official vs Practice separation in UI
  assert.ok(screenSrc.includes('Practice Q&A'));
  assert.ok(screenSrc.includes('Official Past Papers'));
  assert.ok(screenSrc.includes('PRACTICE QUESTIONS & ANSWERS (Not an Official Paper)'));
  assert.ok(screenSrc.includes('Source &amp; Status Details'));

  // Save / Unsave / Persist / Retain full Q&A for Practice Banks alongside Official Papers
  store.clear();
  const c1EngBank = findBoardPaperById('practice-class-1-english')!;
  assert.ok(c1EngBank && c1EngBank.record.questions.length === 84);
  const practiceSave = toggleSavedPaper(
    {
      id: c1EngBank.id,
      year: c1EngBank.year,
      subject: c1EngBank.subjectTitle,
      paperTitle: c1EngBank.title,
      classLabel: c1EngBank.classLabel,
      boardName: c1EngBank.boardName,
      categoryLabel: c1EngBank.categoryLabel,
    },
    'student_practice'
  );
  assert.equal(practiceSave.isSaved, true);
  // Duplicate save attempt must not create duplicate record
  const dedupedPractice = addSavedPaperEntry(practiceSave.entries, {
    id: c1EngBank.id,
    year: c1EngBank.year,
    subject: c1EngBank.subjectTitle,
    paperTitle: c1EngBank.title,
  });
  assert.equal(dedupedPractice.length, 1);
  // Reload from storage and resolve full 84 questions
  const reloadedPractice = loadSavedPapers('student_practice');
  assert.equal(reloadedPractice.length, 1);
  assert.equal(reloadedPractice[0].paperId, 'practice-class-1-english');
  const reopenedPractice = findBoardPaperById(reloadedPractice[0].paperId);
  assert.equal(reopenedPractice?.record.questions.length, 84);
  // Combine with an official solved paper, then unsave only practice bank
  toggleSavedPaper(solved2024.record, 'student_practice');
  assert.equal(loadSavedPapers('student_practice').length, 2);
  removeSavedPaper('practice-class-1-english', 'student_practice');
  assert.deepEqual(
    loadSavedPapers('student_practice').map((e) => e.paperId),
    ['class5-math-2024']
  );

  // Search surfaces Practice Q&A banks ahead of placeholders for topic queries
  assert.equal(searchBoardPapers('vowels')[0]?.id, 'practice-class-1-english');
  assert.ok(searchBoardPapers('Class 1').some((p) => p.id === 'practice-class-1-english'));

  // 10. Master Spec: Strict 6 Board Exam Classes vs 6 Practice-Only Classes, 9 Punjab BISE Boards, HSSC Groups
  assert.deepEqual([...BOARD_EXAM_CLASS_NUMBERS], [5, 8, 9, 10, 11, 12]);
  assert.deepEqual([...PRACTICE_ONLY_CLASS_NUMBERS], [1, 2, 3, 4, 6, 7]);
  assert.deepEqual(
    BOARD_EXAM_CLASSES_CATALOG.map((c) => c.classNumber),
    [5, 8, 9, 10, 11, 12]
  );
  assert.deepEqual(
    PRACTICE_ONLY_CLASSES_CATALOG.map((c) => c.classNumber),
    [1, 2, 3, 4, 6, 7]
  );
  for (const cls of PRACTICE_ONLY_CLASSES_CATALOG) {
    assert.ok(cls.authoritySummary.includes('Non-Board'));
  }

  // All 9 real Punjab BISE boards present for Classes 9–12
  const requiredPunjabBiseIds = [
    'bise_lahore',
    'bise_gujranwala',
    'bise_faisalabad',
    'bise_multan',
    'bise_rawalpindi',
    'bise_sargodha',
    'bise_bahawalpur',
    'bise_dgkhan',
    'bise_sahiwal',
  ];
  for (const classNum of [9, 10, 11, 12]) {
    const cls = BOARD_EXAM_CLASSES_CATALOG.find((c) => c.classNumber === classNum)!;
    const boardIds = cls.boards.map((b) => b.id);
    for (const reqId of requiredPunjabBiseIds) {
      assert.ok(boardIds.includes(reqId as never), `Class ${classNum} missing ${reqId}`);
    }
  }

  // HSSC Groups filtering for Classes 11–12
  assert.deepEqual(
    HSSC_GROUPS.map((g) => g.id),
    ['pre_medical', 'pre_engineering', 'ics', 'humanities', 'commerce']
  );
  assert.equal(doesSubjectBelongToHsscGroup(11, 'pre_medical', 'biology'), true);
  assert.equal(doesSubjectBelongToHsscGroup(11, 'pre_medical', 'mathematics'), false);
  assert.equal(doesSubjectBelongToHsscGroup(11, 'pre_engineering', 'mathematics'), true);
  assert.equal(doesSubjectBelongToHsscGroup(11, 'pre_engineering', 'biology'), false);
  assert.equal(doesSubjectBelongToHsscGroup(12, 'ics', 'computer_science'), true);
  assert.equal(doesSubjectBelongToHsscGroup(12, 'ics', 'chemistry'), false);
  assert.equal(doesSubjectBelongToHsscGroup(12, 'ics', 'biology'), false);
  assert.equal(doesSubjectBelongToHsscGroup(9, 'pre_medical', 'mathematics'), true);

  // Strict 4-category buckets & 11 metadata fields on every BoardPaperItem
  assert.deepEqual(Object.keys(PAPER_CATEGORY_BUCKET_LABELS).sort(), [
    'official_annual',
    'official_model',
    'practice_paper',
    'sba_assessment',
  ]);
  for (const sampleId of [
    'class5-math-2024',
    'class5-math-2019-model',
    'class5-math-2023',
    'class5-math-2025',
    'class-9-bise_lahore-physics-2024',
    'class-8-pectaa_model-mathematics-2024',
    'practice-class-1-english',
  ]) {
    const item = findBoardPaperById(sampleId)!;
    assert.ok(item, `Missing sample paper ${sampleId}`);
    assert.ok(item.classLabel.length > 0);
    assert.ok(item.boardName.length > 0);
    assert.ok(item.subjectTitle.length > 0);
    assert.ok(item.academicYear.length > 0);
    assert.ok(item.year > 0);
    assert.ok(item.examinationType.length > 0);
    assert.ok(item.paperType.length > 0);
    assert.ok(item.record.originalSource.length > 0);
    assert.ok(item.availabilityLabel.length > 0);
    assert.equal(typeof item.questionCount, 'number');
    assert.ok(item.answerVerificationStatus.length > 0);
  }
  assert.equal(findBoardPaperById('class5-math-2024')!.categoryBucket, 'sba_assessment');
  assert.equal(findBoardPaperById('class5-math-2019-model')!.categoryBucket, 'official_model');
  assert.equal(findBoardPaperById('class-9-bise_lahore-physics-2024')!.categoryBucket, 'official_annual');
  assert.equal(findBoardPaperById('practice-class-1-english')!.categoryBucket, 'practice_paper');

  // 4-tier verificationDetail labels & expanded Completeness Tracker
  assert.equal(s2024.statusLabel, 'SOLVED (REVIEW PENDING)');
  assert.equal(s2024.transcribedCount, 35);
  assert.equal(s2024.totalMcqs, 25);
  assert.equal(s2024.totalLongQuestions, 2);
  assert.equal(s2024.totalNumericalQuestions, 8);
  assert.equal(s2024.totalSubQuestions, 10);
  assert.equal(s2024.pendingReviewCount, 1);
  assert.equal(s2024.missingOrUnreadableCount, 0);
  assert.equal(
    p2024.questions.filter((q) => q.verificationDetail === 'Independently Solved and Checked').length,
    34
  );
  assert.equal(
    p2024.questions.find((q) => q.originalQuestionNumber === '22')?.verificationDetail,
    'Source Question Unclear'
  );

  assert.equal(s2019.statusLabel, 'SOLVED (REVIEW PENDING)');
  assert.equal(s2019.transcribedCount, 36);
  assert.equal(s2019.totalMcqs, 25);
  assert.equal(s2019.totalLongQuestions, 2);
  assert.equal(s2019.totalNumericalQuestions, 9);
  assert.equal(s2019.totalSubQuestions, 11);
  assert.equal(s2019.pendingReviewCount, 2);
  assert.equal(s2019.missingOrUnreadableCount, 0);
  assert.equal(
    p2019.questions.filter((q) => q.verificationDetail === 'Independently Solved and Checked').length,
    34
  );
  assert.equal(
    p2019.questions.find((q) => q.originalQuestionNumber === '8')?.verificationDetail,
    'Source Question Unclear'
  );
  assert.equal(
    p2019.questions.find((q) => q.originalQuestionNumber === '10')?.verificationDetail,
    'Source Question Unclear'
  );

  // Master Spec UI assertions
  assert.ok(screenSrc.includes('Board Exam Classes (6)'));
  assert.ok(screenSrc.includes('Practice Q&amp;A (1–12)'));
  assert.ok(screenSrc.includes('Non-Board Practice Q&amp;A (Classes 1–4, 6–7)'));
  assert.ok(screenSrc.includes('Paper Information &amp; Source Record'));
  assert.ok(screenSrc.includes('Hide Answers'));
  assert.ok(screenSrc.includes('Show Answers'));
  assert.ok(screenSrc.includes('Correct Option:'));
  assert.ok(savedSrc.includes('Key Only'));
  assert.ok(screenSrc.includes('CoverageChecklistCard'));
  assert.ok(screenSrc.includes('ScienceDiagram'));
  assert.ok(screenSrc.includes('Filter by chapter'));
  assert.ok(screenSrc.includes('Filter by question type'));
  assert.ok(screenSrc.includes('Filter by priority'));

  // Coverage Checklist, Two-Step Quality Check & Rule 10.8 Numerical assertions
  const report = buildQualityCoverageReport();
  assert.equal(report.totalClassesCovered, 12);
  assert.equal(report.officialBoardClasses, 6);
  assert.equal(report.practiceOnlyClasses, 6);
  assert.equal(report.totalUniqueSubjects, 31);
  assert.equal(report.fullTextbookCompletionClaimed, false);
  assert.equal(report.chaptersMappedCount, 22);
  assert.equal(report.textbookChaptersFullyReviewed, 0);
  assert.equal(report.textbookChaptersPendingAudit, 143);
  assert.equal(report.totalClassSubjectBanks, 143);
  assert.equal(report.totalTopicTagsReviewed, 535);
  assert.equal(report.practiceQuestions, 595);
  assert.equal(report.officialSolvedQuestions, 71);
  assert.equal(report.officialPapersObtained, 2);
  assert.equal(report.officialPapersStillUnavailable, 469);
  assert.equal(report.totalQuestionsCreated, 666);
  assert.equal(report.needsReviewQuestions, 3);
  assert.equal(report.totalVerifiedQuestions, 663);
  assert.equal(report.twoStepCheckSummary.passedBothChecks, 663);
  assert.equal(report.twoStepCheckSummary.heldForReview, 3);
  assert.equal(report.numericalQuestionsTotal, 35);
  assert.equal(report.numericalWithFullSteps, 35);
  assert.equal(report.labelledDiagramsCount, 6);

  // Verify Class 9 Physics (9 chapters) & Chemistry (13 chapters) PECTAA 2025-26 SNC coverage
  const phy9Ch = new Set(getPracticeQuestions(9, 'physics').map((q) => q.chapterName).filter(Boolean));
  const chem9Ch = new Set(getPracticeQuestions(9, 'chemistry').map((q) => q.chapterName).filter(Boolean));
  assert.equal(phy9Ch.size, 9, 'All 9 Class 9 Physics PECTAA 2025-26 chapters should be covered');
  assert.equal(chem9Ch.size, 13, 'All 13 Class 9 Chemistry PECTAA 2025-26 chapters should be covered');

  // Verify Commerce, Arts/Humanities & Language elective groups are mapped and populated
  assert.equal(doesSubjectBelongToHsscGroup(11, 'commerce', 'accounting'), true);
  assert.equal(doesSubjectBelongToHsscGroup(11, 'commerce', 'business_math'), true);
  assert.equal(doesSubjectBelongToHsscGroup(12, 'commerce', 'banking'), true);
  assert.equal(doesSubjectBelongToHsscGroup(12, 'commerce', 'commercial_geography'), true);
  assert.equal(doesSubjectBelongToHsscGroup(11, 'humanities', 'civics'), true);
  assert.equal(doesSubjectBelongToHsscGroup(11, 'humanities', 'sociology'), true);
  assert.equal(doesSubjectBelongToHsscGroup(11, 'humanities', 'punjabi'), true);
  assert.equal(doesSubjectBelongToHsscGroup(12, 'ics', 'statistics'), true);

  // Verify all 6 labelled inline SVG science diagrams exist in question banks
  const foundDiagramIds = new Set<string>();
  for (const cls of BOARD_CLASSES_CATALOG) {
    for (const bank of getAllPracticeBanksForClass(cls.classNumber)) {
      for (const q of bank.record.questions) {
        if (q.diagramId) foundDiagramIds.add(q.diagramId);
        if (q.section === 'numerical') {
          for (const req of ['Given:', 'Required:', 'Formula:', 'Substitution:', 'Calculation:', 'Final Answer:']) {
            assert.ok(
              q.completeSolution.includes(req),
              `${q.id} must include "${req}" in completeSolution`
            );
          }
          assert.equal(q.qualityChecks?.syllabusCheck, 'passed');
          assert.equal(q.qualityChecks?.independentCheck, 'passed');
        }
      }
    }
  }
  assert.deepEqual([...foundDiagramIds].sort(), [
    'animal_cell',
    'concave_lens',
    'flower_parts',
    'plant_cell',
    'simple_circuit',
    'water_cycle',
  ]);

  const chem9 = getPracticeQuestions(9, 'chemistry').find((q) => q.id === 'p-c9-chem-q01');
  assert.ok(chem9 && chem9.section === 'numerical' && chem9.completeSolution.includes('Given:') && chem9.completeSolution.includes('Final Answer:'));

  console.log(
    `PASS: 6 board exam classes + 6 practice-only classes (${seenIds.size} unique official/model records, ${practiceStats.totalBanks} Practice Q&A banks with ${practiceStats.totalQuestions} unique Q&As, ${report.totalUniqueSubjects} unique subjects), 9 Punjab BISE boards, 5 HSSC groups, 4-tier verification, Coverage Checklist (${report.totalVerifiedQuestions}/${report.totalQuestionsCreated} verified, ${report.needsReviewQuestions} review pending), ${report.numericalWithFullSteps}/${report.numericalQuestionsTotal} 6-part numericals, ${report.labelledDiagramsCount} SVG diagrams, expanded tracker, 27 Class 1 English topics, 5-tab nav, and persistent Save/Saved verified.`
  );
}

run();
