import { buildPracticeQuestions } from './practiceHelpers';
import type { PastPaperQuestion } from '../types/pastPapers';

/**
 * Unique, grade-level Practice Q&A banks for Middle Classes 6–8.
 * Key format: `${classNumber}:${subjectSlug}`
 * Progressively harder than Primary (sets, ratios, linear equations, science concepts,
 * CS fundamentals, History, Geography, grammar). Zero fabricated Arabic verses.
 */
export const MIDDLE_PRACTICE_BANKS: Record<string, PastPaperQuestion[]> = {
  // ======================= CLASS 6 =======================
  '6:mathematics': buildPracticeQuestions('p-c6-math', [
    { label: 'Sets', q: 'Which of the following is a well-defined set?', options: ['(a) Good students', '(b) Days of the week', '(c) Tasty fruits', '(d) Tall boys'], ans: '(b) Days of the week', sol: 'Step 1: A set has clearly defined elements.\nStep 2: Days of the week are fixed and identical for everyone.\nFinal Result: (b) Days of the week', ur: 'ہفتے کے دن واضح اور مقرر ہیں، اس لیے یہ درست سیٹ ہے۔' },
    { label: 'Ratio', q: 'Simplify the ratio 12 : 18 to lowest terms.', ans: '2 : 3', sol: 'Step 1: Find HCF of 12 and 18 = 6.\nStep 2: Divide both terms by 6: 12÷6 = 2, 18÷6 = 3.\nFinal Result: 2 : 3', ur: '6 پر تقسیم کرنے سے نسبت 2 : 3 بنتی ہے۔' },
    { label: 'Algebra', q: 'Solve for x: x + 9 = 21.', ans: 'x = 12', sol: 'Step 1: Subtract 9 from both sides.\nStep 2: x = 21 − 9 = 12.\nCheck: 12 + 9 = 21.\nFinal Result: x = 12', ur: '21 − 9 = 12، لہٰذا x = 12۔' },
    { label: 'Integers', q: 'Evaluate: (−8) + (+13) = ?', ans: '+5', sol: 'Step 1: Signs differ, so subtract magnitudes: 13 − 8 = 5.\nStep 2: Keep the sign of the larger magnitude (+).\nFinal Result: +5', ur: '13 − 8 = 5، علامت جمع (+5)۔' },
    { label: 'Geometry', q: 'Find the sum of interior angles of a triangle.', ans: '180°', sol: 'Step 1: Fundamental theorem of triangles: ∠A + ∠B + ∠C = 180°.\nFinal Result: 180°', ur: 'مثلث کے تینوں اندرونی زاویوں کا مجموعہ 180° ہوتا ہے۔' },
    { label: 'Percentage', q: 'Find 20% of 150.', ans: '30', sol: 'Step 1: 20% = 20/100 = 1/5.\nStep 2: (1/5) × 150 = 30.\nFinal Result: 30', ur: '150 کا 20 فیصد 30 ہے۔' },
  ]),

  '6:english': buildPracticeQuestions('p-c6-eng', [
    { label: 'Parts of Speech', q: 'Identify the conjunction: "He studied hard so he passed the test."', options: ['(a) hard', '(b) so', '(c) passed', '(d) test'], ans: '(b) so', sol: '"so" joins two clauses showing result.', ur: '"so" دو جملوں کو جوڑنے والا conjunction ہے۔' },
    { label: 'Active / Passive', q: 'Change to passive voice: "Ali writes a letter."', ans: 'A letter is written by Ali.', sol: 'Object (a letter) becomes subject + is + past participle (written) + by Ali.', ur: 'مفعول کو فاعل بنائیں: A letter is written by Ali.' },
    { label: 'Tenses', q: 'Fill in the blank (past continuous): She ______ a story when I arrived.', ans: 'was reading (She was reading a story when I arrived.)', sol: 'Past continuous = was/were + verb-ing.', ur: 'ماضی جاری: was reading۔' },
    { label: 'Comprehension', passage: 'Clean air depends heavily on forests. Trees absorb carbon dioxide and release oxygen, keeping our planet cooler and healthier.', q: 'Which gas do trees absorb according to the passage?', ans: 'Carbon dioxide.', sol: 'Sentence 2 states: "Trees absorb carbon dioxide and release oxygen..."', ur: 'درخت کاربن ڈائی آکسائیڈ جذب کرتے ہیں۔' },
    { label: 'Vocabulary', q: 'Choose the antonym of "Generous":', options: ['(a) Kind', '(b) Selfish', '(c) Helpful', '(d) Friendly'], ans: '(b) Selfish', sol: 'Generous means willing to share; selfish means thinking only of oneself.', ur: 'Generous کا متضاد Selfish ہے۔' },
  ]),

  '6:urdu': buildPracticeQuestions('p-c6-ur', [
    { label: 'قواعد', q: 'اسم صفت کی تعریف مع مثال لکھیں۔', ans: 'وہ لفظ جو کسی اسم کی اچھائی، برائی یا کیفیت بیان کرے، جیسے: بہادر، خوبصورت۔', sol: 'صفت اسم کی خصوصیت بتاتی ہے۔', ur: 'اسم کی خاصیت بتانے والا لفظ صفت ہے۔' },
    { label: 'مذکر مؤنث', q: 'مؤنث لکھیں: استاذ، شاعر۔', ans: 'استانی، شاعرہ', sol: 'درست تانیث: استاذ → استانی، شاعر → شاعرہ۔', ur: 'استانی اور شاعرہ۔' },
    { label: 'مترادف', q: 'مترادف لکھیں: بہادر، آفتاب۔', ans: 'دلیر، سورج', sol: 'بہادر = دلیر، آفتاب = سورج۔', ur: 'دلیر اور سورج۔' },
    { label: 'تلمیح و ادب', q: 'مصرعہ مکمل کرنے کے لیے لفظ کا ہم قافیہ کیا ہوتا ہے؟', ans: 'اشعار کے آخر میں آنے والے ایک جیسی آواز کے الفاظ قافیہ کہلاتے ہیں۔', sol: 'جیسے: رات، بات، سات۔', ur: 'ایک جیسی آواز والے آخری الفاظ قافیہ کہلاتے ہیں۔' },
  ]),

  '6:general_science': buildPracticeQuestions('p-c6-sci', [
    { label: 'Cells', q: 'What is the basic structural and functional unit of all living things?', options: ['(a) Organ', '(b) Cell', '(c) Tissue', '(d) System'], ans: '(b) Cell', sol: 'Every living organism is made of one or more cells.', ur: 'خلیہ (Cell) جانداروں کی بنیادی اکائی ہے۔' },
    { label: 'Photosynthesis', q: 'Name the green pigment in leaves that absorbs sunlight.', ans: 'Chlorophyll', sol: 'Chlorophyll inside chloroplasts captures light energy for photosynthesis.', ur: 'کلوروفل پتوں کو سبز رنگ اور دھوپ جذب کرنے کی طاقت دیتا ہے۔' },
    { label: 'Energy', q: 'Which energy transformation occurs in an electric bulb?', ans: 'Electrical energy → Light energy (and heat energy).', sol: 'Electricity turns into light and a small amount of heat.', ur: 'برقی توانائی روشنی اور حرارت میں تبدیل ہوتی ہے۔' },
    { label: 'Mixtures', q: 'How can salt be separated from salt water?', ans: 'By evaporation.', sol: 'Heating evaporates the water, leaving solid salt crystals behind.', ur: 'تبخیر (Evaporation) کے ذریعے نمک پانی سے الگ کیا جاتا ہے۔' },
  ]),

  '6:computer_science': buildPracticeQuestions('p-c6-cs', [
    { label: 'Basics', q: 'Which device is an INPUT device?', options: ['(a) Monitor', '(b) Keyboard', '(c) Printer', '(d) Speaker'], ans: '(b) Keyboard', sol: 'Keyboard sends data into the computer; monitor, printer, and speaker are output devices.', ur: 'کی بورڈ ان پٹ ڈیوائس ہے۔' },
    { label: 'Hardware vs Software', q: 'Define computer software.', ans: 'A set of instructions/programs that tell computer hardware what to do (e.g., MS Word, browser).', sol: 'Hardware is physical; software is digital programs.', ur: 'سافٹ ویئر پروگراموں کا مجموعہ ہے جو ہارڈویئر کو ہدایت دیتا ہے۔' },
    { label: 'CPU', q: 'What does CPU stand for?', ans: 'Central Processing Unit', sol: 'Often called the "brain" of the computer.', ur: 'CPU کا مخفف Central Processing Unit ہے۔' },
  ]),

  '6:history': buildPracticeQuestions('p-c6-his', [
    { label: 'Indus Valley', q: 'Name two famous ancient cities of the Indus Valley Civilization.', ans: 'Mohenjo-Daro and Harappa.', sol: 'Known for planned grid streets, brick houses, and drainage systems.', ur: 'موہنجو داڑو اور ہڑپہ۔' },
    { label: 'Chronology', q: 'What does BCE stand for in history?', ans: 'Before Common Era', sol: 'Used to date historical events before year 1 CE.', ur: 'BCE کا مطلب Before Common Era ہے۔' },
  ]),

  '6:geography': buildPracticeQuestions('p-c6-geo', [
    { label: 'Earth Structure', q: 'Name the three main internal layers of the Earth.', ans: 'Crust, Mantle, and Core.', sol: 'Crust is the outer layer, mantle in the middle, core at the center.', ur: 'قشرِ ارض (Crust)، مینٹل (Mantle)، اور مرکزہ (Core)۔' },
    { label: 'Atmosphere', q: 'Which gas makes up the largest part (~78%) of Earth’s atmosphere?', options: ['(a) Oxygen', '(b) Nitrogen', '(c) Carbon dioxide', '(d) Argon'], ans: '(b) Nitrogen', sol: 'Dry air is roughly 78% nitrogen and 21% oxygen.', ur: 'فضا میں تقریباً 78 فیصد نائٹروجن ہوتی ہے۔' },
  ]),

  '6:islamiat': buildPracticeQuestions('p-c6-isl', [
    { label: 'Faith', q: 'What does Tawheed mean?', ans: 'Belief in the Oneness of Allah Almighty.', sol: 'Tawheed is the central pillar of Islamic belief.', ur: 'توحید کا مطلب اللہ تعالیٰ کو ایک ماننا ہے۔' },
    { label: 'Worship', q: 'What is the meaning of "Salah"?', ans: 'Obligatory prayer offered five times daily.', sol: 'Salah establishes direct remembrance of Allah.', ur: 'نماز (صلاۃ) دن میں پانچ وقت کی فرض عبادت ہے۔' },
  ]),

  '6:tarjuma_tul_quran': buildPracticeQuestions('p-c6-ttq', [
    { label: 'Subject Overview', q: 'In which grade does standalone Tarjuma-tul-Quran-ul-Majeed begin under Punjab SNC?', ans: 'Grade 6 (Class 6).', sol: 'Students begin learning word-by-word meanings and central themes of selected Surahs.', ur: 'پنجاب نصاب میں ترجمۃ القرآن مجید چھٹی جماعت سے مستقل مضمون کے طور پر شروع ہوتا ہے۔' },
    { label: 'Study Method', q: 'What are the two main goals of studying Tarjuma-tul-Quran?', ans: 'Understanding the translation/meaning of Quranic themes and applying their moral guidance in daily life.', sol: 'Focus on accurate meaning from verified textbooks/teachers.', ur: 'قرآن کے پیغام کو سمجھنا اور اس پر عمل کرنا۔' },
  ]),

  '6:ethics': buildPracticeQuestions('p-c6-eth', [
    { label: 'Social Values', q: 'Explain empathy in one sentence.', ans: 'Empathy means understanding and caring about how another person feels.', sol: 'Empathy reduces conflict and builds kindness.', ur: 'دوسروں کے جذبات کو سمجھنا ہمدردی (Empathy) کہلاتا ہے۔' },
    { label: 'Responsibility', q: 'Why should we protect public property like parks and buses?', ans: 'Public property belongs to all citizens and helps everyone.', sol: 'Caring for shared spaces keeps the city clean and safe.', ur: 'عوامی املاک سب کی مشترکہ سہولت ہیں۔' },
  ]),

  // ======================= CLASS 7 =======================
  '7:mathematics': buildPracticeQuestions('p-c7-math', [
    { label: 'Linear Equation', q: 'Solve for x: 3x − 5 = 16.', ans: 'x = 7', sol: 'Step 1: Add 5 to both sides: 3x = 21.\nStep 2: Divide by 3: x = 21 ÷ 3 = 7.\nCheck: 3(7) − 5 = 21 − 5 = 16.\nFinal Result: x = 7', ur: '3x = 21 ⇒ x = 7۔' },
    { label: 'Profit & Loss', q: 'A bicycle bought for Rs. 4,000 is sold for Rs. 4,600. Find the profit percentage.', ans: '15%', sol: 'Step 1: Profit = SP − CP = 4,600 − 4,000 = Rs. 600.\nStep 2: Profit % = (Profit ÷ CP) × 100 = (600 ÷ 4,000) × 100 = 15%.\nFinal Result: 15%', ur: 'منافع = 600 روپے، فیصد = (600/4000)×100 = 15%۔' },
    { label: 'Exponents', q: 'Simplify: 2³ × 2⁴ = ?', options: ['(a) 2⁷ (128)', '(b) 2¹²', '(c) 4⁷', '(d) 2¹'], ans: '(a) 2⁷ (128)', sol: 'Step 1: Same base → add exponents: 2^(3+4) = 2⁷.\nStep 2: 2⁷ = 128.\nFinal Result: (a) 2⁷ (128)', ur: '2³ × 2⁴ = 2⁷ = 128۔' },
    { label: 'Circles', q: 'Find the circumference of a circle with radius 7 cm (use π = 22/7).', ans: '44 cm', sol: 'Step 1: C = 2πr.\nStep 2: C = 2 × (22/7) × 7 = 44 cm.\nFinal Result: 44 cm', ur: 'محیط = 2 × 22/7 × 7 = 44 سینٹی میٹر۔' },
    { label: 'Algebraic Identity', q: 'Expand: (a + b)²', ans: 'a² + 2ab + b²', sol: 'Step 1: (a + b)(a + b) = a² + ab + ba + b² = a² + 2ab + b².\nFinal Result: a² + 2ab + b²', ur: 'a² + 2ab + b²۔' },
  ]),

  '7:english': buildPracticeQuestions('p-c7-eng', [
    { label: 'Direct / Indirect', q: 'Change to indirect speech: He said, "I am happy."', ans: 'He said that he was happy.', sol: 'Change pronoun "I" → "he" and tense "am" → "was".', ur: 'He said that he was happy.' },
    { label: 'Conditionals', q: 'Complete the first conditional: If it rains, we ______ inside.', options: ['(a) stay', '(b) will stay', '(c) stayed', '(d) staying'], ans: '(b) will stay', sol: 'First conditional: If + present simple, will + base verb.', ur: 'درست جواب will stay ہے۔' },
    { label: 'Comprehension', passage: 'Recycling paper, glass, and plastic reduces waste in landfills and saves natural resources and energy.', q: 'State two benefits of recycling from the passage.', ans: 'It reduces landfill waste and saves natural resources and energy.', sol: 'All benefits appear directly in the sentence.', ur: 'ری سائیکلنگ کچرا کم کرتی اور وسائل بچاتی ہے۔' },
    { label: 'Vocabulary', q: 'Choose the correct homophone: "The doctor asked me to be ______." (patient / patience)', ans: 'patient', sol: '"patient" is an adjective here meaning calm; "patience" is a noun.', ur: 'یہاں درست لفظ patient (صبر کرنے والا) ہے۔' },
  ]),

  '7:urdu': buildPracticeQuestions('p-c7-ur', [
    { label: 'قواعد', q: 'حرفِ جار کی دو مثالیں دیں۔', ans: 'میں، پر، سے، تک، کو۔', sol: 'حروفِ جار اسم کا تعلق فعل یا دوسرے اسم سے ظاہر کرتے ہیں۔', ur: 'میں، پر، سے، کو حروفِ جار ہیں۔' },
    { label: 'تشبیہ', q: 'تشبیہ کسے کہتے ہیں؟', ans: 'کسی ایک چیز کو کسی مشترک خوبی کی بنا پر دوسری چیز جیسا قرار دینا، جیسے: بچہ چاند کی طرح خوبصورت ہے۔', sol: '"کی طرح" حرفِ تشبیہ ہے۔', ur: 'کسی مشترک صفت کی وجہ سے موازنہ کرنا تشبیہ ہے۔' },
    { label: 'واحد جمع', q: 'جمع لکھیں: خبر، علم۔', ans: 'اخبار، علوم', sol: 'خبر → اخبار، علم → علوم۔', ur: 'اخبار اور علوم۔' },
  ]),

  '7:general_science': buildPracticeQuestions('p-c7-sci', [
    { label: 'Chemistry Basics', q: 'What is the chemical formula of water?', options: ['(a) CO₂', '(b) H₂O', '(c) O₂', '(d) NaCl'], ans: '(b) H₂O', sol: 'Two hydrogen atoms bonded to one oxygen atom.', ur: 'پانی کا کیمیائی فارمولا H₂O ہے۔' },
    { label: 'Human Systems', q: 'Which organ system breaks down food into nutrients?', ans: 'Digestive system', sol: 'Includes mouth, stomach, small intestine, and large intestine.', ur: 'نظامِ انہضام غذا کو ہضم کرتا ہے۔' },
    { label: 'Waves & Sound', q: 'Can sound travel through a vacuum (empty space)?', ans: 'No — sound needs a medium (solid, liquid, or gas) to travel.', sol: 'Vibrations require particles to pass on.', ur: 'نہیں، آواز کو سفر کے لیے واسطے (ہوا/مائع/ٹھوس) کی ضرورت ہوتی ہے۔' },
    { label: 'Heat Transfer', q: 'Name the three modes of heat transfer.', ans: 'Conduction, Convection, and Radiation.', sol: 'Conduction in solids, convection in fluids, radiation through space.', ur: 'ایصال (Conduction)، حمل (Convection)، اشعاع (Radiation)۔' },
  ]),

  '7:computer_science': buildPracticeQuestions('p-c7-cs', [
    { label: 'Memory', q: 'Which memory is volatile (loses data when power turns off)?', options: ['(a) Hard Disk', '(b) RAM', '(c) SSD', '(d) ROM'], ans: '(b) RAM', sol: 'RAM holds active programs temporarily and clears on shutdown.', ur: 'RAM عارضی (volatile) میموری ہے۔' },
    { label: 'Networking', q: 'What does LAN stand for?', ans: 'Local Area Network', sol: 'Connects computers inside a home, school, or office.', ur: 'LAN کا مطلب Local Area Network ہے۔' },
    { label: 'Cyber Safety', q: 'Give one rule for creating a strong password.', ans: 'Use a mix of uppercase, lowercase, numbers, and symbols (and never share it).', sol: 'Strong passwords protect accounts from hackers.', ur: 'پاس ورڈ میں بڑے/چھوٹے حروف، نمبر اور علامات شامل کریں۔' },
  ]),

  '7:history': buildPracticeQuestions('p-c7-his', [
    { label: 'Medieval Period', q: 'Name the famous Muslim mathematician whose book "Al-Jabr" gave algebra its name.', ans: 'Muhammad ibn Musa al-Khwarizmi', sol: 'He also inspired the word "algorithm".', ur: 'محمد بن موسیٰ الخوارزمی۔' },
    { label: 'Subcontinent', q: 'Which empire built the Badshahi Mosque in Lahore?', ans: 'The Mughal Empire (commissioned by Aurangzeb Alamgir).', sol: 'Completed in 1673 in Lahore.', ur: 'مغل سلطنت (اورنگزیب عالمگیر کے دور میں)۔' },
  ]),

  '7:geography': buildPracticeQuestions('p-c7-geo', [
    { label: 'Weather & Climate', q: 'What is the difference between weather and climate?', ans: 'Weather is day-to-day atmospheric condition; climate is the average weather pattern over many years (30+ years).', sol: 'Short-term vs long-term average.', ur: 'موسم روزانہ کی کیفیت ہے جبکہ آب و ہوا کئی سالوں کا اوسط ہے۔' },
    { label: 'Agriculture', q: 'Name the two major crop seasons of Pakistan.', ans: 'Rabi (winter crops, e.g., wheat) and Kharif (summer crops, e.g., rice, cotton).', sol: 'Seasonal farming depends on temperature and monsoon rain.', ur: 'ربیع (گندم) اور خریف (چاول، کپاس)۔' },
  ]),

  '7:islamiat': buildPracticeQuestions('p-c7-isl', [
    { label: 'Social Ethics', q: 'Why is patience (Sabr) important in daily life?', ans: 'It helps believers stay calm, fair, and grateful during difficulties.', sol: 'Sabr builds strong character and inner peace.', ur: 'صبر مشکلات میں ثابت قدمی اور سکون دیتا ہے۔' },
    { label: 'History', q: 'What was the treaty signed between Muslims and Quraysh in 6 AH called?', ans: 'Treaty of Hudaybiyyah (صلح حدیبیہ)', sol: 'Described as a clear victory leading to peace.', ur: 'صلح حدیبیہ (6 ہجری)۔' },
  ]),

  '7:tarjuma_tul_quran': buildPracticeQuestions('p-c7-ttq', [
    { label: 'Surah Themes', q: 'What is the difference between Makki and Madani Surahs?', ans: 'Makki Surahs were revealed before Hijrah (emphasizing faith & Tawheed); Madani Surahs were revealed after Hijrah (emphasizing laws & community life).', sol: 'Key foundational classification in Quranic studies.', ur: 'مکی سورتیں ہجرت سے پہلے اور مدنی سورتیں ہجرت کے بعد نازل ہوئیں۔' },
    { label: 'Study Ethics', q: 'Should students quote Quranic verses from memory without verifying?', ans: 'No — always verify exact Arabic text and translation from a printed Mushaf or reliable textbook.', sol: 'Accuracy is essential in religious studies.', ur: 'قرآنی آیات اور ترجمہ ہمیشہ مستند نسخے سے تصدیق کر کے لکھیں۔' },
  ]),

  '7:ethics': buildPracticeQuestions('p-c7-eth', [
    { label: 'Justice', q: 'What does fairness mean in a classroom?', ans: 'Giving every student equal rules, respect, and opportunities.', sol: 'Fairness builds trust and unity.', ur: 'انصاف کا مطلب سب طلبہ کے ساتھ برابر سلوک ہے۔' },
    { label: 'Digital Ethics', q: 'Why should we avoid spreading unverified rumours online?', ans: 'Rumours harm innocent people and spread dishonesty.', sol: 'Always verify facts before sharing.', ur: 'بے تصدیق افواہیں پھیلانا دوسروں کو نقصان پہنچاتا ہے۔' },
  ]),

  // ======================= CLASS 8 =======================
  '8:mathematics': buildPracticeQuestions('p-c8-math', [
    { label: 'Square Root', q: 'Find the square root of 225.', options: ['(a) 13', '(b) 14', '(c) 15', '(d) 16'], ans: '(c) 15', sol: 'Step 1: Factorize 225 = 3 × 3 × 5 × 5 = (3 × 5)².\nStep 2: √225 = 3 × 5 = 15.\nCheck: 15 × 15 = 225.\nFinal Result: (c) 15', ur: '15 × 15 = 225، اس لیے √225 = 15۔' },
    { label: 'Pythagoras Theorem', q: 'In a right triangle, the legs are 6 cm and 8 cm. Find the hypotenuse.', ans: '10 cm', sol: 'Step 1: c² = a² + b² = 6² + 8² = 36 + 64 = 100.\nStep 2: c = √100 = 10 cm.\nFinal Result: 10 cm', ur: 'c² = 36 + 64 = 100 ⇒ c = 10 سینٹی میٹر۔' },
    { label: 'Simultaneous Linear Equations', q: 'Solve: x + y = 10 and x − y = 4.', ans: 'x = 7, y = 3', sol: 'Step 1: Add both equations: 2x = 14 → x = 7.\nStep 2: Substitute x = 7 into x + y = 10 → y = 3.\nCheck: 7 + 3 = 10 and 7 − 3 = 4.\nFinal Result: x = 7, y = 3', ur: 'جمع کرنے سے 2x=14 ⇒ x=7، y=3۔' },
    { label: 'Factorization', q: 'Factorize: x² − 25.', ans: '(x − 5)(x + 5)', sol: 'Step 1: Use difference of squares a² − b² = (a − b)(a + b).\nStep 2: x² − 5² = (x − 5)(x + 5).\nFinal Result: (x − 5)(x + 5)', ur: 'x² − 25 = (x − 5)(x + 5)۔' },
    { label: 'Volume', q: 'Find the volume of a cube of edge 4 cm.', ans: '64 cm³', sol: 'Step 1: Volume = edge³ = 4 × 4 × 4 = 64 cm³.\nFinal Result: 64 cm³', ur: 'حجم = 4³ = 64 مکعب سینٹی میٹر۔' },
  ]),

  '8:english': buildPracticeQuestions('p-c8-eng', [
    { label: 'Voice', q: 'Change to passive voice: "The students planted trees."', ans: 'Trees were planted by the students.', sol: 'Simple past passive = was/were + past participle.', ur: 'Trees were planted by the students.' },
    { label: 'Modal Verbs', q: 'Choose the modal showing obligation: "You ______ wear a helmet when riding a motorbike."', options: ['(a) must', '(b) might', '(c) could', '(d) may'], ans: '(a) must', sol: '"must" expresses strong duty/safety rule.', ur: 'لازمی ہدایت کے لیے must استعمال ہوتا ہے۔' },
    { label: 'Phrasal Verbs', q: 'What does the phrasal verb "give up" mean?', ans: 'To stop trying / quit.', sol: 'Example: Never give up on learning.', ur: 'give up کا مطلب ہار ماننا یا ترک کرنا ہے۔' },
    { label: 'Comprehension', passage: 'Renewable energy comes from sources that replenish naturally, such as sunlight, wind, and flowing water. Using them helps cut air pollution.', q: 'List three renewable energy sources mentioned in the passage.', ans: 'Sunlight, wind, and flowing water.', sol: 'All three are named directly in sentence 1.', ur: 'سورج کی روشنی، ہوا، اور بہتا ہوا پانی۔' },
  ]),

  '8:urdu': buildPracticeQuestions('p-c8-ur', [
    { label: 'قواعد', q: 'مبتدا اور خبر کی مثال دیں۔', ans: 'جملہ: "آسمان نیلا ہے" — آسمان (مبتدا)، نیلا ہے (خبر)۔', sol: 'جس کے بارے میں بات ہو وہ مبتدا اور جو بیان ہو وہ خبر ہے۔', ur: 'آسمان مبتدا ہے اور نیلا ہے خبر۔' },
    { label: 'محاورات', q: 'محاورہ "پھولے نہ سمانا" کا مفہوم لکھیں۔', ans: 'بہت زیادہ خوش ہونا۔', sol: 'مثال: نتیجہ سن کر وہ پھولا نہ سمایا۔', ur: 'بہت خوش ہونا۔' },
    { label: 'صنفِ ادب', q: 'حمد اور نعت میں بنیادی فرق کیا ہے؟', ans: 'حمد میں اللہ تعالیٰ کی تعریف ہوتی ہے جبکہ نعت میں حضرت محمد ﷺ کی مدح بیان کی جاتی ہے۔', sol: 'اہم ادبی تعریف۔', ur: 'حمد اللہ کی تعریف، نعت نبی ﷺ کی تعریف۔' },
  ]),

  '8:general_science': buildPracticeQuestions('p-c8-sci', [
    { label: 'Acids & Bases', q: 'What colour does blue litmus paper turn in an acid?', options: ['(a) Green', '(b) Red', '(c) Yellow', '(d) Remains blue'], ans: '(b) Red', sol: 'Acids turn blue litmus paper red; bases turn red litmus blue.', ur: 'تیزاب نیلے لٹمس پیپر کو سرخ کر دیتا ہے۔' },
    { label: 'Genetics', q: 'Where are genes located inside a cell?', ans: 'On chromosomes inside the nucleus.', sol: 'DNA carries hereditary instructions.', ur: 'جینز مرکزے (nucleus) کے کروموسومز پر ہوتے ہیں۔' },
    { label: 'Pressure', q: 'Write the formula for pressure.', ans: 'Pressure = Force ÷ Area (P = F / A)', sol: 'SI unit of pressure is Pascal (N/m²).', ur: 'دباؤ = قوت ÷ رقبہ (P = F/A)۔' },
    { label: 'Periodic Table', q: 'What is the chemical symbol for Oxygen and Iron?', ans: 'Oxygen = O, Iron = Fe.', sol: 'Fe comes from Latin "ferrum".', ur: 'آکسیجن: O، لوہا: Fe۔' },
  ]),

  '8:computer_science': buildPracticeQuestions('p-c8-cs', [
    { label: 'Spreadsheets', q: 'Which symbol begins every formula in MS Excel / spreadsheets?', options: ['(a) #', '(b) =', '(c) $', '(d) @'], ans: '(b) =', sol: 'Example: =SUM(A1:A5).', ur: 'ایکسل میں ہر فارمولا "=" سے شروع ہوتا ہے۔' },
    { label: 'Algorithms', q: 'Define a flowchart.', ans: 'A step-by-step diagram using standard shapes (oval, rectangle, diamond, arrows) to represent an algorithm.', sol: 'Helps plan programs visually.', ur: 'فلو چارٹ الگورتھم کی تصویری شکل ہے۔' },
    { label: 'Internet', q: 'What does URL stand for?', ans: 'Uniform Resource Locator', sol: 'A web address pointing to a page on the internet.', ur: 'URL کا مطلب Uniform Resource Locator ہے۔' },
  ]),

  '8:history': buildPracticeQuestions('p-c8-his', [
    { label: 'Pakistan Movement', q: 'In which year was the Lahore Resolution (Pakistan Resolution) passed?', options: ['(a) 1930', '(b) 1940', '(c) 1945', '(d) 1947'], ans: '(b) 1940', sol: 'Passed on 23 March 1940 at Minto Park (now Greater Iqbal Park), Lahore.', ur: 'قراردادِ لاہور 23 مارچ 1940ء کو منظور ہوئی۔' },
    { label: 'Leaders', q: 'Who presented the famous Allahabad Address of 1930?', ans: 'Allama Muhammad Iqbal', sol: 'Proposed the vision of a separate homeland for Muslims of northwest India.', ur: 'علامہ محمد اقبال نے 1930ء کا خطبہ الہ آباد دیا۔' },
  ]),

  '8:geography': buildPracticeQuestions('p-c8-geo', [
    { label: 'Oceans & Continents', q: 'Name the largest continent in the world.', ans: 'Asia', sol: 'Pakistan is located in South Asia.', ur: 'ایشیا دنیا کا سب سے بڑا براعظم ہے۔' },
    { label: 'Natural Disasters', q: 'What instrument measures earthquake waves?', ans: 'Seismograph', sol: 'Earthquake strength is commonly reported using the moment/Richter scale.', ur: 'زلزلے کی لہریں سیسموگراف (Seismograph) سے ماپی جاتی ہیں۔' },
  ]),

  '8:islamiat': buildPracticeQuestions('p-c8-isl', [
    { label: 'Beliefs', q: 'What is Khatam-e-Nubuwwat?', ans: 'The belief that Hazrat Muhammad (PBUH) is the final prophet and no prophet will come after him.', sol: 'Fundamental article of Islamic faith.', ur: 'ختمِ نبوت یعنی آپ ﷺ اللہ کے آخری نبی ہیں۔' },
    { label: 'Rights', q: 'Distinguish between Huqooq-ul-Allah and Huqooq-ul-Ibad.', ans: 'Huqooq-ul-Allah are duties owed to Allah (worship); Huqooq-ul-Ibad are duties owed to fellow human beings (justice, kindness).', sol: 'Both are essential in Islam.', ur: 'حقوق اللہ: اللہ کے حقوق؛ حقوق العباد: بندوں کے حقوق۔' },
  ]),

  '8:tarjuma_tul_quran': buildPracticeQuestions('p-c8-ttq', [
    { label: 'Curriculum Guidance', q: 'Name two good practices when studying the meaning of a Surah.', ans: 'Read an authentic approved translation and note its core moral lessons.', sol: 'Prevents misinterpretation and improves comprehension.', ur: 'مستند ترجمہ پڑھیں اور اخلاقی اسباق سمجھیں۔' },
    { label: 'Themes', q: 'Why does the Quran frequently remind readers about gratitude (Shukr)?', ans: 'Gratitude keeps the heart humble, content, and generous toward others.', sol: 'Core ethical teaching across many chapters.', ur: 'شکر گزاری دل کو عاجز اور مطمئن رکھتی ہے۔' },
  ]),

  '8:ethics': buildPracticeQuestions('p-c8-eth', [
    { label: 'Leadership', q: 'Name two qualities of a good leader.', ans: 'Honesty and fairness (also listening to others and taking responsibility).', sol: 'True leadership serves the group.', ur: 'دیانت داری اور انصاف اچھے رہنما کی خوبیاں ہیں۔' },
    { label: 'Peacebuilding', q: 'What is the best way to solve a disagreement with a classmate?', ans: 'Talk calmly, listen to both sides, and reach a fair compromise.', sol: 'Dialogue resolves conflict peacefully.', ur: 'پُرسکون گفتگو اور ایک دوسرے کی بات سن کر اختلاف حل کریں۔' },
  ]),
};
