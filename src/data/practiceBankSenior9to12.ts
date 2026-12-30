import { buildPracticeQuestions } from './practiceHelpers';
import type { PastPaperQuestion } from '../types/pastPapers';

/**
 * Unique, board-level Practice Q&A banks for Matric (Classes 9–10) & Intermediate (Classes 11–12).
 * Key format: `${classNumber}:${subjectSlug}`
 * All Mathematics and Physics numericals include step-by-step derivations verified independently.
 * Zero fabricated Quranic verses or fake official board papers.
 */
export const SENIOR_PRACTICE_BANKS: Record<string, PastPaperQuestion[]> = {
  // ======================= CLASS 9 =======================
  '9:mathematics': buildPracticeQuestions('p-c9-math', [
    { label: 'Matrices', q: 'Find the determinant of A = [[4, 2], [3, 5]].', ans: '14', sol: 'Step 1: det(A) = (a×d) − (b×c).\nStep 2: det(A) = (4×5) − (2×3) = 20 − 6 = 14.\nFinal Result: 14', ur: 'det(A) = 20 − 6 = 14۔' },
    { label: 'Logarithms', q: 'Find the value of log₂(32).', options: ['(a) 4', '(b) 5', '(c) 6', '(d) 16'], ans: '(b) 5', sol: 'Step 1: Ask 2^x = 32.\nStep 2: Since 2⁵ = 32, x = 5.\nFinal Result: (b) 5', ur: '2⁵ = 32، لہٰذا log₂(32) = 5۔' },
    { label: 'Algebraic Formulas', q: 'If a + b = 7 and ab = 10, find a² + b².', ans: '29', sol: 'Step 1: (a + b)² = a² + b² + 2ab.\nStep 2: 7² = a² + b² + 2(10) → 49 = a² + b² + 20.\nStep 3: a² + b² = 49 − 20 = 29.\nFinal Result: 29', ur: '49 − 20 = 29۔' },
    { label: 'Factorization', q: 'Factorize completely: x² − 7x + 12.', ans: '(x − 3)(x − 4)', sol: 'Step 1: Find two numbers with product +12 and sum −7: −3 and −4.\nStep 2: x² − 3x − 4x + 12 = x(x − 3) − 4(x − 3) = (x − 3)(x − 4).\nFinal Result: (x − 3)(x − 4)', ur: '(x − 3)(x − 4)۔' },
    { label: 'Coordinate Geometry', q: 'Find the distance between A(1, 2) and B(4, 6).', ans: '5 units', sol: 'Step 1: d = √[(x₂−x₁)² + (y₂−y₁)²].\nStep 2: d = √[(4−1)² + (6−2)²] = √[9 + 16] = √25 = 5.\nFinal Result: 5 units', ur: 'فاصلہ = √(9 + 16) = 5 اکائیاں۔' },
  ]),

  '9:english': buildPracticeQuestions('p-c9-eng', [
    { label: 'Grammar – Verb Form', q: 'Choose the correct verb form: "She ______ to school every day."', options: ['(a) go', '(b) goes', '(c) going', '(d) gone'], ans: '(b) goes', sol: 'Third-person singular subject ("She") in simple present adds -es: goes.', ur: 'واحد غائب (She) کے ساتھ goes آتا ہے۔' },
    { label: 'Narration', q: 'Change into indirect speech: He said, "I have completed my work."', ans: 'He said that he had completed his work.', sol: 'Present perfect ("have completed") shifts to past perfect ("had completed").', ur: 'He said that he had completed his work.' },
    { label: 'Comprehension', passage: 'Time management helps students balance studies, health, and rest. Making a realistic daily schedule reduces last-minute exam stress.', q: 'How does a realistic daily schedule help students?', ans: 'It helps balance studies, health, and rest, and reduces last-minute exam stress.', sol: 'Stated clearly across both sentences.', ur: 'مناسب ٹائم ٹیبل پڑھائی، صحت اور آرام میں توازن رکھتا اور ذہنی دباؤ کم کرتا ہے۔' },
    { label: 'Figures of Speech', q: 'Identify the figure of speech: "He ran as fast as lightning."', ans: 'Simile', sol: 'A simile compares two different things using "as" or "like".', ur: '"as" کے ذریعے موازنہ تشبیہ (Simile) ہے۔' },
  ]),

  '9:urdu': buildPracticeQuestions('p-c9-ur', [
    { label: 'قواعد', q: 'استعارہ کی مختصر تعریف لکھیں۔', ans: 'جب کسی لفظ کو اس کے حقیقی معنی کی بجائے مجازی معنی میں تشبیہ کے علاقے کے ساتھ استعمال کیا جائے، جیسے: میرا شیر آیا۔', sol: 'استعارہ میں "کی طرح" نہیں آتا بلکہ براہِ راست وہی نام دے دیا جاتا ہے۔', ur: 'حرفِ تشبیہ کے بغیر مجازی استعمال استعارہ ہے۔' },
    { label: 'اصناف ادب', q: 'غزل کے پہلے شعر کو کیا کہتے ہیں؟', options: ['(a) مقطع', '(b) مطلع', '(c) ردیف', '(d) قافیہ'], ans: '(b) مطلع', sol: 'مطلع کے دونوں مصرعے ہم قافیہ و ہم ردیف ہوتے ہیں۔', ur: 'غزل کا پہلا شعر مطلع کہلاتا ہے۔' },
    { label: 'تخلیص و ترجمہ', q: 'مقطع کی پہچان کیا ہے؟', ans: 'غزل کا آخری شعر جس میں شاعر اپنا تخلص استعمال کرے۔', sol: 'اگر تخلص نہ ہو تو اسے صرف آخری شعر کہا جاتا ہے۔', ur: 'تخلص والا آخری شعر مقطع کہلاتا ہے۔' },
  ]),

  '9:physics': buildPracticeQuestions('p-c9-phy', [
    { label: 'Kinematics', q: 'A car starts from rest and accelerates uniformly at 2 m/s² for 5 s. Find its final velocity.', ans: '10 m/s', sol: 'Step 1: Given: vᵢ = 0, a = 2 m/s², t = 5 s.\nStep 2: Use v_f = vᵢ + at.\nStep 3: v_f = 0 + (2 × 5) = 10 m/s.\nFinal Result: 10 m/s', ur: 'v_f = 0 + 2×5 = 10 m/s۔' },
    { label: 'Dynamics', q: 'Find the force needed to accelerate a 4 kg mass at 3 m/s².', options: ['(a) 7 N', '(b) 12 N', '(c) 1.33 N', '(d) 15 N'], ans: '(b) 12 N', sol: 'Step 1: Newton’s 2nd law: F = ma.\nStep 2: F = 4 × 3 = 12 N.\nFinal Result: (b) 12 N', ur: 'F = ma = 4 × 3 = 12 نیوٹن۔' },
    { label: 'Work & Energy', q: 'Calculate kinetic energy of a 2 kg ball moving at 4 m/s.', ans: '16 J', sol: 'Step 1: KE = ½ m v².\nStep 2: KE = ½ × 2 × 4² = 1 × 16 = 16 J.\nFinal Result: 16 J', ur: 'KE = ½ × 2 × 16 = 16 جول۔' },
    { label: 'Units', q: 'What is the SI unit of Force and Power?', ans: 'Force: Newton (N); Power: Watt (W).', sol: '1 N = 1 kg·m/s²; 1 W = 1 J/s.', ur: 'قوت: نیوٹن، طاقت: واٹ۔' },
  ]),

  '9:chemistry': buildPracticeQuestions('p-c9-chem', [
    { label: 'Moles', q: 'Calculate the molar mass of H₂O (H = 1, O = 16).', ans: '18 g/mol', sol: 'Step 1: (2 × 1) + 16 = 18 g/mol.\nFinal Result: 18 g/mol', ur: 'پانی کا مولر ماس 18 g/mol ہے۔' },
    { label: 'Atomic Structure', q: 'Which subatomic particle carries a negative charge?', options: ['(a) Proton', '(b) Neutron', '(c) Electron', '(d) Nucleus'], ans: '(c) Electron', sol: 'Proton = +, Neutron = 0, Electron = −.', ur: 'الیکٹران پر منفی چارج ہوتا ہے۔' },
    { label: 'Periodic Table', q: 'Define atomic number (Z).', ans: 'The number of protons present in the nucleus of an atom.', sol: 'Each element has a unique atomic number.', ur: 'کسی ایٹم کے مرکزے میں پروٹونز کی تعداد ایٹمی نمبر کہلاتی ہے۔' },
  ]),

  '9:biology': buildPracticeQuestions('p-c9-bio', [
    { label: 'Cell Biology', q: 'Which organelle is known as the "powerhouse of the cell"?', options: ['(a) Ribosome', '(b) Mitochondrion', '(c) Lysosome', '(d) Vacuole'], ans: '(b) Mitochondrion', sol: 'Mitochondria produce cellular energy (ATP) via respiration.', ur: 'مائٹوکونڈریا خلیے کا پاور ہاؤس ہے۔' },
    { label: 'Cell Division', q: 'Distinguish between mitosis and meiosis.', ans: 'Mitosis produces 2 identical diploid daughter cells (growth/repair); meiosis produces 4 haploid gametes (sexual reproduction).', sol: 'Chromosome number stays same in mitosis and halves in meiosis.', ur: 'مائٹوسس میں کروموسومز برابر، میوسس میں آدھے رہ جاتے ہیں۔' },
    { label: 'Classification', q: 'List the five kingdoms of living organisms (Whittaker).', ans: 'Monera, Protista, Fungi, Plantae, and Animalia.', sol: 'Standard 5-kingdom classification in Grade 9 Biology.', ur: 'مونیرا، پروٹسٹا، فنجائی، پلانٹی، اور اینیمیلیا۔' },
  ]),

  '9:computer_science': buildPracticeQuestions('p-c9-cs', [
    { label: 'Number Systems', q: 'Convert binary (1010)₂ to decimal.', ans: '10', sol: 'Step 1: (1×8) + (0×4) + (1×2) + (0×1) = 8 + 0 + 2 + 0 = 10.\nFinal Result: 10', ur: '(1010)₂ = 8 + 2 = 10۔' },
    { label: 'Logic Gates', q: 'When does an AND gate output 1?', options: ['(a) When at least one input is 1', '(b) Only when ALL inputs are 1', '(c) Only when all inputs are 0', '(d) Never'], ans: '(b) Only when ALL inputs are 1', sol: 'A AND B = 1 only if A=1 and B=1.', ur: 'AND گیٹ صرف تمام ان پٹس 1 ہونے پر 1 دیتا ہے۔' },
    { label: 'Networking', q: 'What is the main difference between HTTP and HTTPS?', ans: 'HTTPS encrypts data using TLS/SSL for secure communication; HTTP is unencrypted.', sol: 'Always check for HTTPS on login or payment sites.', ur: 'HTTPS ڈیٹا کو انکرپٹ کر کے محفوظ بناتا ہے۔' },
  ]),

  '9:general_science': buildPracticeQuestions('p-c9-gsci', [
    { label: 'Nutrition', q: 'Which vitamin deficiency causes scurvy?', ans: 'Vitamin C', sol: 'Citrus fruits are rich in Vitamin C.', ur: 'وٹامن C کی کمی سے اسکروی ہوتی ہے۔' },
    { label: 'Environment', q: 'Name the main greenhouse gas emitted by burning fossil fuels.', ans: 'Carbon dioxide (CO₂)', sol: 'Traps infrared heat in Earth’s atmosphere.', ur: 'کاربن ڈائی آکسائیڈ (CO₂)۔' },
  ]),

  '9:islamiat': buildPracticeQuestions('p-c9-isl', [
    { label: 'History', q: 'In which year did the Battle of Badr take place?', options: ['(a) 1 AH', '(b) 2 AH', '(c) 3 AH', '(d) 5 AH'], ans: '(b) 2 AH', sol: 'Took place on 17 Ramadan, 2 AH.', ur: 'غزوہ بدر 2 ہجری (17 رمضان) میں ہوا۔' },
    { label: 'Social Teachings', q: 'Why is honesty in trade (Amanat & Sidaqat) stressed in Islam?', ans: 'It protects buyers and sellers, prevents fraud, and brings barakah and social trust.', sol: 'Core Islamic economic ethic.', ur: 'تجارت میں دیانت داری معاشرتی اعتماد اور برکت کا باعث ہے۔' },
  ]),

  '9:pakistan_studies': buildPracticeQuestions('p-c9-ps', [
    { label: 'History', q: 'Who wrote the pamphlet "Now or Never" coining the name Pakistan?', ans: 'Chaudhry Rahmat Ali (1933)', sol: 'Published at Cambridge in January 1933.', ur: 'چوہدری رحمت علی (1933ء)۔' },
    { label: 'Geography', q: 'Which mountain range contains K2 (second highest peak in the world)?', ans: 'Karakoram Range', sol: 'K2 stands at 8,611 metres in Gilgit-Baltistan.', ur: 'سلسلہ کوہ قراقرم۔' },
  ]),

  '9:tarjuma_tul_quran': buildPracticeQuestions('p-c9-ttq', [
    { label: 'Curriculum Scope', q: 'How are chapters organized for study in Matric Tarjuma-tul-Quran?', ans: 'Selected Makki/Madani Surahs studied for central theme, vocabulary, verified translation, and ethical lessons.', sol: 'Always consult the approved Punjab Textbook Board edition.', ur: 'مستند درسی کتاب کے مطابق مرکزی مضمون، الفاظ معنی اور ترجمہ۔' },
    { label: 'Verification Rule', q: 'What is the proper approach when citing Quranic translations in exams?', ans: 'Quote accurately from approved textbooks without paraphrasing exact words as literal quotes.', sol: 'Ensures academic and religious accuracy.', ur: 'ہمیشہ درست اور تصدیق شدہ ترجمہ نقل کریں۔' },
  ]),

  '9:ethics': buildPracticeQuestions('p-c9-eth', [
    { label: 'Moral Philosophy', q: 'Define integrity.', ans: 'Consistently following strong moral and honest principles even when no one is watching.', sol: 'Core theme of Class 9 Ethics.', ur: 'ہر حال میں سچائی اور اصولوں پر قائم رہنا دیانت (Integrity) ہے۔' },
    { label: 'Citizenship', q: 'Name two duties of a responsible citizen.', ans: 'Obeying laws and respecting the rights of others.', sol: 'Creates a fair, lawful society.', ur: 'قانون کا احترام اور دوسروں کے حقوق کا خیال۔' },
  ]),

  // ======================= CLASS 10 =======================
  '10:mathematics': buildPracticeQuestions('p-c10-math', [
    { label: 'Quadratic Equations', q: 'Solve: x² − 5x + 6 = 0.', ans: 'x = 2 or x = 3', sol: 'Step 1: Factorize: (x − 2)(x − 3) = 0.\nStep 2: Set each factor to 0: x − 2 = 0 or x − 3 = 0.\nCheck: 2²−10+6=0; 3²−15+6=0.\nFinal Result: x = 2 or x = 3', ur: 'x = 2 یا x = 3۔' },
    { label: 'Discriminant', q: 'Find the discriminant of 2x² − 4x + 3 = 0 and state the nature of roots.', ans: 'Discriminant = −8 (imaginary / complex roots)', sol: 'Step 1: b² − 4ac = (−4)² − 4(2)(3) = 16 − 24 = −8.\nStep 2: Since Δ < 0, the roots are complex/imaginary and unequal.\nFinal Result: −8 (imaginary roots)', ur: 'فرق کنندہ = −8 (غیر حقیقی جڑیں)۔' },
    { label: 'Trigonometry', q: 'Evaluate: sin²(30°) + cos²(30°) = ?', options: ['(a) 0', '(b) 1/2', '(c) 1', '(d) √3/2'], ans: '(c) 1', sol: 'Step 1: By identity sin²θ + cos²θ = 1.\nCheck: (1/2)² + (√3/2)² = 1/4 + 3/4 = 1.\nFinal Result: (c) 1', ur: 'sin²θ + cos²θ = 1۔' },
    { label: 'Statistics', q: 'Find the median of: 3, 7, 9, 12, 18.', ans: '9', sol: 'Step 1: Data is already sorted ascending (n = 5, odd).\nStep 2: Middle (3rd) value = 9.\nFinal Result: 9', ur: 'وسطانیہ (Median) = 9۔' },
    { label: 'Variations', q: 'If y varies directly with x and y = 12 when x = 3, find y when x = 7.', ans: 'y = 28', sol: 'Step 1: y = kx → 12 = 3k → k = 4.\nStep 2: When x = 7, y = 4 × 7 = 28.\nFinal Result: y = 28', ur: 'k = 4 ⇒ y = 4×7 = 28۔' },
  ]),

  '10:english': buildPracticeQuestions('p-c10-eng', [
    { label: 'Grammar – Conditionals', q: 'Identify the conditional type: "If I had studied harder, I would have passed."', ans: 'Third conditional (past unreal condition).', sol: 'Structure: If + past perfect, would have + past participle.', ur: 'یہ Third Conditional ہے۔' },
    { label: 'Pair of Words', q: 'Use "accept" and "except" correctly: "Everyone came ______ Ali to ______ the award."', ans: 'except, accept', sol: '"except" means excluding; "accept" means to receive willingly.', ur: 'except (سوائے)، accept (قبول کرنا)۔' },
    { label: 'Comprehension', passage: 'Critical thinking means examining evidence carefully before accepting a claim, rather than relying on rumours or emotion.', q: 'What does critical thinking prevent us from relying on?', ans: 'Rumours or emotion.', sol: 'Directly stated at the end of the sentence.', ur: 'تنقیدی سوچ افواہوں اور جذبات پر انحصار سے بچاتی ہے۔' },
    { label: 'Vocabulary', q: 'Give a synonym for "Persevere".', options: ['(a) Quit', '(b) Persist', '(c) Forget', '(d) Doubt'], ans: '(b) Persist', sol: 'Both mean continuing steadily despite difficulty.', ur: 'Persevere کا ہم معنی Persist ہے۔' },
  ]),

  '10:urdu': buildPracticeQuestions('p-c10-ur', [
    { label: 'قواعد', q: 'مرکب عطفی کی مثال دیں۔', ans: 'شام و سحر، دن اور رات، علم و ادب۔', sol: 'دو اسموں کو حرفِ عطف ("و" یا "اور") سے جوڑا جائے۔', ur: 'علم و ادب مرکب عطفی ہے۔' },
    { label: 'صنف ادب', q: 'نظم "نعت" اور "مرثیہ" میں فرق واضح کریں۔', ans: 'نعت میں نبی کریم ﷺ کی مدح کی جاتی ہے، جبکہ مرثیہ کسی کی وفات پر اظہارِ غم کی نظم ہوتی ہے۔', sol: 'اہم اصنافِ سخن۔', ur: 'نعت مدحِ رسول ﷺ، مرثیہ غم و شہادت کا اظہار۔' },
  ]),

  '10:physics': buildPracticeQuestions('p-c10-phy', [
    { label: 'Ohm’s Law', q: 'A 12 V battery is connected across a 4 Ω resistor. Find the current.', ans: '3 A', sol: 'Step 1: V = IR → I = V / R.\nStep 2: I = 12 / 4 = 3 A.\nFinal Result: 3 A', ur: 'I = 12 / 4 = 3 ایمپیئر۔' },
    { label: 'Waves', q: 'A wave has frequency 5 Hz and wavelength 2 m. Find its speed.', options: ['(a) 2.5 m/s', '(b) 7 m/s', '(c) 10 m/s', '(d) 20 m/s'], ans: '(c) 10 m/s', sol: 'Step 1: v = f λ.\nStep 2: v = 5 × 2 = 10 m/s.\nFinal Result: (c) 10 m/s', ur: 'v = fλ = 5 × 2 = 10 m/s۔' },
    { label: 'Optics', q: 'Which lens is used to correct myopia (short-sightedness)?', ans: 'Concave (diverging) lens', sol: 'Diverges rays slightly so image focuses back onto the retina.', ur: 'مقعر (Concave) عدسہ قریب نظری کے لیے استعمال ہوتا ہے۔' },
    { label: 'Electric Power', q: 'Calculate power dissipated when I = 2 A and V = 220 V.', ans: '440 W', sol: 'Step 1: P = V × I = 220 × 2 = 440 W.\nFinal Result: 440 W', ur: 'P = 220 × 2 = 440 واٹ۔' },
  ]),

  '10:chemistry': buildPracticeQuestions('p-c10-chem', [
    { label: 'Acids & Bases', q: 'What is the pH of pure neutral water at 25°C?', options: ['(a) 1', '(b) 5', '(c) 7', '(d) 14'], ans: '(c) 7', sol: 'pH < 7 acidic, pH = 7 neutral, pH > 7 basic.', ur: 'خالص پانی کی pH = 7 ہوتی ہے۔' },
    { label: 'Organic Chemistry', q: 'Write the general formula of alkanes.', ans: 'CₙH₂ₙ₊₂', sol: 'Example: methane (n=1) → CH₄; ethane (n=2) → C₂H₆.', ur: 'الکینز کا فارمولا CₙH₂ₙ₊₂ ہے۔' },
    { label: 'Equilibrium', q: 'What is a reversible reaction?', ans: 'A reaction in which products can recombine to form the original reactants.', sol: 'Represented with a double arrow (⇌).', ur: 'ایسا عمل جس میں حاصلات دوبارہ متعاملات میں تبدیل ہو سکیں۔' },
  ]),

  '10:biology': buildPracticeQuestions('p-c10-bio', [
    { label: 'Respiration', q: 'Name the site of gaseous exchange inside human lungs.', options: ['(a) Bronchi', '(b) Alveoli', '(c) Trachea', '(d) Larynx'], ans: '(b) Alveoli', sol: 'Thin-walled air sacs surrounded by capillaries.', ur: 'پھیپھڑوں میں گیسوں کا تبادلہ ایلویولائی میں ہوتا ہے۔' },
    { label: 'Homeostasis', q: 'Which organ regulates water and salt balance and filters blood to form urine?', ans: 'Kidney (functional unit: nephron).', sol: 'Each kidney contains about one million nephrons.', ur: 'گردے (اور ان کا نیفرون) خون صاف کرتے ہیں۔' },
    { label: 'Genetics', q: 'Define a dominant allele.', ans: 'An allele that expresses its trait even when only one copy is present.', sol: 'Usually denoted by a capital letter (e.g., T).', ur: 'غالب علیل ایک کاپی ہونے پر بھی اپنا اثر ظاہر کرتا ہے۔' },
  ]),

  '10:computer_science': buildPracticeQuestions('p-c10-cs', [
    { label: 'C Programming', q: 'Which header file is required to use printf() in C?', options: ['(a) math.h', '(b) stdio.h', '(c) conio.h', '(d) string.h'], ans: '(b) stdio.h', sol: 'Standard Input/Output header provides printf() and scanf().', ur: 'printf() کے لیے stdio.h شامل کی جاتی ہے۔' },
    { label: 'Loops', q: 'How many times does `for (int i = 0; i < 5; i++)` run?', ans: '5 times (for i = 0, 1, 2, 3, 4).', sol: 'Stops when i reaches 5.', ur: 'یہ لوپ 5 بار چلتا ہے۔' },
    { label: 'Functions', q: 'What is the main advantage of using functions in programming?', ans: 'Code reusability, easier debugging, and cleaner modular structure.', sol: 'Avoids repeating identical code blocks.', ur: 'فنکشنز سے کوڈ دوبارہ استعمال اور آسانی سے درست کیا جا سکتا ہے۔' },
  ]),

  '10:general_science': buildPracticeQuestions('p-c10-gsci', [
    { label: 'Energy', q: 'Name two non-renewable sources of energy.', ans: 'Coal and petroleum (also natural gas).', sol: 'Finite fossil fuels take millions of years to form.', ur: 'کوئلہ اور پیٹرولیم غیر قابلِ تجدید وسائل ہیں۔' },
    { label: 'Space', q: 'What is a light-year a unit of?', ans: 'Distance (the distance light travels in one year).', sol: 'Not a unit of time.', ur: 'نوری سال فاصلے کی اکائی ہے۔' },
  ]),

  '10:islamiat': buildPracticeQuestions('p-c10-isl', [
    { label: 'Jurisprudence', q: 'What are the two primary sources of Islamic law (Shariah)?', ans: 'The Holy Quran and the Sunnah (Hadith).', sol: 'Followed by Ijma and Qiyas.', ur: 'قرآن مجید اور سنتِ نبوی ﷺ۔' },
    { label: 'Character', q: 'State one benefit of forgiveness (Afw-o-Darguzar).', ans: 'It heals relationships, removes hatred, and earns spiritual reward.', sol: 'Promotes social harmony.', ur: 'معاف کرنے سے نفرت ختم اور معاشرتی امن قائم ہوتا ہے۔' },
  ]),

  '10:pakistan_studies': buildPracticeQuestions('p-c10-ps', [
    { label: 'Constitution', q: 'In which year was Pakistan’s current Constitution enacted?', options: ['(a) 1956', '(b) 1962', '(c) 1973', '(d) 1985'], ans: '(c) 1973', sol: 'Passed unanimously in 1973 and took effect on 14 August 1973.', ur: 'پاکستان کا موجودہ آئین 1973ء میں نافذ ہوا۔' },
    { label: 'Foreign Policy', q: 'What is the meaning of CPEC?', ans: 'China-Pakistan Economic Corridor', sol: 'Major infrastructure and trade connectivity project.', ur: 'پاک چین اقتصادی راہداری۔' },
  ]),

  '10:tarjuma_tul_quran': buildPracticeQuestions('p-c10-ttq', [
    { label: 'Themes', q: 'What should a student focus on when summarizing a Surah’s central theme?', ans: 'Main message regarding faith, worship, ethics, and community responsibility based strictly on verified textbook content.', sol: 'Avoid inventing verses or unverified commentary.', ur: 'مستند درسی کتاب کی روشنی میں عقیدہ، عبادت اور اخلاقی پیغام لکھیں۔' },
    { label: 'Revision Habit', q: 'Why is reviewing difficult Arabic root words useful?', ans: 'One root unlocks the meaning of many related Quranic words.', sol: 'Builds lasting comprehension.', ur: 'بنیادی مادہ سمجھنے سے متعدد الفاظ کے معنی واضح ہو جاتے ہیں۔' },
  ]),

  '10:ethics': buildPracticeQuestions('p-c10-eth', [
    { label: 'Civic Ethics', q: 'Explain the importance of rule of law in a country.', ans: 'When laws apply equally to everyone, justice and peace prevail.', sol: 'Prevents corruption and unfair advantage.', ur: 'قانون کی بالادستی سے انصاف اور امن قائم ہوتا ہے۔' },
    { label: 'Global Values', q: 'Why is environmental protection an ethical duty?', ans: 'Future generations also depend on clean air, water, and fertile soil.', sol: 'Stewardship protects shared resources.', ur: 'آنے والی نسلوں کے لیے ماحول کی حفاظت اخلاقی فرض ہے۔' },
  ]),

  // ======================= CLASS 11 =======================
  '11:english': buildPracticeQuestions('p-c11-eng', [
    { label: 'Grammar – Subject-Verb', q: 'Choose the correct form: "Neither Ali nor his friends ______ coming."', options: ['(a) is', '(b) are', '(c) was', '(d) has'], ans: '(b) are', sol: 'With "neither...nor", the verb agrees with the closer subject ("friends", plural).', ur: 'قریبی فاعل "friends" جمع ہے اس لیے "are" لگے گا۔' },
    { label: 'Figures of Speech', q: 'Identify the device: "The wind whispered through the trees."', ans: 'Personification', sol: 'Giving a human action ("whispered") to a non-human thing ("wind").', ur: 'غیر جاندار کو انسانی صفت دینا personification ہے۔' },
    { label: 'Vocabulary', q: 'Choose the best synonym for "Pragmatic":', options: ['(a) Practical', '(b) Dreamy', '(c) Reckless', '(d) Harsh'], ans: '(a) Practical', sol: 'Pragmatic means dealing with things sensibly and practically.', ur: 'Pragmatic کا مطلب عملی (Practical) ہے۔' },
  ]),

  '11:urdu': buildPracticeQuestions('p-c11-ur', [
    { label: 'قواعد', q: 'تلمیح کی تعریف مع مثال کریں۔', ans: 'ایسا لفظ یا اشارہ جو کسی مشہور تاریخی یا مذہبی واقعے کی طرف توجہ دلائے، جیسے: آتشِ نمرود، کوہِ طور۔', sol: 'کم الفاظ میں بڑا پس منظر بیان ہوتا ہے۔', ur: 'تاریخی یا مذہبی واقعے کی طرف اشارہ تلمیح کہلاتا ہے۔' },
    { label: 'اصناف نثر', q: 'آپ بیتی اور سوانح عمری میں کیا فرق ہے؟', ans: 'آپ بیتی مصنف خود اپنی زندگی پر لکھتا ہے، جبکہ سوانح عمری کوئی دوسرا شخص کسی کی زندگی پر لکھتا ہے۔', sol: 'بنیادی نثری فرق۔', ur: 'آپ بیتی خود لکھی جاتی ہے؛ سوانح عمری کوئی دوسرا لکھتا ہے۔' },
  ]),

  '11:mathematics': buildPracticeQuestions('p-c11-math', [
    { label: 'Complex Numbers', q: 'Evaluate: i⁶ (where i = √−1).', options: ['(a) 1', '(b) −1', '(c) i', '(d) −i'], ans: '(b) −1', sol: 'Step 1: i² = −1, i⁴ = 1.\nStep 2: i⁶ = i⁴ × i² = 1 × (−1) = −1.\nFinal Result: (b) −1', ur: 'i⁶ = i⁴·i² = −1۔' },
    { label: 'Sequences (AP)', q: 'Find the 10th term of the AP: 3, 7, 11, 15, ...', ans: '39', sol: 'Step 1: a₁ = 3, d = 7 − 3 = 4, n = 10.\nStep 2: aₙ = a₁ + (n−1)d = 3 + 9(4) = 3 + 36 = 39.\nFinal Result: 39', ur: 'a₁₀ = 3 + 9×4 = 39۔' },
    { label: 'Binomial Theorem', q: 'How many terms are in the expansion of (x + y)⁸?', ans: '9 terms', sol: 'Step 1: Expansion of (a + b)ⁿ has (n + 1) terms.\nStep 2: 8 + 1 = 9.\nFinal Result: 9 terms', ur: 'کل ارکان = n + 1 = 9۔' },
    { label: 'Permutations', q: 'Evaluate 5! (5 factorial).', ans: '120', sol: 'Step 1: 5! = 5 × 4 × 3 × 2 × 1 = 120.\nFinal Result: 120', ur: '5! = 120۔' },
  ]),

  '11:physics': buildPracticeQuestions('p-c11-phy', [
    { label: 'Vectors', q: 'Find the magnitude of vector A = 3i + 4j.', ans: '5 units', sol: 'Step 1: |A| = √(Ax² + Ay²).\nStep 2: |A| = √(3² + 4²) = √(9 + 16) = √25 = 5.\nFinal Result: 5 units', ur: '|A| = √(9+16) = 5۔' },
    { label: 'Projectile Motion', q: 'At which launch angle is the horizontal range of a projectile maximum (ignoring air resistance)?', options: ['(a) 30°', '(b) 45°', '(c) 60°', '(d) 90°'], ans: '(b) 45°', sol: 'Step 1: R = (vᵢ² sin 2θ) / g.\nStep 2: sin 2θ is max (= 1) when 2θ = 90° → θ = 45°.\nFinal Result: (b) 45°', ur: 'زیادہ سے زیادہ رینج 45° زاویے پر ہوتی ہے۔' },
    { label: 'Fluid Dynamics', q: 'State the equation of continuity.', ans: 'A₁ v₁ = A₂ v₂ (for an incompressible fluid in steady flow).', sol: 'Narrower pipe means faster flow speed.', ur: 'A₁v₁ = A₂v₂۔' },
  ]),

  '11:chemistry': buildPracticeQuestions('p-c11-chem', [
    { label: 'Stoichiometry', q: 'How many particles are in 1 mole of any substance (Avogadro’s number)?', ans: '6.022 × 10²³ particles', sol: 'Fundamental mole constant N_A.', ur: '6.022 × 10²³ ذرات۔' },
    { label: 'Gases', q: 'State Boyle’s Law.', ans: 'At constant temperature, the volume of a fixed mass of gas is inversely proportional to pressure (P₁V₁ = P₂V₂).', sol: 'Increasing pressure compresses gas volume.', ur: 'مستقل درجہ حرارت پر P₁V₁ = P₂V₂۔' },
    { label: 'Thermochemistry', q: 'Is combustion of fuel an exothermic or endothermic reaction?', ans: 'Exothermic (releases heat energy, ΔH < 0).', sol: 'Surroundings become warmer.', ur: 'ایندھن کا جلنا خارجِ حرارت (Exothermic) عمل ہے۔' },
  ]),

  '11:biology': buildPracticeQuestions('p-c11-bio', [
    { label: 'Enzymes', q: 'What is the main role of an enzyme?', ans: 'Acts as a biological catalyst that lowers activation energy and speeds up metabolic reactions.', sol: 'Most enzymes are proteins.', ur: 'انزائمز کیمیائی تعاملات کی رفتار تیز کرتے ہیں۔' },
    { label: 'Biological Molecules', q: 'Name the building blocks (monomers) of proteins.', options: ['(a) Monosaccharides', '(b) Amino acids', '(c) Fatty acids', '(d) Nucleotides'], ans: '(b) Amino acids', sol: 'Amino acids link via peptide bonds to form polypeptides.', ur: 'پروٹین امینو ایسڈز سے بنتی ہیں۔' },
    { label: 'Kingdom Fungi', q: 'What material makes up most fungal cell walls?', ans: 'Chitin', sol: 'Unlike plants which use cellulose.', ur: 'فنجائی کی سیل وال کائٹن (Chitin) کی بنی ہوتی ہے۔' },
  ]),

  '11:computer_science': buildPracticeQuestions('p-c11-cs', [
    { label: 'Architecture', q: 'Distinguish between RAM and ROM.', ans: 'RAM is volatile read/write working memory; ROM is non-volatile permanent memory storing boot firmware.', sol: 'CPU fetches running instructions from RAM.', ur: 'RAM عارضی، ROM مستقل میموری ہے۔' },
    { label: 'Operating System', q: 'Give two core functions of an Operating System.', ans: 'Memory management and process/CPU scheduling (also file & device management).', sol: 'Acts as an interface between user and hardware.', ur: 'میموری مینجمنٹ اور پراسیس شیڈولنگ۔' },
  ]),

  '11:islamiat': buildPracticeQuestions('p-c11-isl', [
    { label: 'Hadith Studies', q: 'Define Sanad and Matn in Hadith.', ans: 'Sanad is the chain of narrators; Matn is the actual text/statement of the Hadith.', sol: 'Both are rigorously verified in Hadith sciences.', ur: 'سند: راویوں کا سلسلہ؛ متن: حدیث کا اصل قول۔' },
    { label: 'Justice', q: 'Why does Islam emphasize equality before the law?', ans: 'No person is above justice regardless of wealth, tribe, or status.', sol: 'Protects societal stability.', ur: 'قانون کے سامنے سب برابر ہیں۔' },
  ]),

  '11:tarjuma_tul_quran': buildPracticeQuestions('p-c11-ttq', [
    { label: 'Academic Study', q: 'What are the key elements of analyzing a long Surah in Intermediate classes?', ans: 'Historical context (Makki/Madani), division into core thematic sections, accurate vocabulary, and practical lessons from verified texts.', sol: 'Systematically builds deep understanding.', ur: 'پس منظر، موضوعاتی تقسیم، مستند الفاظ معنی اور عملی پیغام۔' },
  ]),

  '11:ethics': buildPracticeQuestions('p-c11-eth', [
    { label: 'Professional Ethics', q: 'Explain conflict of interest in simple words.', ans: 'A situation where personal benefit could unfairly influence a professional decision.', sol: 'Disclosure and impartiality preserve trust.', ur: 'ذاتی مفاد اور پیشہ ورانہ فرض کا ٹکراؤ۔' },
  ]),

  // ======================= CLASS 12 =======================
  '12:english': buildPracticeQuestions('p-c12-eng', [
    { label: 'Grammar – Idioms', q: 'What does the idiom "once in a blue moon" mean?', options: ['(a) Every night', '(b) Very rarely', '(c) Always', '(d) Immediately'], ans: '(b) Very rarely', sol: 'Example: He visits his hometown once in a blue moon.', ur: 'اس کا مطلب کبھی کبھار / شاذ و نادر ہے۔' },
    { label: 'Essay Writing', q: 'Name the three essential parts of a structured academic essay.', ans: 'Introduction (with thesis statement), Body paragraphs (with evidence), and Conclusion.', sol: 'Clear structure improves coherence and exam marks.', ur: 'تعارف، مرکزی پیراگراف (نفس مضمون)، اور اختتام۔' },
    { label: 'Precis Writing', q: 'Roughly what fraction of the original passage length should a precis be?', ans: 'About one-third (1/3) of the original length.', sol: 'Retain key ideas in your own words without examples or repetition.', ur: 'تلخیص اصل عبارت کا تقریباً ایک تہائی ہونی چاہیے۔' },
  ]),

  '12:urdu': buildPracticeQuestions('p-c12-ur', [
    { label: 'اصناف ادب', q: 'افسانہ اور ناول میں بنیادی فرق کیا ہے؟', ans: 'افسانہ مختصر ہوتا ہے اور عموماً ایک نشست میں پڑھا جا سکتا ہے، جبکہ ناول طویل اور تفصیلی ہوتا ہے۔', sol: 'وحدتِ تاثر افسانے کی خاصیت ہے۔', ur: 'افسانہ مختصر کہانی، ناول طویل قصہ۔' },
    { label: 'قواعد', q: 'ردیف کسے کہتے ہیں؟', ans: 'شعر کے آخر میں قافیے کے بعد بار بار دہرانے جانے والے عین ایک جیسے الفاظ ردیف کہلاتے ہیں۔', sol: 'ردیف لازمی نہیں، قافیہ غزل میں لازمی ہے۔', ur: 'قافیے کے بعد آنے والے یکساں الفاظ ردیف کہلاتے ہیں۔' },
  ]),

  '12:mathematics': buildPracticeQuestions('p-c12-math', [
    { label: 'Derivatives', q: 'Find the derivative of f(x) = 3x² + 5x − 7 with respect to x.', ans: "f'(x) = 6x + 5", sol: 'Step 1: Power rule d/dx(xⁿ) = n·xⁿ⁻¹.\nStep 2: d/dx(3x²) = 6x, d/dx(5x) = 5, d/dx(−7) = 0.\nFinal Result: 6x + 5', ur: 'مشتق = 6x + 5۔' },
    { label: 'Integration', q: 'Evaluate the indefinite integral ∫ 2x dx.', ans: 'x² + C', sol: 'Step 1: Reverse power rule: 2 × (x²/2) + C = x² + C.\nCheck: d/dx(x² + C) = 2x.\nFinal Result: x² + C', ur: 'انٹیگرل = x² + C۔' },
    { label: 'Limits', q: 'Evaluate lim (x→2) of (x² − 4) / (x − 2).', options: ['(a) 0', '(b) 2', '(c) 4', '(d) Undefined'], ans: '(c) 4', sol: 'Step 1: Factor numerator: (x − 2)(x + 2) / (x − 2).\nStep 2: Cancel (x − 2) for x ≠ 2 → x + 2.\nStep 3: Substitute x = 2 → 2 + 2 = 4.\nFinal Result: (c) 4', ur: 'تحلیل کے بعد x+2 ⇒ 2+2 = 4۔' },
    { label: 'Analytical Geometry', q: 'Find the slope of the line passing through (1, 3) and (5, 11).', ans: '2', sol: 'Step 1: m = (y₂ − y₁) / (x₂ − x₁).\nStep 2: m = (11 − 3) / (5 − 1) = 8 / 4 = 2.\nFinal Result: 2', ur: 'ڈھلوان m = (11−3)/(5−1) = 2۔' },
  ]),

  '12:physics': buildPracticeQuestions('p-c12-phy', [
    { label: 'Electrostatics', q: 'State Coulomb’s Law formula.', ans: 'F = k (q₁ q₂) / r²', sol: 'Where k = 1/(4πε₀) ≈ 9 × 10⁹ N·m²/C².', ur: 'F = k q₁q₂ / r²۔' },
    { label: 'Capacitors', q: 'Find the charge stored on a 10 μF capacitor connected to 5 V.', ans: '50 μC (5 × 10⁻⁵ C)', sol: 'Step 1: Q = CV.\nStep 2: Q = 10 μF × 5 V = 50 μC.\nFinal Result: 50 μC', ur: 'Q = CV = 10 × 5 = 50 مائیکرو کولمب۔' },
    { label: 'Modern Physics', q: 'Write Einstein’s mass-energy equivalence equation.', options: ['(a) E = ½mv²', '(b) E = mc²', '(c) E = hf', '(d) E = mgh'], ans: '(b) E = mc²', sol: 'Where c ≈ 3 × 10⁸ m/s is the speed of light in vacuum.', ur: 'آئن سٹائن کی مساوات E = mc² ہے۔' },
  ]),

  '12:chemistry': buildPracticeQuestions('p-c12-chem', [
    { label: 'Organic Chemistry', q: 'What is the functional group of alcohols?', ans: 'Hydroxyl group (−OH)', sol: 'Example: ethanol (C₂H₅OH).', ur: 'الکوحل کا فنکشنل گروپ −OH ہے۔' },
    { label: 'Periodic Trends', q: 'How does electronegativity generally change across a period from left to right?', ans: 'It increases.', sol: 'Nuclear charge increases and atomic radius decreases.', ur: 'دور (period) میں بائیں سے دائیں الیکٹرو نیگیٹیویٹی بڑھتی ہے۔' },
    { label: 'Industrial Chemistry', q: 'Which process is used to synthesize ammonia industrially?', ans: 'Haber-Bosch process (N₂ + 3H₂ ⇌ 2NH₃)', sol: 'Uses iron catalyst under high pressure and moderate-high temperature.', ur: 'ہیبر پراسیس (Haber process)۔' },
  ]),

  '12:biology': buildPracticeQuestions('p-c12-bio', [
    { label: 'Coordination', q: 'What is the functional unit of the nervous system?', options: ['(a) Nephron', '(b) Neuron', '(c) Alveolus', '(d) Sarcomere'], ans: '(b) Neuron', sol: 'Neurons transmit electrical impulses across the body.', ur: 'اعصابی نظام کی اکائی نیورون ہے۔' },
    { label: 'DNA Replication', q: 'Name the four nitrogenous bases found in DNA.', ans: 'Adenine (A), Thymine (T), Cytosine (C), and Guanine (G).', sol: 'Base pairing: A pairs with T, C pairs with G.', ur: 'A, T, C, G (A=T، C≡G)۔' },
    { label: 'Ecology', q: 'What is a food web?', ans: 'An interconnected network of multiple food chains in an ecosystem.', sol: 'Shows realistic feeding relationships.', ur: 'متعدد غذائی سلسلوں کا باہمی جال فوڈ ویب کہلاتا ہے۔' },
  ]),

  '12:computer_science': buildPracticeQuestions('p-c12-cs', [
    { label: 'Databases (SQL)', q: 'Which SQL keyword retrieves rows from a table?', options: ['(a) INSERT', '(b) SELECT', '(c) DELETE', '(d) DROP'], ans: '(b) SELECT', sol: 'Example: SELECT * FROM students;', ur: 'ڈیٹا نکالنے کے لیے SELECT استعمال ہوتا ہے۔' },
    { label: 'Keys', q: 'Define a primary key in a relational database.', ans: 'A column (or set of columns) that uniquely identifies every row in a table and cannot be NULL.', sol: 'Prevents duplicate records.', ur: 'پرائمری کی ہر ریکارڈ کی منفرد شناخت کرتی ہے۔' },
  ]),

  '12:pakistan_studies': buildPracticeQuestions('p-c12-ps', [
    { label: 'Ideology', q: 'Explain the Two-Nation Theory in one concise statement.', ans: 'It held that Muslims and Hindus in British India were two distinct nations with different religious, cultural, and social identities.', sol: 'Formed the ideological foundation of the Pakistan Movement.', ur: 'دو قومی نظریہ قیامِ پاکستان کی فکری بنیاد تھا۔' },
    { label: 'Governance', q: 'Name the three main organs of the state in Pakistan.', ans: 'Legislature (Parliament), Executive (Government), and Judiciary (Courts).', sol: 'Separation of powers ensures checks and balances.', ur: 'مقننہ، انتظامیہ، اور عدلیہ۔' },
  ]),

  '12:tarjuma_tul_quran': buildPracticeQuestions('p-c12-ttq', [
    { label: 'Curriculum Scope', q: 'What is the academic focus of Grade 12 Tarjuma-tul-Quran?', ans: 'Applying verified translation, thematic connections across Surahs, and civic/moral ethics accurately from the approved textbook.', sol: 'Zero unverified quotations or fabrications.', ur: 'مستند ترجمہ، سورتوں کا موضوعاتی ربط، اور اخلاقی تعلیمات۔' },
  ]),

  '12:ethics': buildPracticeQuestions('p-c12-eth', [
    { label: 'Research & Academic Integrity', q: 'What is plagiarism?', ans: 'Presenting someone else’s words, ideas, or work as your own without proper credit.', sol: 'Always cite sources honestly.', ur: 'دوسروں کے کام یا الفاظ کو بغیر حوالہ اپنا ظاہر کرنا plagiarism ہے۔' },
  ]),
};
