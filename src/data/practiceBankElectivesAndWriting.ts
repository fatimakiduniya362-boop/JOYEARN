import { buildPracticeQuestions } from './practiceHelpers';
import type { PastPaperQuestion } from '../types/pastPapers';

/**
 * Elective Humanities, Commerce (I.Com), Arts, Languages, Statistics & General Math
 * Practice Q&A banks for Punjab SSC (Classes 9–10) and HSSC (Classes 11–12).
 * Clearly labelled as Practice Material — NOT official BISE past papers.
 * Every numerical follows Given / Required / Formula / Substitution / Calculation / Final Answer.
 * Zero fabricated citations, fake years, or unverified Quranic quotations.
 */
export const ELECTIVE_PRACTICE_BANKS: Record<string, PastPaperQuestion[]> = {
  // ======================= CLASS 9 ELECTIVES (ARTS / HUMANITIES) =======================
  '9:general_math': buildPracticeQuestions('p-c9-gmath', [
    {
      section: 'numerical',
      label: 'Percentage',
      q: 'A shirt originally costs Rs. 1,200 and is sold at a 15% discount. Find the discount amount and the sale price.',
      ans: 'Discount = Rs. 180; Sale Price = Rs. 1,020',
      sol: 'Given: Marked price (MP) = Rs. 1,200, discount rate = 15%.\nRequired: Discount amount and sale price (SP).\nFormula: Discount = (Discount% / 100) × MP; SP = MP − Discount.\nSubstitution: Discount = (15 / 100) × 1,200; SP = 1,200 − Discount.\nCalculation: Discount = 15 × 12 = Rs. 180. SP = 1,200 − 180 = Rs. 1,020.\nFinal Answer: Discount = Rs. 180; Sale Price = Rs. 1,020',
      ur: 'رعایت = (15/100)×1200 = 180 روپے؛ قیمتِ فروخت = 1200 − 180 = 1,020 روپے۔',
    },
    {
      section: 'numerical',
      label: 'Ratio & Proportion',
      q: 'Divide Rs. 4,500 between Ali and Sara in the ratio 2 : 3.',
      ans: 'Ali = Rs. 1,800; Sara = Rs. 2,700',
      sol: 'Given: Total amount = Rs. 4,500, ratio = 2 : 3.\nRequired: Share of Ali and share of Sara.\nFormula: Sum of ratios = 2 + 3 = 5. Share = (Individual ratio / Sum of ratios) × Total.\nSubstitution: Ali = (2/5) × 4,500; Sara = (3/5) × 4,500.\nCalculation: Ali = 2 × 900 = Rs. 1,800; Sara = 3 × 900 = Rs. 2,700. Check: 1,800 + 2,700 = 4,500.\nFinal Answer: Ali = Rs. 1,800; Sara = Rs. 2,700',
      ur: 'نسبت کا مجموعہ = 5؛ علی کا حصہ = (2/5)×4500 = 1,800 روپے؛ سارہ کا حصہ = (3/5)×4500 = 2,700 روپے۔',
    },
    {
      section: 'numerical',
      label: 'Zakat',
      q: 'Calculate annual Zakat at 2.5% on savings of Rs. 400,000 (assuming above Nisab for one lunar year).',
      ans: 'Rs. 10,000',
      sol: 'Given: Qualifying savings = Rs. 400,000, Zakat rate = 2.5% (1/40).\nRequired: Zakat payable.\nFormula: Zakat = (2.5 / 100) × Savings.\nSubstitution: Zakat = (2.5 / 100) × 400,000.\nCalculation: Zakat = 400,000 ÷ 40 = Rs. 10,000.\nFinal Answer: Rs. 10,000',
      ur: 'زکوٰۃ = (2.5/100)×400,000 = 10,000 روپے۔',
    },
    {
      label: 'Financial Arithmetic',
      q: 'What is the formula for simple profit (markup)?',
      options: ['(a) I = P × R × T / 100', '(b) I = P + R + T', '(c) I = P / (R × T)', '(d) I = (P × R) / T'],
      ans: '(a) I = P × R × T / 100',
      sol: 'Simple profit (markup) I = (P × R × T) / 100, where P is principal, R is annual rate (%), and T is time in years.',
      ur: 'سادہ منافع کا فارمولا: I = (P × R × T) / 100 ہے۔',
    },
  ]),

  '9:civics': buildPracticeQuestions('p-c9-civ', [
    {
      label: 'Introduction to Civics',
      q: 'Define Civics.',
      ans: 'Civics is the social science that studies citizenship, the rights and duties of citizens, and the organization and working of the state.',
      sol: 'The word "Civics" comes from the Latin "civis" (citizen) and "civitas" (city-state). It teaches responsible participation in family, community, and national life.',
      ur: 'شہریت (Civics) وہ معاشرتی علم ہے جو شہریوں کے حقوق و فرائض اور ریاست کے نظام کا مطالعہ کرتا ہے۔',
    },
    {
      label: 'State Elements',
      q: 'Name the four essential elements of a state.',
      options: ['(a) Population, Territory, Government, Sovereignty', '(b) Police, Courts, Schools, Banks', '(c) Army, Industry, Roads, Ports', '(d) Climate, Soil, Rivers, Forests'],
      ans: '(a) Population, Territory, Government, Sovereignty',
      sol: 'A sovereign state requires: (1) Population, (2) Defined Territory, (3) Government, and (4) Sovereignty (supreme independent authority).',
      ur: 'ریاست کے چار بنیادی عناصر: آبادی، علاقہ، حکومت اور اقتدارِ اعلیٰ (حاکمیت)۔',
    },
    {
      label: 'Rights & Duties',
      q: 'Distinguish between Fundamental Rights and Civic Duties.',
      ans: 'Rights are legal entitlements protected by the state (e.g., education, safety, expression); duties are obligations citizens owe to the state and society (e.g., obeying laws, paying taxes, respecting others).',
      sol: 'Rights and duties are two sides of the same coin: every citizen’s right depends on others fulfilling their duties.',
      ur: 'حقوق وہ سہولیات ہیں جو ریاست شہری کو دیتی ہے، اور فرائض وہ ذمہ داریاں ہیں جو شہری ریاست اور معاشرے کے لیے ادا کرتا ہے۔',
    },
  ]),

  '9:economics': buildPracticeQuestions('p-c9-econ', [
    {
      label: 'Basic Concepts',
      q: 'Define Economics in simple textbook terms (Lionel Robbins).',
      ans: 'Economics is the science that studies human behaviour as a relationship between unlimited wants (ends) and scarce means (resources) that have alternative uses.',
      sol: 'Because resources like land, money, and time are limited while human wants are unlimited, societies must make choices about how to allocate them efficiently.',
      ur: 'معاشیات وہ علم ہے جو لامحدود خواہشات اور محدود متبادل ذرائع کے درمیان انتخاب کا مطالعہ کرتا ہے۔',
    },
    {
      label: 'Factors of Production',
      q: 'Name the four classical factors of production and their rewards.',
      ans: 'Land (Rent), Labour (Wages), Capital (Interest), and Organization/Entrepreneurship (Profit).',
      sol: 'Production combines natural resources (Land), human effort (Labour), produced tools/machines/funds (Capital), and coordination/risk-taking (Entrepreneur).',
      ur: 'پیداوار کے چار عوامل: زمین (لگان)، محنت (اجرت)، سرمایہ (سود)، تنظیم (منافع)۔',
    },
    {
      label: 'Demand & Supply',
      q: 'State the Law of Demand (holding other factors constant).',
      ans: 'Other things remaining constant (ceteris paribus), when the price of a good rises, its quantity demanded falls, and when price falls, its quantity demanded rises.',
      sol: 'This inverse relationship between price and quantity demanded produces a downward-sloping demand curve.',
      ur: 'دیگر حالات بدستور رہنے پر کسی شے کی قیمت بڑھنے سے اس کی طلب کم ہوتی ہے اور قیمت گھٹنے سے طلب بڑھ جاتی ہے۔',
    },
  ]),

  '9:education': buildPracticeQuestions('p-c9-edu', [
    {
      label: 'Foundations of Education',
      q: 'Distinguish between formal, non-formal, and informal education.',
      ans: 'Formal: structured schools/colleges with fixed curriculum & exams. Non-formal: organized learning outside regular school hours (e.g., skill courses, distance learning). Informal: lifelong learning through family, society, and daily experience.',
      sol: 'All three forms complement each other in building an educated citizen.',
      ur: 'رسمی تعلیم سکول و کالج میں، غیر رسمی تعلیم مقررہ نظام کے باہر منظم کورسز میں، اور بے رسمی تعلیم خاندان اور معاشرے سے ساری زندگی حاصل ہوتی ہے۔',
    },
    {
      label: 'Human Development',
      q: 'What is the difference between growth and development?',
      ans: 'Growth refers to measurable physical/quantitative changes (height, weight); development covers broader qualitative progress including mental, emotional, and social maturity.',
      sol: 'Growth usually stops after physical maturity, while development continues throughout life.',
      ur: 'نمو (Growth) جسمانی و مقداری تبدیلی ہے جبکہ نشوونما (Development) ذہنی، جذباتی اور معاشرتی پختگی سمیت مجموعی تبدیلی ہے۔',
    },
  ]),

  '9:islamiat_elective': buildPracticeQuestions('p-c9-isle', [
    {
      label: 'Quranic Sciences',
      q: 'What is the difference between Makki and Madani Surahs in terms of revelation period?',
      ans: 'Makki Surahs were revealed before the Hijrah (migration) to Madinah; Madani Surahs were revealed after the Hijrah.',
      sol: 'Makki Surahs focus mainly on Tawheed, Risalat, and Akhirah; Madani Surahs emphasize community laws, worship regulations, and social ethics.',
      ur: 'مکی سورتیں ہجرت سے پہلے اور مدنی سورتیں ہجرت کے بعد نازل ہوئیں۔',
    },
    {
      label: 'Seerah & Society',
      q: 'What was the Charter of Madinah (Mithaq-e-Madinah)?',
      ans: 'It was the historic written constitutional agreement drafted by the Prophet (PBUH) in 1 AH uniting Muslims, Jews, and allied tribes of Madinah for mutual peace, justice, and common defence.',
      sol: 'It guaranteed religious freedom and shared civic duties for all signatory communities.',
      ur: 'میثاقِ مدینہ وہ تحریری معاہدہ تھا جس کے ذریعے مدینہ کے تمام قبائل کے درمیان امن، انصاف اور مشترکہ دفاع کی بنیاد رکھی گئی۔',
    },
  ]),

  '9:punjabi': buildPracticeQuestions('p-c9-pun', [
    {
      label: 'پنجابی ادب',
      q: 'پنجابی زبان دے دو مشہور صوفی شاعراں دے ناں لکھو۔',
      ans: 'بابا بلھے شاہ اتے وارث شاہ (ہور مثالاں: شاہ حسین، میاں محمد بخش، سلطان باہو)۔',
      sol: 'پنجابی صوفی شاعری امن، محبت اتے انسانیت دا پیغام دیندی اے۔',
      ur: 'بابا بلھے شاہ اور وارث شاہ پنجابی کے عظیم صوفی شاعر ہیں۔',
    },
    {
      label: 'قواعد',
      q: 'واحد دی جمع لکھو: "کُتا، گھوڑا، منڈا"۔',
      ans: 'کُتے، گھوڑے، منڈے',
      sol: 'پنجابی وچ اخیرلے "ا" نوں "ے" نال بدل کے جمع بنائی جاندی اے۔',
      ur: 'آخری الف کو "ے" سے بدلنے پر جمع بنتی ہے۔',
    },
  ]),

  '9:home_economics': buildPracticeQuestions('p-c9-he', [
    {
      label: 'Nutrition',
      q: 'List the six essential nutrients needed for a balanced diet.',
      ans: 'Carbohydrates, Proteins, Fats (Lipids), Vitamins, Minerals, and Water.',
      sol: 'A balanced diet supplies all six nutrients in proper amounts for energy, growth, repair, and disease resistance.',
      ur: 'متوازن غذا کے چھ اجزا: کاربوہائیڈریٹس، پروٹینز، چکنائی، وٹامنز، معدنیات اور پانی۔',
    },
    {
      label: 'Clothing & Textiles',
      q: 'Name two natural plant fibres and two natural animal fibres.',
      ans: 'Plant fibres: Cotton and Linen. Animal fibres: Wool and Silk.',
      sol: 'Natural fibres are breathable and comfortable compared to many synthetic fibres like polyester.',
      ur: 'نباتاتی ریشے: روئی (کاٹن) اور سن (لینن)۔ حیوانی ریشے: اون اور ریشم۔',
    },
  ]),

  // ======================= CLASS 10 ELECTIVES (ARTS / HUMANITIES) =======================
  '10:general_math': buildPracticeQuestions('p-c10-gmath', [
    {
      section: 'numerical',
      label: 'Quadratic Equations',
      q: 'Solve by factorization: x² + 5x + 6 = 0.',
      ans: 'x = −2 or x = −3',
      sol: 'Given: x² + 5x + 6 = 0.\nRequired: Values of x.\nFormula: Factor into (x + p)(x + q) = 0 where p + q = 5 and p·q = 6.\nSubstitution: p = 2, q = 3 ⇒ (x + 2)(x + 3) = 0.\nCalculation: x + 2 = 0 ⇒ x = −2; x + 3 = 0 ⇒ x = −3. Check: (−2)² + 5(−2) + 6 = 0.\nFinal Answer: x = −2 or x = −3',
      ur: 'تحلیل: (x+2)(x+3)=0 ⇒ x = −2 یا x = −3۔',
    },
    {
      section: 'numerical',
      label: 'Area & Mensuration',
      q: 'Find the area of a rectangular garden of length 15 m and width 8 m.',
      ans: '120 m²',
      sol: 'Given: Length l = 15 m, width w = 8 m.\nRequired: Area (A) of the rectangle.\nFormula: A = l × w.\nSubstitution: A = 15 m × 8 m.\nCalculation: A = 120 m².\nFinal Answer: 120 m²',
      ur: 'رقبہ = لمبائی × چوڑائی = 15×8 = 120 مربع میٹر۔',
    },
    {
      section: 'numerical',
      label: 'Arithmetic Mean',
      q: 'Find the arithmetic mean of 12, 18, 24, 30, and 36.',
      ans: '24',
      sol: 'Given: Values = 12, 18, 24, 30, 36; count n = 5.\nRequired: Arithmetic mean (x̄).\nFormula: x̄ = (Σx) / n.\nSubstitution: x̄ = (12 + 18 + 24 + 30 + 36) / 5.\nCalculation: Σx = 120; x̄ = 120 ÷ 5 = 24.\nFinal Answer: 24',
      ur: 'اوسط = (12+18+24+30+36)/5 = 120/5 = 24۔',
    },
  ]),

  '10:civics': buildPracticeQuestions('p-c10-civ', [
    {
      label: 'Constitution of Pakistan',
      q: 'State two key features of the 1973 Constitution of Pakistan.',
      ans: 'Parliamentary form of government (Prime Minister as head of government) and federal structure with a bicameral legislature (National Assembly and Senate).',
      sol: 'Other features include written supreme constitution, guaranteed Fundamental Rights, and independent judiciary.',
      ur: '1973ء کے آئین کی خصوصیات: پارلیمانی نظام، وفاقی ڈھانچہ، دو ایوانی مقننہ، اور بنیادی حقوق کا تحفظ۔',
    },
    {
      label: 'Local Government',
      q: 'Why is local government important in a democracy?',
      ans: 'It brings decision-making closer to citizens, solves local issues (clean water, streets, sanitation), and trains local leadership.',
      sol: 'Local councils strengthen grassroots democratic participation.',
      ur: 'بلدیاتی نظام مقامی مسائل (پانی، صفائی، سڑکیں) کو عوامی شرکت سے تیزی سے حل کرتا ہے۔',
    },
  ]),

  '10:economics': buildPracticeQuestions('p-c10-econ', [
    {
      label: 'National Income',
      q: 'Define Gross Domestic Product (GDP).',
      ans: 'GDP is the total market value of all final goods and services produced within the geographical boundaries of a country during one year.',
      sol: 'Only final goods are counted to avoid double-counting intermediate inputs.',
      ur: 'مجموعی ملکی پیداوار (GDP) ایک سال میں ملک کی جغرافیائی حدود کے اندر تیار ہونے والی تمام حتمی اشیاء و خدمات کی بازاری قدر ہے۔',
    },
    {
      label: 'Money & Banking',
      q: 'Name the central bank of Pakistan and state one core function.',
      ans: 'State Bank of Pakistan (SBP); core functions include issuing currency notes and regulating monetary policy & commercial banks.',
      sol: 'Established on 1 July 1948 to manage Pakistan’s banking and monetary stability.',
      ur: 'پاکستان کا مرکزی بینک اسٹیٹ بینک آف پاکستان ہے جو کرنسی جاری کرنے اور مالیاتی پالیسی کنٹرول کرنے کا ذمہ دار ہے۔',
    },
  ]),

  '10:education': buildPracticeQuestions('p-c10-edu', [
    {
      label: 'Curriculum & Teaching',
      q: 'What is the difference between syllabus and curriculum?',
      ans: 'Syllabus is the list of topics/chapters for a single subject; curriculum is the entire planned learning experience including subjects, teaching methods, co-curricular activities, and assessment.',
      sol: 'Curriculum is broader and encompasses the syllabus.',
      ur: 'سلیبس کسی مضمون کے ابواب کی فہرست ہے جبکہ نصاب (Curriculum) تمام تعلیمی و ہم نصابی سرگرمیوں کا جامع منصوبہ ہے۔',
    },
    {
      label: 'Guidance & Counselling',
      q: 'Why do secondary students need career guidance?',
      ans: 'It helps students match their interests, abilities, and resources to suitable subject groups (Science, ICS, Humanities, Commerce) and future careers.',
      sol: 'Informed guidance reduces academic mismatch and stress.',
      ur: 'رہنمائی طلبہ کو اپنی صلاحیتوں اور دلچسپی کے مطابق درست مضامین اور پیشے کا انتخاب کرنے میں مدد دیتی ہے۔',
    },
  ]),

  '10:islamiat_elective': buildPracticeQuestions('p-c10-isle', [
    {
      label: 'Hadith Studies',
      q: 'Name the six major authentic collections of Hadith (Sihah Sittah).',
      ans: 'Sahih al-Bukhari, Sahih Muslim, Sunan Abi Dawud, Jami at-Tirmidhi, Sunan an-Nasai, and Sunan Ibn Majah.',
      sol: 'These six classical compilations are foundational sources of Sunni Hadith scholarship.',
      ur: 'صحاح ستہ: صحیح بخاری، صحیح مسلم، سنن ابی داؤد، جامع ترمذی، سنن نسائی اور سنن ابن ماجہ۔',
    },
    {
      label: 'Islamic Economy',
      q: 'What is the difference between Zakat and Sadaqah?',
      ans: 'Zakat is obligatory (Fard) once a year at 2.5% on qualifying wealth above Nisab; Sadaqah is voluntary charity of any amount given at any time.',
      sol: 'Both promote social welfare and relieve poverty.',
      ur: 'زکوٰۃ صاحبِ نصاب پر سالانہ 2.5 فیصد فرض ہے، جبکہ صدقہ نفلی اور کسی بھی وقت دیا جانے والا عطیہ ہے۔',
    },
  ]),

  '10:punjabi': buildPracticeQuestions('p-c10-pun', [
    {
      label: 'پنجابی نثر و نظم',
      q: 'ہیر رانجھا دا مشہور قصہ کس شاعر نے لکھیا؟',
      options: ['(a) وارث شاہ', '(b) ہاشم شاہ', '(c) قادر یار', '(d) مولوی غلام رسول'],
      ans: '(a) وارث شاہ',
      sol: 'سید وارث شاہ دی "ہیر" پنجابی کلاسیکی ادب دا شاہکار منیا جاندا اے۔',
      ur: 'مشہور پنجابی قصہ ہیر رانجھا وارث شاہ نے لکھا۔',
    },
    {
      label: 'قواعد',
      q: 'مذکر دی مؤنث لکھو: "باپ، بھرا، راجا"۔',
      ans: 'ماں، بھین، رانی',
      sol: 'عام پنجابی تذکیر و تانیث۔',
      ur: 'باپ→ماں، بھرا→بھین، راجا→رانی۔',
    },
  ]),

  '10:home_economics': buildPracticeQuestions('p-c10-he', [
    {
      label: 'Home Management',
      q: 'State two steps in making a monthly family budget.',
      ans: '1. Estimate total monthly income. 2. List fixed needs (rent, food, bills, school fees) before variable wants and reserve savings for emergencies.',
      sol: 'Budgeting prevents overspending and supports financial stability.',
      ur: '1۔ ماہانہ آمدن کا اندازہ لگائیں۔ 2۔ ضروری اخراجات اور ہنگامی بچت پہلے مختص کریں۔',
    },
    {
      label: 'Child Development',
      q: 'Why is early vaccination (immunization) important for infants?',
      ans: 'Vaccines train the infant’s immune system to protect against serious preventable diseases such as polio, measles, and tuberculosis.',
      sol: 'Follow the approved national immunization schedule.',
      ur: 'حفاظتی ٹیکے بچوں کو پولیو، خسرہ اور تپ دق جیسی خطرناک بیماریوں سے بچاتے ہیں۔',
    },
  ]),

  // ======================= CLASS 11 ELECTIVES (I.COM / HUMANITIES / ICS) =======================
  '11:accounting': buildPracticeQuestions('p-c11-acc', [
    {
      section: 'numerical',
      label: 'Accounting Equation',
      q: 'If a business has Assets of Rs. 250,000 and Liabilities of Rs. 90,000, calculate Owner’s Equity (Capital).',
      ans: 'Rs. 160,000',
      sol: 'Given: Total Assets = Rs. 250,000, Total Liabilities = Rs. 90,000.\nRequired: Owner’s Equity (Capital).\nFormula: Assets = Liabilities + Owner’s Equity ⇒ Owner’s Equity = Assets − Liabilities.\nSubstitution: Owner’s Equity = 250,000 − 90,000.\nCalculation: Owner’s Equity = Rs. 160,000.\nFinal Answer: Rs. 160,000',
      ur: 'اکاؤنٹنگ مساوات: سرمایہ = اثاثے − واجبات = 250,000 − 90,000 = 160,000 روپے۔',
    },
    {
      label: 'Double-Entry System',
      q: 'Record the journal entry: "Started business with cash Rs. 500,000."',
      ans: 'Cash A/c  Dr. 500,000  /  To Capital A/c  Cr. 500,000',
      sol: 'Rule: Cash (asset) increases → Debit. Capital (owner’s equity) increases → Credit.\nNarration: (Being business started with cash.)',
      ur: 'کیش اکاؤنٹ ڈیبٹ 500,000 اور کیپٹل اکاؤنٹ کریڈٹ 500,000۔',
    },
    {
      label: 'Trial Balance',
      q: 'Which balance does a Sales Account normally carry?',
      options: ['(a) Debit balance', '(b) Credit balance', '(c) Zero balance', '(d) Asset balance'],
      ans: '(b) Credit balance',
      sol: 'Sales represent revenue/income. Under double-entry rules, revenue increases on the credit side.',
      ur: 'فروخت (Sales) آمدنی ہے، اس لیے اس کا بیلنس کریڈٹ ہوتا ہے۔',
    },
  ]),

  '11:economics': buildPracticeQuestions('p-c11-econ', [
    {
      section: 'numerical',
      label: 'Price Elasticity of Demand',
      q: 'When price rises by 10%, quantity demanded falls by 20%. Calculate price elasticity of demand (PED).',
      ans: 'Ed = −2 (magnitude 2, elastic demand)',
      sol: 'Given: %ΔQ = −20%, %ΔP = +10%.\nRequired: Price elasticity of demand (Ed).\nFormula: Ed = (% change in Quantity Demanded) / (% change in Price).\nSubstitution: Ed = (−20%) / (+10%).\nCalculation: Ed = −2. Since |Ed| = 2 > 1, demand is elastic.\nFinal Answer: Ed = −2 (elastic demand)',
      ur: 'طلب کی لچک = %ΔQ / %ΔP = −20% / 10% = −2 (لچکدار طلب)۔',
    },
    {
      label: 'Utility',
      q: 'Define Marginal Utility (MU).',
      ans: 'Marginal Utility is the additional satisfaction gained by consuming one extra unit of a good or service (MU = ΔTU / ΔQ).',
      sol: 'Law of Diminishing Marginal Utility states that as more units are consumed consecutively, MU tends to decline.',
      ur: 'مختتم افادہ (MU) کسی شے کی ایک اضافی اکائی کے استعمال سے حاصل ہونے والا اضافی اطمینان ہے۔',
    },
  ]),

  '11:business_math': buildPracticeQuestions('p-c11-bmath', [
    {
      section: 'numerical',
      label: 'Simple Interest',
      q: 'Find simple interest on Rs. 50,000 at 8% per annum for 3 years.',
      ans: 'Rs. 12,000',
      sol: 'Given: Principal P = Rs. 50,000, rate R = 8% p.a., time T = 3 years.\nRequired: Simple Interest (I).\nFormula: I = (P × R × T) / 100.\nSubstitution: I = (50,000 × 8 × 3) / 100.\nCalculation: I = 500 × 24 = Rs. 12,000.\nFinal Answer: Rs. 12,000',
      ur: 'سادہ سود = (50,000 × 8 × 3) / 100 = 12,000 روپے۔',
    },
    {
      section: 'numerical',
      label: 'Binary Arithmetic',
      q: 'Convert decimal 25 to binary.',
      ans: '(11001)₂',
      sol: 'Given: Decimal number = 25.\nRequired: Binary representation.\nFormula: Repeatedly divide by 2 and read remainders from bottom to top.\nSubstitution: 25÷2 = 12 r1; 12÷2 = 6 r0; 6÷2 = 3 r0; 3÷2 = 1 r1; 1÷2 = 0 r1.\nCalculation: Bottom-to-top remainders = 11001. Check: 16 + 8 + 0 + 0 + 1 = 25.\nFinal Answer: (11001)₂',
      ur: '25 کا دوئی (Binary) نظام میں جواب (11001)₂ ہے۔',
    },
  ]),

  '11:principles_of_commerce': buildPracticeQuestions('p-c11-poc', [
    {
      label: 'Forms of Business',
      q: 'Name three common forms of business organization.',
      ans: 'Sole Proprietorship, Partnership, and Joint Stock Company.',
      sol: 'Sole proprietorship is owned by one person; partnership by 2–20 partners (general); a joint stock company is a separate legal entity owned by shareholders.',
      ur: 'کاروبار کی اقسام: واحد ملکیتی کاروبار، شراکت داری، اور جوائنٹ اسٹاک کمپنی۔',
    },
    {
      label: 'Trade',
      q: 'Distinguish between Home Trade and Foreign Trade.',
      ans: 'Home (internal) trade occurs within the borders of one country; Foreign (international) trade crosses national borders (imports and exports).',
      sol: 'Aids to trade include banking, insurance, transport, warehousing, and advertising.',
      ur: 'ملکی تجارت ایک ملک کی حدود میں ہوتی ہے جبکہ غیر ملکی تجارت درآمدات و برآمدات کے ذریعے ملکوں کے درمیان ہوتی ہے۔',
    },
  ]),

  '11:civics': buildPracticeQuestions('p-c11-civ', [
    {
      label: 'Political Concepts',
      q: 'Define Sovereignty.',
      ans: 'Sovereignty is the supreme, independent, and absolute authority of a state over its territory and people, free from external control.',
      sol: 'It has two aspects: internal sovereignty (authority over citizens) and external sovereignty (independence from other states).',
      ur: 'اقتدارِ اعلیٰ (حاکمیت) ریاست کا وہ برتر اور آزاد اختیار ہے جس کے تحت وہ اندرونی و بیرونی دباؤ کے بغیر فیصلے کرتی ہے۔',
    },
  ]),

  '11:education': buildPracticeQuestions('p-c11-edu', [
    {
      label: 'Educational Psychology',
      q: 'State two principles of effective learning.',
      ans: '1. Readiness & motivation (students learn best when engaged and ready). 2. Active practice and timely feedback strengthen memory and understanding.',
      sol: 'Connecting new concepts to prior knowledge also improves retention.',
      ur: '1۔ آمادگی اور شوق سے سیکھنا مؤثر ہوتا ہے۔ 2۔ عملی مشق اور بروقت رہنمائی یادداشت مضبوط کرتی ہے۔',
    },
  ]),

  '11:sociology': buildPracticeQuestions('p-c11-soc', [
    {
      label: 'Basic Concepts',
      q: 'Define Socialization.',
      ans: 'Socialization is the lifelong process through which an individual learns the norms, values, language, and acceptable behaviours of society.',
      sol: 'Primary agents include family, school, peer group, and media.',
      ur: 'معاشرتی تربیت (Socialization) وہ عمل ہے جس کے ذریعے انسان معاشرے کی اقدار، روایات اور رویے سیکھتا ہے۔',
    },
  ]),

  '11:punjabi': buildPracticeQuestions('p-c11-pun', [
    {
      label: 'کلاسیکی شاعری',
      q: 'پنجابی کافی دے سب توں مشہور شاعر کیہڑے نیں؟',
      options: ['(a) شاہ حسین', '(b) مرزا غالب', '(c) میر تقی میر', '(d) اکبر الہ آبادی'],
      ans: '(a) شاہ حسین',
      sol: 'شاہ حسین لاہوری (مادھو لال حسین) پنجابی کافی دے وڈے شاعر منے جاندے نیں۔',
      ur: 'شاہ حسین پنجابی کافی کے معروف شاعر ہیں۔',
    },
  ]),

  '11:statistics': buildPracticeQuestions('p-c11-stat', [
    {
      section: 'numerical',
      label: 'Central Tendency',
      q: 'Find the mean, median, and mode of: 4, 6, 6, 8, 11.',
      ans: 'Mean = 7; Median = 6; Mode = 6',
      sol: 'Given: Sorted data = 4, 6, 6, 8, 11 (n = 5).\nRequired: Mean, median, and mode.\nFormula: Mean = Σx / n; Median = middle value ((n+1)/2-th); Mode = most frequent value.\nSubstitution: Mean = (4+6+6+8+11) / 5; Median = 3rd value; Mode = value appearing twice.\nCalculation: Σx = 35 ⇒ Mean = 35 ÷ 5 = 7. 3rd value = 6. Most frequent = 6.\nFinal Answer: Mean = 7; Median = 6; Mode = 6',
      ur: 'اوسط = 35/5 = 7؛ وسطانیہ = 6؛ عادہ (Mode) = 6۔',
    },
  ]),

  // ======================= CLASS 12 ELECTIVES (I.COM / HUMANITIES / ICS) =======================
  '12:accounting': buildPracticeQuestions('p-c12-acc', [
    {
      section: 'numerical',
      label: 'Depreciation (Straight-Line)',
      q: 'A machine costs Rs. 100,000, has a salvage value of Rs. 10,000, and useful life of 5 years. Find annual straight-line depreciation.',
      ans: 'Rs. 18,000 per year',
      sol: 'Given: Cost = Rs. 100,000, Salvage value = Rs. 10,000, Useful life = 5 years.\nRequired: Annual depreciation expense.\nFormula: Annual Depreciation = (Cost − Salvage Value) / Useful Life.\nSubstitution: Depreciation = (100,000 − 10,000) / 5.\nCalculation: 90,000 ÷ 5 = Rs. 18,000 per year.\nFinal Answer: Rs. 18,000 per year',
      ur: 'سالانہ فرسودگی = (100,000 − 10,000) / 5 = 18,000 روپے فی سال۔',
    },
    {
      label: 'Single Entry / Non-Trading',
      q: 'In non-profit organizations, what is the excess of income over expenditure called?',
      options: ['(a) Surplus', '(b) Deficit', '(c) Gross Profit', '(d) Drawing'],
      ans: '(a) Surplus',
      sol: 'Non-profit organizations (clubs, charities, hospitals) report Surplus when Income > Expenditure, and Deficit when Expenditure > Income.',
      ur: 'غیر منافع بخش اداروں میں آمدن اخراجات سے زیادہ ہو تو اسے سرپلس (Surplus) کہتے ہیں۔',
    },
  ]),

  '12:economics': buildPracticeQuestions('p-c12-econ', [
    {
      label: 'Macroeconomics',
      q: 'Define Inflation.',
      ans: 'Inflation is a persistent and general rise in the average price level of goods and services over time, reducing the purchasing power of money.',
      sol: 'Measured commonly through the Consumer Price Index (CPI).',
      ur: 'افراطِ زر (Inflation) اشیاء و خدمات کی عمومی قیمتوں میں مسلسل اضافے کا نام ہے جس سے زر کی قوتِ خرید کم ہو جاتی ہے۔',
    },
    {
      label: 'Fiscal Policy',
      q: 'Name the two main tools of Fiscal Policy.',
      ans: 'Government Taxation and Government Public Expenditure.',
      sol: 'Governments adjust taxes and spending to manage economic growth, employment, and inflation.',
      ur: 'مالیاتی پالیسی کے دو بڑے ذرائع: ٹیکس نظام اور سرکاری اخراجات۔',
    },
  ]),

  '12:commercial_geography': buildPracticeQuestions('p-c12-cgeo', [
    {
      label: 'Pakistan Agriculture',
      q: 'Name the two major river systems / canal irrigation regions supporting Pakistan’s agriculture.',
      ans: 'The Indus River Basin (Indus, Jhelum, Chenab, Ravi, and Sutlej) powering one of the world’s largest contiguous canal irrigation systems.',
      sol: 'Key crops include wheat (Rabi), rice, cotton, and sugarcane (Kharif).',
      ur: 'دریائے سندھ اور اس کے معاون دریا (جہلم، چناب، راوی، ستلج) پاکستان کے نہری نظام کی بنیاد ہیں۔',
    },
  ]),

  '12:banking': buildPracticeQuestions('p-c12-bank', [
    {
      label: 'Cheques & Credit',
      q: 'Name the three parties to a standard cheque.',
      ans: 'Drawer (writes/signs the cheque), Drawee (the bank paying the cheque), and Payee (person/entity receiving payment).',
      sol: 'A crossed cheque adds extra safety by requiring deposit into a bank account rather than cash over the counter.',
      ur: 'چیک کے تین فریق: ڈراؤر (چیک لکھنے والا)، ڈراوی (بینک)، اور پی ای (وصول کنندہ)۔',
    },
  ]),

  '12:civics': buildPracticeQuestions('p-c12-civ', [
    {
      label: 'International Relations',
      q: 'In which year was the United Nations (UN) founded, and where is its headquarters?',
      ans: '1945 (24 October 1945); headquarters in New York City, USA.',
      sol: 'Established after World War II to maintain international peace, security, and cooperation.',
      ur: 'اقوامِ متحدہ 24 اکتوبر 1945ء کو قائم ہوئی اور اس کا صدر دفتر نیویارک میں ہے۔',
    },
  ]),

  '12:education': buildPracticeQuestions('p-c12-edu', [
    {
      label: 'Pakistan Education History',
      q: 'State two objectives of Pakistan’s national education policy framework.',
      ans: '1. Expanding universal access to quality primary and secondary education. 2. Aligning vocational, technical, and scientific skills with national development.',
      sol: 'Also emphasizes character building, literacy, and equal opportunities.',
      ur: '1۔ معیاری بنیادی تعلیم تک سب کی رسائی۔ 2۔ سائنسی و فنی مہارتوں کا فروغ۔',
    },
  ]),

  '12:sociology': buildPracticeQuestions('p-c12-soc', [
    {
      label: 'Culture & Society',
      q: 'Differentiate between Material Culture and Non-Material Culture.',
      ans: 'Material culture consists of tangible physical objects (buildings, tools, clothes); non-material culture consists of intangible ideas (language, beliefs, laws, customs).',
      sol: 'Both shape how a community lives and interacts.',
      ur: 'مادی ثقافت میں ٹھوس اشیا (عمارات، اوزار، لباس) اور غیر مادی ثقافت میں زبان، عقائد اور روایات شامل ہیں۔',
    },
  ]),

  '12:punjabi': buildPracticeQuestions('p-c12-pun', [
    {
      label: 'اصناف ادب',
      q: 'پنجابی لوک گیت "ماہیا" دی بنیادی ساخت کیہ اے؟',
      ans: 'ماہیا تن مصرعیاں دی چھوٹی نظم ہوندی اے جس وچ پہلا مصرعہ چھوتا (اک اکثر قدرتی منظر) ہوندا اے اتے دوجے تیجے مصرعے وچ جذباتی یا اخلاقی گل کیتی جاندی اے۔',
      sol: 'ماہیا پنجابی لوک ادب دی ہک مشہور صنف اے۔',
      ur: 'ماہیا تین مصرعوں پر مشتمل پنجابی لوک شاعری کی مقبول صنف ہے۔',
    },
  ]),

  '12:statistics': buildPracticeQuestions('p-c12-stat', [
    {
      section: 'numerical',
      label: 'Probability',
      q: 'A fair six-sided die is rolled once. Find the probability of getting an even number.',
      ans: '1/2 (or 0.5 / 50%)',
      sol: 'Given: Sample space S = {1, 2, 3, 4, 5, 6}, n(S) = 6. Even outcomes E = {2, 4, 6}, n(E) = 3.\nRequired: Probability P(E).\nFormula: P(E) = n(E) / n(S).\nSubstitution: P(E) = 3 / 6.\nCalculation: P(E) = 1/2 = 0.5 (50%).\nFinal Answer: 1/2 (0.5 or 50%)',
      ur: 'جفت اعداد {2,4,6} = 3، کل ممکنہ نتائج = 6 ⇒ احتمال = 3/6 = 1/2 (50%)۔',
    },
  ]),
};

/**
 * Supplementary verified items appended (NEVER replacing existing Q&As) to existing
 * English, Urdu, General Science, Biology, and Physics banks to cover:
 *  - Complete labelled science diagrams (inline SVG)
 *  - English essays, formal letters, applications, moral stories & grammar rules
 *  - Urdu essays (مضامین), applications (درخواستیں), letters (خطوط) & grammar
 */
export const SUPPLEMENTARY_WRITING_AND_DIAGRAMS: Record<string, PastPaperQuestion[]> = {
  '4:general_science': buildPracticeQuestions('sup-c4-sci', [
    {
      label: 'Diagram – Water Cycle',
      topic: 'Water Cycle Diagram',
      diagramId: 'water_cycle',
      diagramNote: 'Label the 4 main stages: Evaporation, Condensation, Precipitation, Collection.',
      q: 'Draw/identify the four labelled stages of the Water Cycle and briefly explain each.',
      ans: '1. Evaporation, 2. Condensation, 3. Precipitation, 4. Collection.',
      sol: '1. Evaporation: The Sun heats water in rivers, lakes, and seas, turning it into water vapour that rises.\n2. Condensation: Rising vapour cools high in the sky and forms tiny droplets that gather as clouds.\n3. Precipitation: Heavy droplets fall back to Earth as rain, snow, or hail.\n4. Collection: Water gathers in rivers, lakes, oceans, and underground aquifers, and the cycle repeats.',
      ur: 'آبی چکر کے چار مراحل: 1۔ تبخیر (Evaporation)، 2۔ تکثیف/بادل بننا (Condensation)، 3۔ بارش/برف باری (Precipitation)، 4۔ پانی کا جمع ہونا (Collection)۔',
    },
  ]),

  '5:general_science': buildPracticeQuestions('sup-c5-sci', [
    {
      label: 'Diagram – Parts of a Flower',
      topic: 'Structure of a Flower',
      diagramId: 'flower_parts',
      diagramNote: 'Main labelled parts: Petal, Sepal, Anther, Filament, Stigma, Style, Ovary.',
      q: 'Identify and state the function of the labelled parts of a typical flowering plant flower.',
      ans: 'Sepal protects bud; Petal attracts insects; Stamen (Anther + Filament) produces pollen; Carpel (Stigma + Style + Ovary) receives pollen and forms seeds/fruit.',
      sol: '• Sepal: Green leaf-like outer part protecting the unopened flower bud.\n• Petal: Brightly coloured part attracting pollinators.\n• Anther & Filament (Stamen – male part): Anther produces pollen grains; filament holds it up.\n• Stigma, Style & Ovary (Carpel – female part): Sticky stigma catches pollen; style connects it to the ovary, which holds ovules that become seeds.',
      ur: 'پھول کے حصے: سیپل (کلی کی حفاظت)، پنکھڑی (حشرات کو متوجہ کرنا)، نر حصہ (اینتھر و فلامنٹ)، مادہ حصہ (اسٹگما، اسٹائل، اووری)۔',
    },
    {
      label: 'Diagram – Simple Electric Circuit',
      topic: 'Simple Electric Circuit',
      diagramId: 'simple_circuit',
      diagramNote: 'Components: Battery (+/−), Connecting Wire, Switch, Light Bulb.',
      q: 'Name the four labelled components of a simple closed electric circuit and explain how current lights the bulb.',
      ans: 'Battery, Connecting Wires, Switch, and Light Bulb.',
      sol: '• Battery: Supplies electrical energy (+ and − terminals).\n• Connecting Wires: Conducting path (usually copper) carrying electric current.\n• Switch: Opens (stops current) or closes (completes circuit) the path.\n• Light Bulb: Converts electrical energy into light and a little heat when the circuit is closed.',
      ur: 'سادہ برقی سرکٹ کے اجزا: بیٹری، موصل تار، سوئچ، اور بلب۔ سوئچ بند ہونے پر سرکٹ مکمل ہوتا ہے اور بلب روشن ہو جاتا ہے۔',
    },
  ]),

  '6:general_science': buildPracticeQuestions('sup-c6-sci', [
    {
      label: 'Diagram – Plant Cell',
      topic: 'Plant Cell Diagram',
      diagramId: 'plant_cell',
      diagramNote: 'Labelled parts: Cell Wall, Cell Membrane, Cytoplasm, Nucleus, Chloroplast, Large Central Vacuole.',
      q: 'Label the main parts of a Plant Cell and state two structures found in plant cells but absent in animal cells.',
      ans: 'Cell wall and chloroplasts (plus a large central vacuole).',
      sol: '• Cell Wall: Rigid outer cellulose layer giving shape and protection.\n• Cell Membrane: Controls what enters and leaves the cell.\n• Cytoplasm: Jelly-like fluid holding organelles.\n• Nucleus: Controls all cell activities and stores DNA.\n• Chloroplasts: Contain green chlorophyll for photosynthesis.\n• Large Central Vacuole: Stores water/cell sap and maintains firmness (turgidity).',
      ur: 'پودے کے خلیے کی دو نمایاں خصوصیات: سیل وال (Cell Wall) اور کلوروپلاسٹ (Chloroplast)۔ اس میں ایک بڑا مرکزی ویکیول بھی ہوتا ہے۔',
    },
    {
      label: 'Diagram – Animal Cell',
      topic: 'Animal Cell Diagram',
      diagramId: 'animal_cell',
      diagramNote: 'Labelled parts: Cell Membrane, Cytoplasm, Nucleus, Mitochondrion, Small Vacuole.',
      q: 'Identify the main labelled parts of an Animal Cell and give the function of the nucleus and mitochondrion.',
      ans: 'Nucleus controls cell activities and stores genetic material (DNA); Mitochondrion releases energy (ATP) by cellular respiration.',
      sol: '• Cell Membrane: Thin outer boundary controlling movement of substances.\n• Cytoplasm: Site of chemical reactions inside the cell.\n• Nucleus: Brain/control centre of the cell containing chromosomes.\n• Mitochondrion: Powerhouse of the cell releasing energy from food.\n• Small Vacuoles: Temporary tiny storage sacs.',
      ur: 'جانور کے خلیے میں سیل وال نہیں ہوتی؛ مرکزہ (Nucleus) خلیے کے افعال کنٹرول کرتا ہے اور مائٹوکونڈریا توانائی پیدا کرتا ہے۔',
    },
  ]),

  '10:physics': buildPracticeQuestions('sup-c10-phy', [
    {
      label: 'Diagram – Concave Lens Ray Diagram',
      topic: 'Concave Lens Ray Diagram',
      diagramId: 'concave_lens',
      diagramNote: 'Shows parallel rays diverging after passing through the concave lens, appearing to originate from focus F.',
      q: 'Using the labelled concave lens diagram, explain why a concave lens is called a diverging lens and where its image forms.',
      ans: 'Parallel rays bend outward (diverge) away from the principal axis and appear to come from the virtual principal focus F on the same side of the lens.',
      sol: '• Optical Centre (O): Central point through which rays pass undeviated.\n• Principal Axis: Horizontal reference line passing through O.\n• Principal Focus (F): Virtual point from which diverging rays appear to spread.\n• Image formed by a concave lens: Always virtual, upright, and diminished (smaller than the object).',
      ur: 'مقعر عدسہ متوازی شعاعوں کو باہر کی طرف پھیلا دیتا ہے اور وہ مجازی فوکس (F) سے آتی ہوئی محسوس ہوتی ہیں۔ اس سے بننے والا عکس ہمیشہ مجازی، سیدھا اور چھوٹا ہوتا ہے۔',
    },
  ]),

  '8:english': buildPracticeQuestions('sup-c8-eng', [
    {
      label: 'Writing – Formal Application',
      topic: 'Application Format',
      q: 'Write a short formal application to your Headmaster/Principal requesting one day of sick leave.',
      ans: 'Complete application format with To/Date/Subject/Salutation/Body/Closing/Signature.',
      sol: 'To,\nThe Principal,\n[School Name],\n[City].\n\nSubject: Application for One Day’s Sick Leave\n\nRespected Sir/Madam,\nWith due respect, I state that I am suffering from fever since last night, so I am unable to attend school today. Kindly grant me leave for one day ([Date]). I shall be very thankful to you.\n\nYours obediently,\n[Student Name]\nClass 8, Roll No. [__]\nDate: [__]',
      ur: 'مکمل درخواست کا ڈھانچہ: مخاطب، موضوع، احترام آمیز ابتدا، بیماری کی مختصر وجہ، ایک دن کی رخصت کی التماس، اور آخر میں نام، جماعت و تاریخ۔',
    },
    {
      label: 'Writing – Moral Story',
      topic: 'Moral Story',
      q: 'Write the moral story "The Thirsty Crow" with a clear moral.',
      ans: 'Complete short story ending with Moral: Where there is a will, there is a way.',
      sol: 'Once on a hot summer day, a thirsty crow flew everywhere looking for water. At last, it found a pitcher with very little water at the bottom. Its beak could not reach the water. The clever crow picked up small pebbles one by one and dropped them into the pitcher. Slowly the water rose to the top. The crow drank happily and flew away.\n\nMoral: Where there is a will, there is a way (or: Necessity is the mother of invention).',
      ur: 'پیاسا کوا کہانی کا اخلاقی سبق: جہاں چاہ وہاں راہ / ضرورت ایجاد کی ماں ہے۔',
    },
  ]),

  '9:english': buildPracticeQuestions('sup-c9-eng', [
    {
      label: 'Writing – Formal Letter',
      topic: 'Letter Format',
      q: 'Outline the correct format of a friendly letter in SSC English (BISE pattern) and write a brief opening.',
      ans: 'Examination Hall, City A.B.C., Date, Salutation (My dear Friend/Father), Body (3 short paragraphs), Closing (Yours sincerely/affectionately), X.Y.Z.',
      sol: 'Examination Hall,\nCity A.B.C.\n[Date]\n\nMy dear [Name],\nAssalam-o-Alaikum! I hope this letter finds you in good health and high spirits. I am writing to share my preparation progress for the upcoming examinations...\n\n[Body: main message in clear paragraphs]\n\nConvey my regards to everyone at home.\n\nYours affectionately,\nX.Y.Z.',
      ur: 'خط کا درست امتحانی فارمیٹ: امتحانی مرکز، شہر الف ب ج، تاریخ، القاب، سلام، نفسِ مضمون، اور اختتامی جملہ مع فرضی نام۔',
    },
    {
      label: 'Grammar – Parts of Speech',
      topic: 'Grammar Rules',
      q: 'List all 8 parts of speech in English with one example each.',
      ans: 'Noun (book), Pronoun (she), Verb (run), Adjective (bright), Adverb (quickly), Preposition (under), Conjunction (and), Interjection (oh!).',
      sol: 'Knowing how each word functions inside a sentence is essential for error correction, narration, and active/passive voice transformations.',
      ur: 'انگریزی گرامر کے آٹھ اجزائے کلام: اسم، ضمیر، فعل، صفت، متعلق فعل، حرفِ جار، حرفِ عطف، اور حرفِ ندائیہ۔',
    },
  ]),

  '10:english': buildPracticeQuestions('sup-c10-eng', [
    {
      label: 'Writing – Complete Essay Outline',
      topic: 'Essay Writing',
      q: 'Write a structured, exam-ready short essay on "Importance of Education" (Introduction, Body, Conclusion).',
      ans: 'Full 3-part essay covering individual growth, national progress, and moral values.',
      sol: 'Importance of Education\n\nIntroduction: Education is the foundation of personal and national progress. It replaces ignorance with knowledge, critical thinking, and responsible citizenship.\n\nBody: First, educated citizens secure better careers and help strengthen the economy through science, technology, and skilled work. Second, education nurtures moral values such as honesty, tolerance, and respect for the law. Third, female and rural education uplift entire families and reduce poverty across generations.\n\nConclusion: Investing in quality education for every child is the surest path to a peaceful, healthy, and prosperous society.',
      ur: 'تعلیم کی اہمیت مضمون کے تین حصے: تعارف (علم کی روشنی)، نفسِ مضمون (معاشی و اخلاقی ترقی اور خواتین کی تعلیم)، اور اختتام (پُرامن خوشحال معاشرہ)۔',
    },
  ]),

  '9:urdu': buildPracticeQuestions('sup-c9-ur', [
    {
      label: 'تحریری مہارت – درخواست',
      topic: 'Application Format',
      q: 'بیماری کی رخصت کے لیے ہیڈ ماسٹر / پرنسپل صاحب کے نام درست فارمیٹ میں درخواست لکھیں۔',
      ans: 'مکمل درخواست مع مخاطب، عنوان، نفسِ مضمون، العرض اور تاریخ۔',
      sol: 'بخدمت جناب پرنسپل صاحب،\n[سکول کا نام]، [شہر]۔\n\nعنوان: درخواست برائے رخصت بیماری\n\nجنابِ عالی!\nمودبانہ گزارش ہے کہ کل رات سے مجھے تیز بخار ہے، جس کی وجہ سے آج سکول حاضر ہونے سے قاصر ہوں۔ براہِ کرم مجھے ایک دن ([تاریخ]) کی رخصت عنایت فرمائیں۔ عین نوازش ہوگی۔\n\nالعارض:\nآپ کا / کی فرمانبردار شاگرد\nالف، ب، ج\nتاریخ: [__]',
      ur: 'درست اردو درخواست فارمیٹ میں القاب، واضح عنوان، مختصر وجہ، التماس، العارض اور تاریخ لازمی ہیں۔',
    },
    {
      label: 'تحریری مہارت – خط',
      topic: 'Letter Format',
      q: 'والد صاحب کے نام خط کا درست امتحانی ڈھانچہ لکھیں۔',
      ans: 'از کمرہ امتحان، تاریخ، السلام علیکم، نفسِ مضمون، دعائیہ اختتام، والسلام، آپ کا بیٹا/بیٹی۔',
      sol: 'از کمرہ امتحان،\n[تاریخ]۔\n\nمیرے پیارے ابا جان!\nالسلام علیکم!\nامید ہے آپ اور گھر میں سب خیریت سے ہوں گے۔ میں آپ کو بتانا چاہتا/چاہتی ہوں کہ میری امتحانات کی تیاری بہت اچھی جا رہی ہے۔ تمام اساتذہ میری محنت سے مطمئن ہیں۔ امی جان اور چھوٹے بہن بھائیوں کو میرا سلام اور دعا۔\n\nوالسلام،\nآپ کا/کی پیارا بیٹا/بیٹی،\nالف، ب، ج',
      ur: 'خط کے لازمی اجزا: پتہ (از کمرہ امتحان)، تاریخ، القاب، سلام، اصل بات اور اختتام۔',
    },
  ]),

  '10:urdu': buildPracticeQuestions('sup-c10-ur', [
    {
      label: 'تحریری مہارت – مضمون',
      topic: 'Essay Writing',
      q: 'عنوان "وقت کی پابندی" پر ایک مختصر اور مکمل مضمون کے بنیادی نکات و عبارت لکھیں۔',
      ans: 'تعارف، فطرت کی مثالیں، طلبہ کے لیے اہمیت، اور نتیجہ۔',
      sol: 'وقت کی پابندی\n\nتعارف: وقت اللہ تعالیٰ کی عظیم نعمت ہے؛ گزرا ہوا لمحہ کبھی واپس نہیں آتا۔\nفطرت کا نظام: سورج، چاند اور موسم سب وقت کی پابندی کا درس دیتے ہیں۔\nعملی اہمیت: جو طالب علم وقت کا صحیح استعمال کرتا ہے وہ پڑھائی، صحت اور کردار میں نمایاں کامیابی حاصل کرتا ہے، جبکہ سستی اور ٹال مٹول ناکامی کا باعث بنتی ہیں۔\nنتیجہ: اگر ہم اپنی روزمرہ زندگی میں نظم و ضبط اور وقت کی پابندی اپنا لیں تو انفرادی اور قومی ترقی یقینی ہے۔',
      ur: 'اچھے مضمون کے لیے تعارف، مضبوط دلائل/مثالیں اور بامقصد اختتام لازمی ہیں۔',
    },
  ]),
};
