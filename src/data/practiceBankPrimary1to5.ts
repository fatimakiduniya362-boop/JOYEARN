import { CLASS_1_ENGLISH_PRACTICE_QUESTIONS } from './practiceBankClass1English';
import { buildPracticeQuestions } from './practiceHelpers';
import type { PastPaperQuestion } from '../types/pastPapers';

/**
 * Unique, age-appropriate Practice Q&A banks for Primary Classes 1–5.
 * Key format: `${classNumber}:${subjectSlug}`
 * Every Mathematics problem includes step-by-step working (`Step 1: ...`, `Final Result: ...`).
 * Every answer is verified independently. Clearly separate from official past papers.
 */
export const PRIMARY_PRACTICE_BANKS: Record<string, PastPaperQuestion[]> = {
  // ======================= CLASS 1 =======================
  '1:english': CLASS_1_ENGLISH_PRACTICE_QUESTIONS,

  '1:urdu': buildPracticeQuestions('p-c1-ur', [
    { label: 'حروفِ تہجی', q: 'اردو کا پہلا حرف کون سا ہے؟', options: ['(a) ب', '(b) ا', '(c) پ', '(d) ت'], ans: '(b) ا', sol: 'اردو حروفِ تہجی "ا" (الف) سے شروع ہوتے ہیں۔', ur: 'اردو حروفِ تہجی کا پہلا حرف الف (ا) ہے۔' },
    { label: 'حروفِ تہجی', q: 'خالی جگہ پُر کریں: ا، ب، __، ت۔', ans: 'پ (مکمل سلسلہ: ا، ب، پ، ت)', sol: 'ب کے بعد اور ت سے پہلے "پ" آتا ہے۔', ur: 'درست حرف پ ہے۔' },
    { label: 'واحد جمع', q: 'لفظ "کتاب" کی جمع لکھیں۔', ans: 'کتابیں', sol: 'ایک کتاب، دو کتابیں۔', ur: 'کتاب کی جمع کتابیں ہے۔' },
    { label: 'الفاظ متضاد', q: 'لفظ "بڑا" کا متضاد لکھیں۔', ans: 'چھوٹا', sol: 'بڑا کا الٹ چھوٹا ہوتا ہے۔', ur: 'بڑا کا متضاد چھوٹا ہے۔' },
    { label: 'الفاظ معنی', q: 'لفظ "پانی" کے ساتھ درست استعمال بتائیں: ہم پانی ____ ہیں۔', options: ['(a) پیتے', '(b) پڑھتے', '(c) پہنتے', '(d) لکھتے'], ans: '(a) پیتے', sol: 'پانی پیا جاتا ہے۔', ur: 'ہم پانی پیتے ہیں۔' },
    { label: 'رنگوں کے نام', q: 'دودھ کا رنگ کیسا ہوتا ہے؟', ans: 'سفید', sol: 'دودھ کا قدرتی رنگ سفید ہوتا ہے۔', ur: 'دودھ سفید رنگ کا ہوتا ہے۔' },
    { label: 'پھل اور سبزیاں', q: 'مندرجہ ذیل میں کون سا پھل ہے؟', options: ['(a) آلو', '(b) پیاز', '(c) آم', '(d) گاجر'], ans: '(c) آم', sol: 'آم ایک میٹھا پھل ہے، باقی سبزیاں ہیں۔', ur: 'آم پھل ہے۔' },
    { label: 'مختصر جملہ', q: 'لفظ "گھر" کا آسان جملہ بنائیں۔', ans: 'میرا گھر صاف ہے۔', sol: 'ایک سادہ اور درست جملہ: میرا گھر صاف ہے۔', ur: 'سادہ جملہ: میرا گھر صاف ہے۔' },
  ]),

  '1:mathematics': buildPracticeQuestions('p-c1-math', [
    { label: 'Counting', q: 'What comes just after 9?', options: ['(a) 8', '(b) 10', '(c) 11', '(d) 7'], ans: '(b) 10', sol: 'Step 1: Count forward from 8: 8, 9, 10.\nFinal Result: (b) 10', ur: '9 کے بعد 10 آتا ہے۔' },
    { label: 'Addition', q: 'Solve: 4 + 3 = ?', ans: '7', sol: 'Step 1: Start at 4.\nStep 2: Count 3 more: 5, 6, 7.\nFinal Result: 7', ur: '4 + 3 = 7۔' },
    { label: 'Addition', q: 'Sara has 5 apples and gets 4 more. How many apples does she have now?', options: ['(a) 7', '(b) 8', '(c) 9', '(d) 10'], ans: '(c) 9', sol: 'Step 1: Apples at first = 5.\nStep 2: Apples added = 4.\nStep 3: Total = 5 + 4 = 9.\nFinal Result: (c) 9 apples', ur: '5 + 4 = 9 سیب۔' },
    { label: 'Subtraction', q: 'Solve: 9 − 4 = ?', ans: '5', sol: 'Step 1: Start at 9.\nStep 2: Count back 4: 8, 7, 6, 5.\nFinal Result: 5', ur: '9 − 4 = 5۔' },
    { label: 'Comparison', q: 'Which number is greater: 14 or 19?', ans: '19', sol: 'Step 1: Both have 1 ten.\nStep 2: Compare ones: 9 > 4.\nFinal Result: 19 is greater.', ur: '19 بڑا ہے۔' },
    { label: 'Shapes', q: 'How many sides does a triangle have?', options: ['(a) 2', '(b) 3', '(c) 4', '(d) 5'], ans: '(b) 3', sol: 'Step 1: A triangle has 3 straight sides and 3 corners.\nFinal Result: (b) 3', ur: 'مثلث کے 3 اضلاع ہوتے ہیں۔' },
    { label: 'Shapes', q: 'How many sides does a square have?', ans: '4 equal sides', sol: 'Step 1: A square has 4 straight sides.\nStep 2: All 4 sides are equal in length.\nFinal Result: 4 equal sides.', ur: 'مربع کے 4 برابر اضلاع ہوتے ہیں۔' },
    { label: 'Missing Number', q: 'Fill in the missing number: 11, 12, __, 14, 15.', ans: '13 (Completed: 11, 12, 13, 14, 15)', sol: 'Step 1: Counting up by 1.\nStep 2: After 12 comes 13.\nFinal Result: 13', ur: '12 کے بعد 13 آتا ہے۔' },
  ]),

  '1:general_knowledge': buildPracticeQuestions('p-c1-gk', [
    { label: 'My Body', q: 'Which part of our body helps us smell flowers?', options: ['(a) Eyes', '(b) Nose', '(c) Ears', '(d) Hands'], ans: '(b) Nose', sol: 'We smell with our nose.', ur: 'ہم ناک سے سونگھتے ہیں۔' },
    { label: 'Cleanliness', q: 'What should we do before eating food?', ans: 'Wash our hands with soap and water.', sol: 'Clean hands keep germs away.', ur: 'کھانے سے پہلے صابن اور پانی سے ہاتھ دھونے چاہئیں۔' },
    { label: 'Plants', q: 'Name two things a plant needs to grow.', ans: 'Water and sunlight (also air and soil).', sol: 'Plants need water, sunlight, air, and soil to grow healthy.', ur: 'پودوں کو بڑھنے کے لیے پانی اور دھوپ کی ضرورت ہوتی ہے۔' },
    { label: 'Weather', q: 'In which season do we wear warm woollen clothes?', options: ['(a) Summer', '(b) Winter', '(c) Spring', '(d) Monsoon'], ans: '(b) Winter', sol: 'Winter is cold, so we wear warm clothes.', ur: 'سردیوں (Winter) میں ہم گرم کپڑے پہنتے ہیں۔' },
    { label: 'Good Manners', q: 'What should we say when we make a mistake?', ans: 'Sorry', sol: 'Saying "Sorry" shows good manners and kindness.', ur: 'غلطی پر "Sorry" (معاف کیجیے) کہنا اچھی عادت ہے۔' },
    { label: 'Safety', q: 'What does a red traffic light mean?', ans: 'Stop', sol: 'Red means Stop, Yellow means Ready, Green means Go.', ur: 'سرخ بتی کا مطلب رکنا (Stop) ہے۔' },
  ]),

  '1:islamiat': buildPracticeQuestions('p-c1-isl', [
    { label: 'Beliefs', q: 'Who created the whole universe?', ans: 'Allah Almighty', sol: 'Allah Almighty is the Creator of everything.', ur: 'ساری کائنات اللہ تعالیٰ نے پیدا فرمائی ہے۔' },
    { label: 'Basic Knowledge', q: 'How many daily obligatory prayers (Salah) are there for Muslims?', options: ['(a) 3', '(b) 4', '(c) 5', '(d) 7'], ans: '(c) 5', sol: 'Fajr, Zuhr, Asr, Maghrib, and Isha = 5 daily prayers.', ur: 'مسلمانوں پر دن میں 5 نمازیں فرض ہیں۔' },
    { label: 'Good Manners', q: 'What should we say before starting any good work or eating food?', ans: 'Bismillah (بِسْمِ اللہِ)', sol: 'We begin good deeds and meals by saying Bismillah.', ur: 'اچھا کام شروع کرنے سے پہلے بسم اللہ پڑھنا چاہیے۔' },
    { label: 'Greetings', q: 'What is the Islamic greeting when we meet someone?', ans: 'Assalamu Alaikum (السَّلَامُ عَلَيْكُمْ)', sol: 'Assalamu Alaikum means "Peace be upon you."', ur: 'ملاقات کے وقت السلام علیکم کہنا سنت ہے۔' },
    { label: 'Gratitude', q: 'What should we say after finishing our meal?', ans: 'Alhamdulillah (الْحَمْدُ لِلّٰہِ)', sol: 'Alhamdulillah means "All praise and thanks are due to Allah."', ur: 'کھانا کھانے کے بعد الحمد للہ کہنا چاہیے۔' },
  ]),

  '1:nazra_quran': buildPracticeQuestions('p-c1-naz', [
    { label: 'Qaida Basics', q: 'What is the first letter of the Arabic alphabet?', options: ['(a) ب', '(b) ا', '(c) ت', '(d) ث'], ans: '(b) ا (Alif)', sol: 'The Arabic alphabet begins with Alif (ا).', ur: 'عربی حروفِ تہجی کا پہلا حرف الف (ا) ہے۔' },
    { label: 'Good Habits', q: 'How should we handle the Holy Quran?', ans: 'With respect, cleanliness (Wudu), and careful recitation.', sol: 'We keep the Holy Quran in a clean, respectful place.', ur: 'قرآن مجید کو ادب اور طہارت سے پڑھنا اور رکھنا چاہیے۔' },
    { label: 'Basic Structure', q: 'From which side do we read Arabic and the Holy Quran?', ans: 'From right to left.', sol: 'Arabic text is always read starting from the right side.', ur: 'عربی اور قرآن مجید دائیں سے بائیں طرف پڑھا جاتا ہے۔' },
    { label: 'Recitation Etiquette', q: 'What do we say before starting recitation of the Quran?', ans: 'Ta’awwuz (A’udhu billah) and Tasmiyah (Bismillah).', sol: 'Seek protection and begin in the name of Allah.', ur: 'تلاوت سے پہلے تعوذ اور تسمیہ پڑھنا سنت ہے۔' },
  ]),

  '1:ethics': buildPracticeQuestions('p-c1-eth', [
    { label: 'Good Values', q: 'Should we always speak the truth?', ans: 'Yes, always speak the truth.', sol: 'Honesty builds trust and makes everyone respect us.', ur: 'ہمیں ہمیشہ سچ بولنا چاہیے۔' },
    { label: 'Respect', q: 'Who should we obey and respect at home?', options: ['(a) Parents and elders', '(b) Strangers only', '(c) Nobody', '(d) Only friends'], ans: '(a) Parents and elders', sol: 'Respecting parents and elders is a core moral value.', ur: 'والدین اور بڑوں کا احترام کرنا اچھی عادت ہے۔' },
    { label: 'Cleanliness', q: 'Where should we throw paper wrappers?', ans: 'In the dustbin.', sol: 'Throwing waste in the dustbin keeps our surroundings clean.', ur: 'کاغذ اور کچرا کوڑے دان میں ڈالنا چاہیے۔' },
    { label: 'Kindness', q: 'How should we treat animals and birds?', ans: 'With kindness; do not hurt them.', sol: 'Give them food and water when needed and keep them safe.', ur: 'جانوروں اور پرندوں کے ساتھ نرمی اور رحم دلی کرنی چاہیے۔' },
  ]),

  // ======================= CLASS 2 =======================
  '2:english': buildPracticeQuestions('p-c2-eng', [
    { label: 'Plurals', q: 'Write the plural of "baby".', ans: 'babies', sol: 'When a word ends in consonant + y, change y to -ies: baby → babies.', ur: 'baby کی جمع babies ہے۔' },
    { label: 'Articles', q: 'Fill in the blank: I saw __ elephant at the zoo.', ans: 'an (I saw an elephant at the zoo.)', sol: '"elephant" starts with the vowel sound "e", so use "an".', ur: 'vowel آواز کی وجہ سے "an" لگے گا۔' },
    { label: 'Pronouns', q: 'Choose the correct pronoun for "Ali and Sara":', options: ['(a) He', '(b) She', '(c) They', '(d) It'], ans: '(c) They', sol: 'Two people together use the plural pronoun "They".', ur: 'دو افراد کے لیے "They" استعمال ہوتا ہے۔' },
    { label: 'Opposites', q: 'What is the opposite of "Fast"?', ans: 'Slow', sol: 'A rabbit is fast; a tortoise is slow.', ur: 'Fast کا متضاد Slow ہے۔' },
    { label: 'Verbs (Action Words)', q: 'Find the action word: "The boy runs fast."', ans: 'runs', sol: '"runs" tells what the boy does.', ur: 'اس جملے میں کام والا لفظ "runs" ہے۔' },
    { label: 'Adjectives', q: 'Find the describing word: "She wore a pretty dress."', ans: 'pretty', sol: '"pretty" describes the noun "dress".', ur: '"pretty" لباس کی صفت بتاتا ہے۔' },
    { label: 'Spelling', q: 'Choose the correct spelling of the word meaning "very pretty":', options: ['(a) Beutiful', '(b) Beautiful', '(c) Beautifull', '(d) Butiful'], ans: '(b) Beautiful', sol: 'Correct spelling: B-E-A-U-T-I-F-U-L.', ur: 'درست ہجے Beautiful ہیں۔' },
    { label: 'Reading Comprehension', passage: 'Zain planted a small seed in a pot. He watered it every day. After two weeks, a tiny green plant grew out.', q: 'Where did Zain plant the seed?', ans: 'In a pot.', sol: 'Sentence 1 states: "Zain planted a small seed in a pot."', ur: 'زین نے بیج ایک گملے (pot) میں لگایا۔' },
    { label: 'Reading Comprehension', passage: 'Zain planted a small seed in a pot. He watered it every day. After two weeks, a tiny green plant grew out.', q: 'How long did it take for the green plant to grow?', ans: 'Two weeks.', sol: 'Sentence 3 states: "After two weeks, a tiny green plant grew out."', ur: 'دو ہفتوں بعد چھوٹا سبز پودا نکل آیا۔' },
    { label: 'Sentences', q: 'Arrange the words in order: "school / to / I / go".', ans: 'I go to school.', sol: 'Start with subject "I", verb "go", then "to school."', ur: 'درست جملہ: I go to school.' },
  ]),

  '2:urdu': buildPracticeQuestions('p-c2-ur', [
    { label: 'اسم', q: 'ان میں سے کون سا اسم (نام) ہے؟', options: ['(a) دوڑنا', '(b) لاہور', '(c) کھانا', '(d) اچھا'], ans: '(b) لاہور', sol: 'لاہور ایک شہر کا نام ہے، اس لیے اسم ہے۔', ur: 'لاہور اسم ہے۔' },
    { label: 'واحد جمع', q: 'واحد کی جمع لکھیں: لڑکا، پرندہ۔', ans: 'لڑکے، پرندے', sol: 'آخری "ا" یا "ہ" کو "ے" سے بدلنے پر جمع بنتی ہے۔', ur: 'لڑکا→لڑکے، پرندہ→پرندے۔' },
    { label: 'مذکر مؤنث', q: 'مذکر کا مؤنث لکھیں: بادشاہ۔', ans: 'ملکہ', sol: 'بادشاہ کا مؤنث ملکہ ہے۔', ur: 'بادشاہ کی مؤنث ملکہ ہے۔' },
    { label: 'الفاظ متضاد', q: 'لفظ "صاف" کا متضاد لکھیں۔', ans: 'گندا', sol: 'صاف کا الٹ گندا ہے۔', ur: 'صاف کا متضاد گندا ہے۔' },
    { label: 'فہم عبارت', passage: 'احمد صبح سویرے اٹھتا ہے۔ وہ نماز پڑھ کر ناشتہ کرتا ہے اور وقت پر سکول جاتا ہے۔', q: 'احمد سکول کب جاتا ہے؟', ans: 'وقت پر۔', sol: 'عبارت کے مطابق احمد وقت پر سکول جاتا ہے۔', ur: 'احمد وقت پر سکول جاتا ہے۔' },
    { label: 'جملے', q: 'لفظ "دوست" سے ایک اچھا جملہ بنائیں۔', ans: 'علی میرا اچھا دوست ہے۔', sol: 'سادہ درست جملہ۔', ur: 'سادہ جملہ: علی میرا اچھا دوست ہے۔' },
  ]),

  '2:mathematics': buildPracticeQuestions('p-c2-math', [
    { label: 'Place Value', q: 'In 472, what is the place value of 7?', options: ['(a) 7', '(b) 70', '(c) 700', '(d) 47'], ans: '(b) 70', sol: 'Step 1: 4 is in hundreds (400), 7 is in tens (70), 2 is in ones (2).\nFinal Result: (b) 70', ur: '7 دہائی کے مقام پر ہے اس لیے قیمت 70 ہے۔' },
    { label: 'Addition', q: 'Solve: 46 + 27 = ?', ans: '73', sol: 'Step 1: Add ones: 6 + 7 = 13 (write 3, carry 1).\nStep 2: Add tens: 4 + 2 + 1 = 7.\nFinal Result: 73', ur: '46 + 27 = 73۔' },
    { label: 'Subtraction', q: 'Solve: 82 − 35 = ?', ans: '47', sol: 'Step 1: Borrow 1 ten: 12 − 5 = 7.\nStep 2: Remaining tens: 7 − 3 = 4.\nCheck: 47 + 35 = 82.\nFinal Result: 47', ur: '82 − 35 = 47۔' },
    { label: 'Multiplication', q: 'Solve: 6 × 4 = ?', options: ['(a) 20', '(b) 24', '(c) 26', '(d) 28'], ans: '(b) 24', sol: 'Step 1: 6 groups of 4 = 4+4+4+4+4+4 = 24.\nFinal Result: (b) 24', ur: '6 × 4 = 24۔' },
    { label: 'Division', q: 'Share 20 candies equally among 5 children. How many candies does each child get?', ans: '4 candies', sol: 'Step 1: Total candies = 20.\nStep 2: Children = 5.\nStep 3: 20 ÷ 5 = 4.\nFinal Result: 4 candies', ur: '20 ÷ 5 = 4 ٹافیاں۔' },
    { label: 'Time', q: 'How many minutes are in 1 hour?', ans: '60 minutes', sol: 'Step 1: Standard clock unit: 1 hour = 60 minutes.\nFinal Result: 60 minutes', ur: '1 گھنٹے میں 60 منٹ ہوتے ہیں۔' },
    { label: 'Money', q: 'A pen costs Rs. 15 and an eraser costs Rs. 10. What is the total cost?', ans: 'Rs. 25', sol: 'Step 1: 15 + 10 = 25.\nFinal Result: Rs. 25', ur: '15 + 10 = 25 روپے۔' },
    { label: 'Even & Odd', q: 'Which of these numbers is even?', options: ['(a) 13', '(b) 17', '(c) 24', '(d) 29'], ans: '(c) 24', sol: 'Step 1: Even numbers end in 0, 2, 4, 6, or 8.\nStep 2: 24 ends in 4.\nFinal Result: (c) 24', ur: '24 جفت عدد ہے کیونکہ اس کا آخری ہندسہ 4 ہے۔' },
  ]),

  '2:general_knowledge': buildPracticeQuestions('p-c2-gk', [
    { label: 'Our Country', q: 'What is the capital city of Pakistan?', options: ['(a) Lahore', '(b) Karachi', '(c) Islamabad', '(d) Quetta'], ans: '(c) Islamabad', sol: 'Islamabad is the capital of Pakistan.', ur: 'پاکستان کا دارالحکومت اسلام آباد ہے۔' },
    { label: 'Living Things', q: 'Which of these is a living thing?', options: ['(a) Chair', '(b) Stone', '(c) Cat', '(d) Pencil'], ans: '(c) Cat', sol: 'Living things breathe, grow, and need food.', ur: 'بلی جاندار چیز ہے۔' },
    { label: 'Water', q: 'Name two sources of water.', ans: 'Rain and rivers (also lakes, wells, springs).', sol: 'Water comes naturally from rain, rivers, lakes, and underground wells.', ur: 'بارش اور دریا پانی کے ذرائع ہیں۔' },
    { label: 'Earth & Sky', q: 'In which direction does the sun rise?', ans: 'East', sol: 'The sun rises in the East and sets in the West.', ur: 'سورج مشرق (East) سے طلوع ہوتا ہے۔' },
    { label: 'Transport', q: 'Which vehicle flies in the air?', ans: 'Aeroplane (or helicopter).', sol: 'Aeroplanes travel through the sky.', ur: 'ہوائی جہاز ہوا میں اڑتا ہے۔' },
  ]),

  '2:islamiat': buildPracticeQuestions('p-c2-isl', [
    { label: 'Prophets', q: 'Who is the last Prophet of Allah?', ans: 'Hazrat Muhammad (Sallallahu Alaihi Wasallam)', sol: 'Muslims believe Hazrat Muhammad (PBUH) is the final messenger of Allah.', ur: 'حضرت محمد ﷺ اللہ تعالیٰ کے آخری نبی ہیں۔' },
    { label: 'Pillars of Islam', q: 'How many pillars (Arkan) of Islam are there?', options: ['(a) 3', '(b) 4', '(c) 5', '(d) 6'], ans: '(c) 5', sol: 'Shahadah, Salah, Zakah, Sawm (Fasting), and Hajj.', ur: 'اسلام کے 5 ارکان ہیں۔' },
    { label: 'Holy Books', q: 'Which Holy Book was revealed to Hazrat Muhammad (PBUH)?', ans: 'The Holy Quran', sol: 'The Holy Quran is the final divine book.', ur: 'قرآن مجید آخری آسمانی کتاب ہے۔' },
    { label: 'Cleanliness', q: 'What is the Islamic teaching about cleanliness?', ans: 'Cleanliness is half of faith (At-Tuhooru shatrul Iman).', sol: 'Keeping body, clothes, and surroundings clean is strongly encouraged.', ur: 'صفائی نصف ایمان ہے۔' },
  ]),

  '2:nazra_quran': buildPracticeQuestions('p-c2-naz', [
    { label: 'Harakat', q: 'What are the three basic short vowel marks (Harakat) in Arabic?', ans: 'Zabar (Fatha), Zer (Kasra), and Pesh (Damma).', sol: 'Zabar gives /a/, Zer gives /i/, Pesh gives /u/.', ur: 'تین بنیادی حرکات: زبر، زیر، پیش۔' },
    { label: 'Surah Knowledge', q: 'Which Surah is recited first in the Holy Quran?', options: ['(a) Surah Al-Fatihah', '(b) Surah An-Nas', '(c) Surah Al-Ikhlas', '(d) Surah Al-Asr'], ans: '(a) Surah Al-Fatihah', sol: 'Surah Al-Fatihah is the opening chapter of the Quran.', ur: 'قرآن مجید کی پہلی سورت سورۃ الفاتحہ ہے۔' },
    { label: 'Respect', q: 'What should we do before touching the Holy Quran?', ans: 'Perform Wudu (ablution).', sol: 'Purity and cleanliness show respect for the Holy Book.', ur: 'قرآن مجید کو چھونے سے پہلے وضو کرنا چاہیے۔' },
  ]),

  '2:ethics': buildPracticeQuestions('p-c2-eth', [
    { label: 'Honesty', q: 'If you find a lost pencil on the floor, what should you do?', ans: 'Return it to its owner or give it to the teacher.', sol: 'Returning lost things shows honesty.', ur: 'ملی ہوئی چیز مالک یا استاد کو واپس کرنی چاہیے۔' },
    { label: 'Sharing', q: 'Why is sharing good?', ans: 'It builds friendship and helps others.', sol: 'Kindness and sharing make communities happy.', ur: 'بانٹنے سے دوستی اور محبت بڑھتی ہے۔' },
    { label: 'Discipline', q: 'Should we wait for our turn in a line?', ans: 'Yes, waiting in line is fair and safe.', sol: 'Pushing can hurt people; taking turns shows respect.', ur: 'قطار میں اپنی باری کا انتظار کرنا اچھا رویہ ہے۔' },
  ]),

  // ======================= CLASS 3 =======================
  '3:english': buildPracticeQuestions('p-c3-eng', [
    { label: 'Parts of Speech', q: 'Identify the adjective: "The tall tree gave cool shade."', ans: 'tall, cool', sol: '"tall" describes tree; "cool" describes shade.', ur: '"tall" اور "cool" صفت (adjectives) ہیں۔' },
    { label: 'Tenses', q: 'Fill in the blank (simple past): Yesterday I ______ my homework.', options: ['(a) finish', '(b) finished', '(c) finishing', '(d) finishes'], ans: '(b) finished', sol: '"Yesterday" signals past tense, so use "finished".', ur: '"Yesterday" ماضی کے لیے ہے، اس لیے finished لگے گا۔' },
    { label: 'Conjunctions', q: 'Join using "and" or "but": I like apples. I like mangoes.', ans: 'I like apples and mangoes.', sol: 'Both statements agree, so connect with "and".', ur: 'دونوں پسند کی باتیں ہیں، اس لیے "and" استعمال کریں۔' },
    { label: 'Punctuation', q: 'Punctuate correctly: "where do you live"', ans: 'Where do you live?', sol: 'Start with capital "W" and end a question with a question mark (?).', ur: 'پہلا حرف بڑا اور آخر میں سوالیہ نشان (؟) لگائیں۔' },
    { label: 'Synonyms', q: 'Choose a synonym (similar word) for "Big":', options: ['(a) Tiny', '(b) Large', '(c) Weak', '(d) Sad'], ans: '(b) Large', sol: '"Large" means the same as "Big".', ur: 'Big کا ہم معنی Large ہے۔' },
    { label: 'Reading Comprehension', passage: 'Honeybees live together in a hive. They visit flowers to collect nectar and make sweet honey.', q: 'Where do honeybees live?', ans: 'In a hive.', sol: 'Sentence 1 says: "Honeybees live together in a hive."', ur: 'شہد کی مکھیاں چھتے (hive) میں رہتی ہیں۔' },
    { label: 'Reading Comprehension', passage: 'Honeybees live together in a hive. They visit flowers to collect nectar and make sweet honey.', q: 'What do bees collect from flowers?', ans: 'Nectar.', sol: 'Sentence 2 says: "They visit flowers to collect nectar..."', ur: 'وہ پھولوں سے رس (nectar) جمع کرتی ہیں۔' },
    { label: 'Plurals', q: 'Write the plural of "leaf" and "knife".', ans: 'leaves, knives', sol: 'Nouns ending in -f or -fe often change to -ves in the plural.', ur: 'leaf→leaves، knife→knives۔' },
  ]),

  '3:urdu': buildPracticeQuestions('p-c3-ur', [
    { label: 'قواعد', q: 'فعل کی تعریف لکھیں۔', ans: 'وہ لفظ جس سے کسی کام کا کرنا یا ہونا ظاہر ہو، فعل کہلاتا ہے (جیسے: پڑھنا، لکھنا)۔', sol: 'فعل کام کو ظاہر کرتا ہے۔', ur: 'فعل کسی کام کو ظاہر کرتا ہے۔' },
    { label: 'ہم قافیہ الفاظ', q: 'لفظ "رات" کا ہم قافیہ لفظ لکھیں۔', options: ['(a) دن', '(b) بات', '(c) پانی', '(d) پھول'], ans: '(b) بات', sol: 'رات اور بات کی آخری آواز ایک جیسی ہے۔', ur: 'رات کا ہم قافیہ بات ہے۔' },
    { label: 'مترادف', q: 'لفظ "خوشبو" کا مترادف لکھیں۔', ans: 'مہک', sol: 'خوشبو اور مہک ہم معنی ہیں۔', ur: 'خوشبو کا مترادف مہک ہے۔' },
    { label: 'رموز اوقاف', q: 'سوالیہ جملے کے آخر میں کون سی علامت آتی ہے؟', ans: 'سوالیہ نشان (؟)', sol: 'ہر سوال کے آخر میں "؟" لگایا جاتا ہے۔', ur: 'سوال کے آخر میں "؟" آتا ہے۔' },
    { label: 'مضمون/جملے', q: 'اپنے سکول کے بارے میں دو جملے لکھیں۔', ans: 'میرا سکول بہت صاف اور بڑا ہے۔ میرے اساتذہ بہت مہربان ہیں۔', sol: 'سادہ درست تعارفی جملے۔', ur: 'دو مختصر اور درست جملے۔' },
  ]),

  '3:mathematics': buildPracticeQuestions('p-c3-math', [
    { label: 'Place Value', q: 'Write 3,405 in expanded form.', ans: '3000 + 400 + 0 + 5', sol: 'Step 1: 3 thousands = 3000, 4 hundreds = 400, 0 tens = 0, 5 ones = 5.\nFinal Result: 3000 + 400 + 0 + 5', ur: '3000 + 400 + 0 + 5۔' },
    { label: 'Multiplication', q: 'Solve: 24 × 5 = ?', options: ['(a) 100', '(b) 110', '(c) 120', '(d) 125'], ans: '(c) 120', sol: 'Step 1: 20 × 5 = 100.\nStep 2: 4 × 5 = 20.\nStep 3: 100 + 20 = 120.\nFinal Result: (c) 120', ur: '24 × 5 = 120۔' },
    { label: 'Division', q: 'Solve: 56 ÷ 8 = ?', ans: '7', sol: 'Step 1: Recall 8 × 7 = 56.\nFinal Result: 7', ur: '56 ÷ 8 = 7۔' },
    { label: 'Fractions', q: 'Add like fractions: 2/7 + 3/7 = ?', ans: '5/7', sol: 'Step 1: Denominators are equal (7).\nStep 2: Add numerators: 2 + 3 = 5.\nFinal Result: 5/7', ur: '2/7 + 3/7 = 5/7۔' },
    { label: 'Perimeter', q: 'Find the perimeter of a square of side 6 cm.', ans: '24 cm', sol: 'Step 1: Perimeter of square = 4 × side.\nStep 2: 4 × 6 = 24 cm.\nFinal Result: 24 cm', ur: 'مربع کا احاطہ = 4 × 6 = 24 سینٹی میٹر۔' },
    { label: 'Measurement', q: 'How many centimetres are in 3 metres?', ans: '300 cm', sol: 'Step 1: 1 m = 100 cm.\nStep 2: 3 m = 3 × 100 = 300 cm.\nFinal Result: 300 cm', ur: '3 میٹر = 300 سینٹی میٹر۔' },
    { label: 'Word Problem', q: 'Ali bought 3 notebooks at Rs. 40 each. How much did he pay?', ans: 'Rs. 120', sol: 'Step 1: Cost of 1 notebook = Rs. 40.\nStep 2: Cost of 3 notebooks = 40 × 3 = Rs. 120.\nFinal Result: Rs. 120', ur: '40 × 3 = 120 روپے۔' },
  ]),

  '3:general_knowledge': buildPracticeQuestions('p-c3-gk', [
    { label: 'Habitat', q: 'Where does a camel mainly live?', options: ['(a) Ocean', '(b) Desert', '(c) Snow', '(d) River'], ans: '(b) Desert', sol: 'Camels are adapted to dry desert life.', ur: 'اونٹ صحرا میں رہتا ہے۔' },
    { label: 'Resources', q: 'Name two natural resources.', ans: 'Water and sunlight (also forests, air, soil).', sol: 'Natural resources come from nature, not factories.', ur: 'پانی اور دھوپ قدرتی وسائل ہیں۔' },
    { label: 'Citizenship', q: 'How can students keep their school clean?', ans: 'Use dustbins and avoid writing on walls or desks.', sol: 'Keeping shared spaces neat helps everyone.', ur: 'کوڑے دان استعمال کر کے سکول صاف رکھیں۔' },
    { label: 'National Symbols', q: 'What is the national animal of Pakistan?', ans: 'Markhor', sol: 'The Markhor is Pakistan’s national animal.', ur: 'پاکستان کا قومی جانور مارخور ہے۔' },
    { label: 'Energy', q: 'Which star gives Earth light and heat?', ans: 'The Sun', sol: 'The Sun is the closest star to Earth.', ur: 'سورج زمین کو روشنی اور حرارت دیتا ہے۔' },
  ]),

  '3:islamiat': buildPracticeQuestions('p-c3-isl', [
    { label: 'Pillars of Islam', q: 'During which Islamic month do Muslims fast (Sawm)?', options: ['(a) Muharram', '(b) Ramadan', '(c) Shawwal', '(d) Safar'], ans: '(b) Ramadan', sol: 'Fasting in Ramadan is one of the 5 pillars of Islam.', ur: 'مسلمان رمضان المبارک کے مہینے میں روزے رکھتے ہیں۔' },
    { label: 'Wudu', q: 'How many times do we wash our hands and face in Wudu?', ans: '3 times each.', sol: 'Each washed part is washed three times as Sunnah.', ur: 'وضو میں ہاتھ اور چہرہ تین تین بار دھوتے ہیں۔' },
    { label: 'Moral Conduct', q: 'Why should we tell the truth even when it is hard?', ans: 'Truthfulness is loved by Allah and earns trust.', sol: 'Being truthful leads to goodness.', ur: 'سچائی نیکی کی طرف لے جاتی ہے اور اعتماد بڑھاتی ہے۔' },
  ]),

  '3:nazra_quran': buildPracticeQuestions('p-c3-naz', [
    { label: 'Tajweed Basics', q: 'What does a Shaddah (ّ) mark tell us to do?', ans: 'Read the letter twice with gentle stress.', sol: 'First with Sukoon, then with the vowel mark.', ur: 'تشدید والے حرف کو دو بار ملا کر پڑھا جاتا ہے۔' },
    { label: 'Quran Structure', q: 'How many Surahs are there in the Holy Quran?', options: ['(a) 30', '(b) 100', '(c) 114', '(d) 120'], ans: '(c) 114', sol: 'The Holy Quran has 30 Paras (Juz) and 114 Surahs.', ur: 'قرآن مجید میں 114 سورتیں ہیں۔' },
    { label: 'Quran Structure', q: 'How many Paras (Juz) are in the Holy Quran?', ans: '30 Paras', sol: 'The Quran is divided into 30 equal sections called Paras/Juz.', ur: 'قرآن مجید کے 30 پارے ہیں۔' },
  ]),

  '3:ethics': buildPracticeQuestions('p-c3-eth', [
    { label: 'Citizenship', q: 'Why should we obey traffic rules?', ans: 'To keep everyone safe on the road.', sol: 'Traffic rules prevent accidents.', ur: 'ٹریفک قوانین سب کی حفاظت کے لیے ہیں۔' },
    { label: 'Respect', q: 'How should we speak to teachers and elders?', ans: 'Politely and respectfully.', sol: 'Good manners reflect respect and kindness.', ur: 'اساتذہ اور بڑوں سے ادب اور نرمی سے بات کریں۔' },
    { label: 'Cooperation', q: 'What does teamwork mean?', ans: 'Working together politely to finish a task.', sol: 'Teamwork helps finish work faster and better.', ur: 'مل جل کر کام کرنے کو ٹیم ورک کہتے ہیں۔' },
  ]),

  // ======================= CLASS 4 =======================
  '4:mathematics': buildPracticeQuestions('p-c4-math', [
    { label: 'Number System', q: 'Write "forty-five thousand, six hundred twenty" in numerals.', ans: '45,620', sol: 'Step 1: 45,000 + 600 + 20 = 45,620.\nFinal Result: 45,620', ur: '45,620۔' },
    { label: 'Factors & Multiples', q: 'List all factors of 12.', ans: '1, 2, 3, 4, 6, 12', sol: 'Step 1: Pairs multiplying to 12: 1×12, 2×6, 3×4.\nFinal Result: 1, 2, 3, 4, 6, 12', ur: '12 کے تمام اجزا: 1, 2, 3, 4, 6, 12۔' },
    { label: 'Fractions', q: 'Simplify the fraction 8/12 to lowest terms.', options: ['(a) 1/2', '(b) 2/3', '(c) 3/4', '(d) 4/6'], ans: '(b) 2/3', sol: 'Step 1: HCF of 8 and 12 is 4.\nStep 2: Divide top and bottom by 4: 8÷4=2, 12÷4=3.\nFinal Result: (b) 2/3', ur: '8/12 کو 4 سے تقسیم کریں: 2/3۔' },
    { label: 'Decimals', q: 'Add: 12.4 + 3.85 = ?', ans: '16.25', sol: 'Step 1: Write as 12.40 + 3.85.\nStep 2: Add hundredths (5), tenths (12→2 carry 1), whole (16).\nFinal Result: 16.25', ur: '12.40 + 3.85 = 16.25۔' },
    { label: 'Geometry', q: 'What is a 90° angle called?', ans: 'Right angle', sol: 'Step 1: Acute < 90°, Right = 90°, Obtuse > 90° and < 180°.\nFinal Result: Right angle', ur: '90° کے زاویے کو قائمہ زاویہ کہتے ہیں۔' },
    { label: 'Area', q: 'Find the area of a rectangle with length 8 m and width 5 m.', ans: '40 m²', sol: 'Step 1: Area = Length × Width.\nStep 2: 8 × 5 = 40 m².\nFinal Result: 40 m²', ur: 'رقبہ = 8 × 5 = 40 مربع میٹر۔' },
    { label: 'Division', q: 'Solve: 144 ÷ 12 = ?', ans: '12', sol: 'Step 1: Recall 12 × 12 = 144.\nFinal Result: 12', ur: '144 ÷ 12 = 12۔' },
  ]),

  '4:english': buildPracticeQuestions('p-c4-eng', [
    { label: 'Grammar – Prepositions', q: 'Fill in the blank: The book is ______ the table.', options: ['(a) on', '(b) between', '(c) at', '(d) into'], ans: '(a) on', sol: 'An object resting on a surface uses "on".', ur: 'سطح کے اوپر رکھی چیز کے لیے "on" استعمال ہوتا ہے۔' },
    { label: 'Tenses', q: 'Rewrite in future tense: "She plays cricket."', ans: 'She will play cricket.', sol: 'Add "will" before the base verb "play" for future tense.', ur: 'مستقبل کے لیے "will play" لگاتے ہیں۔' },
    { label: 'Adverbs', q: 'Find the adverb: "The girl sang sweetly."', ans: 'sweetly', sol: '"sweetly" tells HOW she sang.', ur: '"sweetly" فعل کی کیفیت بتانے والا adverb ہے۔' },
    { label: 'Degrees of Adjective', q: 'Write the comparative and superlative of "tall".', ans: 'taller, tallest', sol: 'Positive: tall; Comparative: taller; Superlative: tallest.', ur: 'tall, taller, tallest۔' },
    { label: 'Comprehension', passage: 'Trees give us oxygen, shade, and wood. They also prevent soil erosion during heavy rain.', q: 'Give two benefits of trees mentioned in the passage.', ans: 'They give oxygen and shade (also wood and prevent soil erosion).', sol: 'Both sentences list benefits directly.', ur: 'درخت آکسیجن اور سایہ دیتے ہیں۔' },
    { label: 'Contractions', q: 'Write the contraction for "do not".', ans: "don't", sol: 'Combine "do" and "not", replacing the "o" with an apostrophe.', ur: "do not کا مخفف don't ہے۔" },
  ]),

  '4:urdu': buildPracticeQuestions('p-c4-ur', [
    { label: 'قواعد', q: 'اسم معرفہ کی ایک مثال دیں۔', options: ['(a) شہر', '(b) کتاب', '(c) قائد اعظم', '(d) لڑکا'], ans: '(c) قائد اعظم', sol: 'خاص نام اسم معرفہ کہلاتا ہے۔', ur: 'قائد اعظم ایک خاص نام ہے اس لیے اسم معرفہ ہے۔' },
    { label: 'الفاظ متضاد', q: 'متضاد لکھیں: آغاز، روشنی۔', ans: 'انجام، اندھیرا', sol: 'آغاز ↔ انجام، روشنی ↔ اندھیرا۔', ur: 'آغاز کا انجام اور روشنی کا اندھیرا۔' },
    { label: 'واحد جمع', q: 'جمع لکھیں: مسجد، ملک۔', ans: 'مساجد، ممالک', sol: 'مکسر جمع: مسجد → مساجد، ملک → ممالک۔', ur: 'مسجد کی جمع مساجد اور ملک کی ممالک۔' },
    { label: 'محاورے', q: 'آسان محاورہ "آنکھ کا تارا" کا مطلب لکھیں۔', ans: 'بہت پیارا ہونا۔', sol: 'مثال: احمد اپنے والدین کی آنکھ کا تارا ہے۔', ur: 'آنکھ کا تارا یعنی بہت عزیز ہونا۔' },
  ]),

  '4:general_science': buildPracticeQuestions('p-c4-sci', [
    { label: 'States of Matter', q: 'Which state of matter has a fixed shape and fixed volume?', options: ['(a) Solid', '(b) Liquid', '(c) Gas', '(d) Plasma'], ans: '(a) Solid', sol: 'Solids keep their shape and volume.', ur: 'ٹھوس (Solid) کی شکل اور حجم مقرر ہوتا ہے۔' },
    { label: 'Plants', q: 'Which part of a plant absorbs water from the soil?', ans: 'Roots', sol: 'Roots anchor the plant and absorb water and minerals.', ur: 'جڑیں زمین سے پانی جذب کرتی ہیں۔' },
    { label: 'Food Chain', q: 'What is the main source of energy for almost all living things on Earth?', ans: 'The Sun', sol: 'Green plants capture sunlight to make food.', ur: 'تمام جانداروں کے لیے توانائی کا بنیادی ذریعہ سورج ہے۔' },
    { label: 'Human Body', q: 'Which organ pumps blood through our body?', ans: 'The heart', sol: 'The heart pumps blood continuously through blood vessels.', ur: 'دل خون کو پورے جسم میں پمپ کرتا ہے۔' },
    { label: 'Ecosystem', q: 'What are animals that eat ONLY plants called?', ans: 'Herbivores', sol: 'Examples: cow, goat, rabbit.', ur: 'صرف پودے کھانے والے جانور سبزی خور (Herbivores) کہلاتے ہیں۔' },
  ]),

  '4:social_studies': buildPracticeQuestions('p-c4-sst', [
    { label: 'Geography', q: 'How many provinces does Pakistan have?', options: ['(a) 3', '(b) 4', '(c) 5', '(d) 6'], ans: '(b) 4', sol: 'Punjab, Sindh, Khyber Pakhtunkhwa, and Balochistan.', ur: 'پاکستان کے 4 صوبے ہیں۔' },
    { label: 'Maps', q: 'Name the four main cardinal directions.', ans: 'North, South, East, West.', sol: 'Shown on a compass rose on maps.', ur: 'چار بنیادی سمتیں: شمال، جنوب، مشرق، مغرب۔' },
    { label: 'Culture', q: 'What is the national language of Pakistan?', ans: 'Urdu', sol: 'Urdu is Pakistan’s national language.', ur: 'پاکستان کی قومی زبان اردو ہے۔' },
    { label: 'Citizenship', q: 'Give one right and one duty of a good citizen.', ans: 'Right: education (or safety). Duty: obeying the law (or paying taxes/keeping clean).', sol: 'Rights and responsibilities go together.', ur: 'حق: تعلیم؛ فرض: قانون کی پابندی۔' },
  ]),

  '4:islamiat': buildPracticeQuestions('p-c4-isl', [
    { label: 'Beliefs', q: 'Name the four famous angels mentioned in Islam.', ans: 'Hazrat Jibrail, Hazrat Mikail, Hazrat Israfil, and Hazrat Izrail (AS).', sol: 'Belief in angels is a core article of faith.', ur: 'چار مشہور فرشتے: جبرائیل، میکائیل، اسرافیل، عزرائیل علیہ السلام۔' },
    { label: 'Seerah', q: 'In which city was Hazrat Muhammad (PBUH) born?', options: ['(a) Madinah', '(b) Makkah', '(c) Taif', '(d) Jerusalem'], ans: '(b) Makkah', sol: 'Prophet Muhammad (PBUH) was born in Makkah.', ur: 'آپ ﷺ مکہ مکرمہ میں پیدا ہوئے۔' },
    { label: 'Ethics', q: 'What does fulfilling a promise (Wafa-e-Ahd) mean?', ans: 'Doing what you promised to do honestly and on time.', sol: 'Keeping promises builds strong trust in society.', ur: 'وعدہ پورا کرنے کو ایفائے عہد کہتے ہیں۔' },
  ]),

  '4:nazra_quran': buildPracticeQuestions('p-c4-naz', [
    { label: 'Tajweed', q: 'What does a Sukoon (ْ) / Jazm mark mean?', ans: 'The letter is silent (stops without a vowel sound) and joins the previous letter.', sol: 'Essential rule for fluent Quranic recitation.', ur: 'جزم والا حرف ساکن ہوتا ہے اور پچھلے حرف سے ملا کر پڑھا جاتا ہے۔' },
    { label: 'Manners', q: 'How should we listen when the Quran is being recited?', ans: 'Silently and attentively.', sol: 'Listening attentively shows deep respect.', ur: 'تلاوتِ قرآن خاموشی اور توجہ سے سننی چاہیے۔' },
  ]),

  '4:ethics': buildPracticeQuestions('p-c4-eth', [
    { label: 'Tolerance', q: 'How should we treat people from different cultures or religions?', ans: 'With fairness, kindness, and respect.', sol: 'Tolerance brings peace to society.', ur: 'دوسروں کے ساتھ احترام اور رواداری سے پیش آنا چاہیے۔' },
    { label: 'Environment', q: 'Name two ways to save water at home.', ans: 'Turn off taps while brushing teeth and fix leaking pipes.', sol: 'Clean water is precious and should not be wasted.', ur: 'برش کرتے وقت نل بند رکھیں اور ٹپکتے نل ٹھیک کرائیں۔' },
  ]),

  // ======================= CLASS 5 =======================
  '5:mathematics': buildPracticeQuestions('p-c5-math', [
    { label: 'HCF & LCM', q: 'Find the HCF of 18 and 24.', options: ['(a) 3', '(b) 6', '(c) 9', '(d) 12'], ans: '(b) 6', sol: 'Step 1: 18 = 2 × 3 × 3.\nStep 2: 24 = 2 × 2 × 2 × 3.\nStep 3: Common factors = 2 × 3 = 6.\nFinal Result: (b) 6', ur: '18 اور 24 کا HCF = 6۔' },
    { label: 'LCM', q: 'Find the LCM of 6 and 8.', ans: '24', sol: 'Step 1: Multiples of 6: 6, 12, 18, 24...\nStep 2: Multiples of 8: 8, 16, 24...\nFinal Result: 24', ur: '6 اور 8 کا LCM = 24۔' },
    { label: 'Fractions', q: 'Multiply: 3/4 × 8/9 = ?', ans: '2/3', sol: 'Step 1: Cross-cancel 3 and 9 by 3 → 1 and 3.\nStep 2: Cross-cancel 8 and 4 by 4 → 2 and 1.\nStep 3: Multiply: (1/1) × (2/3) = 2/3.\nFinal Result: 2/3', ur: '3/4 × 8/9 = 24/36 = 2/3۔' },
    { label: 'Percentages', q: 'Convert 25% into a fraction in lowest terms.', ans: '1/4', sol: 'Step 1: 25% = 25/100.\nStep 2: Divide top and bottom by 25 → 1/4.\nFinal Result: 1/4', ur: '25% = 25/100 = 1/4۔' },
    { label: 'Decimals', q: 'Solve: 45.6 ÷ 6 = ?', ans: '7.6', sol: 'Step 1: 45 ÷ 6 = 7 remainder 3.\nStep 2: Bring down 6 → 36 ÷ 6 = 6.\nCheck: 7.6 × 6 = 45.6.\nFinal Result: 7.6', ur: '45.6 ÷ 6 = 7.6۔' },
    { label: 'Average', q: 'Find the average of 10, 20, 30, and 40.', ans: '25', sol: 'Step 1: Sum = 10 + 20 + 30 + 40 = 100.\nStep 2: Count = 4.\nStep 3: Average = 100 ÷ 4 = 25.\nFinal Result: 25', ur: 'اوسط = 100 ÷ 4 = 25۔' },
    { label: 'Unitary Method', q: 'If 4 pens cost Rs. 120, what is the cost of 7 pens?', ans: 'Rs. 210', sol: 'Step 1: Cost of 1 pen = 120 ÷ 4 = Rs. 30.\nStep 2: Cost of 7 pens = 30 × 7 = Rs. 210.\nFinal Result: Rs. 210', ur: '1 قلم = 30 روپے، 7 قلم = 210 روپے۔' },
    { label: 'Angles', q: 'What is the complementary angle of 35°?', ans: '55°', sol: 'Step 1: Complementary angles add to 90°.\nStep 2: 90° − 35° = 55°.\nFinal Result: 55°', ur: '90° − 35° = 55°۔' },
  ]),

  '5:english': buildPracticeQuestions('p-c5-eng', [
    { label: 'Grammar – Pronouns', q: 'Choose the correct possessive pronoun: "This bag belongs to me. It is ______."', options: ['(a) my', '(b) mine', '(c) me', '(d) I'], ans: '(b) mine', sol: '"mine" stands alone without a noun after it.', ur: '"mine" ضمیرِ ملکیت ہے۔' },
    { label: 'Tenses', q: 'Identify the tense: "They are reading storybooks."', ans: 'Present Continuous Tense', sol: 'Structure: subject + is/am/are + verb-ing.', ur: 'are reading حال جاری (Present Continuous) ہے۔' },
    { label: 'Homophones', q: 'Choose the correct word: "The wind ______ my cap away." (blue / blew)', ans: 'blew', sol: '"blew" is the past tense of "blow"; "blue" is a colour.', ur: 'یہاں درست لفظ blew (چلنا/اڑانا کی ماضی) ہے۔' },
    { label: 'Prefixes', q: 'Add a prefix to "happy" to make its opposite.', ans: 'unhappy', sol: 'Adding the prefix "un-" reverses the meaning of happy.', ur: 'un- لگانے سے unhappy بنتا ہے۔' },
    { label: 'Comprehension', passage: 'Clean drinking water is essential for good health. Boiling water removes harmful germs and makes it safer to drink.', q: 'Why is boiling water helpful?', ans: 'It removes harmful germs and makes water safer to drink.', sol: 'Directly stated in sentence 2.', ur: 'پانی ابالنے سے نقصان دہ جراثیم ختم ہو جاتے ہیں۔' },
    { label: 'Sentence Types', q: 'What kind of sentence is: "Please close the door."?', ans: 'Imperative sentence (request/command).', sol: 'A sentence giving a polite request or command is imperative.', ur: 'درخواست یا حکم والا جملہ imperative کہلاتا ہے۔' },
  ]),

  '5:urdu': buildPracticeQuestions('p-c5-ur', [
    { label: 'قواعد', q: 'اسم ضمیر کسے کہتے ہیں؟', ans: 'وہ لفظ جو کسی اسم کی جگہ استعمال ہو، جیسے: وہ، ہم، تم، میں۔', sol: 'ضمیر تکرار سے بچاتا ہے۔', ur: 'اسم کی جگہ استعمال ہونے والا لفظ ضمیر ہے۔' },
    { label: 'الفاظ متضاد', q: 'متضاد لکھیں: کامیابی، دوست۔', ans: 'ناکامی، دشمن', sol: 'کامیابی ↔ ناکامی، دوست ↔ دشمن۔', ur: 'کامیابی کا ناکامی اور دوست کا دشمن۔' },
    { label: 'واحد جمع', q: 'جمع لکھیں: قاعدہ، سوال۔', ans: 'قواعد، سوالات', sol: 'قاعدہ کی جمع قواعد اور سوال کی جمع سوالات۔', ur: 'قاعدہ→قواعد، سوال→سوالات۔' },
    { label: 'فہم عبارت', passage: 'علم ایک ایسا نور ہے جو انسان کو اچھے اور برے کی تمیز سکھاتا ہے اور ترقی کی راہ دکھاتا ہے۔', q: 'علم انسان کو کیا سکھاتا ہے؟', ans: 'اچھے اور برے کی تمیز۔', sol: 'عبارت کے پہلے جملے سے واضح ہے۔', ur: 'علم اچھے اور برے کی پہچان سکھاتا ہے۔' },
  ]),

  '5:general_science': buildPracticeQuestions('p-c5-sci', [
    { label: 'Classification', q: 'Which group includes animals with a backbone?', options: ['(a) Invertebrates', '(b) Vertebrates', '(c) Insects', '(d) Worms'], ans: '(b) Vertebrates', sol: 'Vertebrates have a backbone (fish, amphibians, reptiles, birds, mammals).', ur: 'ریڑھ کی ہڈی والے جاندار vertebrates کہلاتے ہیں۔' },
    { label: 'Microorganisms', q: 'Name two main types of microorganisms.', ans: 'Bacteria and viruses (also fungi).', sol: 'Microorganisms are tiny living things seen with a microscope.', ur: 'بیکٹیریا اور وائرس خوردبینی جاندار ہیں۔' },
    { label: 'Electricity', q: 'What is a material that allows electricity to pass through called?', ans: 'Conductor (e.g., copper, iron).', sol: 'Insulators like plastic and rubber block electricity.', ur: 'جن اشیا میں سے بجلی گزرتی ہے وہ conductors کہلاتی ہیں۔' },
    { label: 'Solar System', q: 'Which is the largest planet in our solar system?', ans: 'Jupiter', sol: 'Jupiter is the largest of the 8 planets.', ur: 'مشتری (Jupiter) نظامِ شمسی کا سب سے بڑا سیارہ ہے۔' },
    { label: 'Light', q: 'Why do we see our reflection in a mirror?', ans: 'Because a smooth mirror reflects light evenly.', sol: 'Smooth shiny surfaces create regular reflection.', ur: 'ہموار آئینہ روشنی کو منعکس کرتا ہے۔' },
  ]),

  '5:social_studies': buildPracticeQuestions('p-c5-sst', [
    { label: 'History', q: 'Who is the founder of Pakistan?', options: ['(a) Allama Iqbal', '(b) Quaid-e-Azam Muhammad Ali Jinnah', '(c) Sir Syed Ahmad Khan', '(d) Liaquat Ali Khan'], ans: '(b) Quaid-e-Azam Muhammad Ali Jinnah', sol: 'Muhammad Ali Jinnah led the Pakistan Movement.', ur: 'قائد اعظم محمد علی جناح بانیِ پاکستان ہیں۔' },
    { label: 'Independence', q: 'On what date did Pakistan come into existence?', ans: '14 August 1947', sol: 'Celebrated every year as Independence Day.', ur: 'پاکستان 14 اگست 1947ء کو وجود میں آیا۔' },
    { label: 'Geography', q: 'Name the five major oceans of the world.', ans: 'Pacific, Atlantic, Indian, Southern, and Arctic Oceans.', sol: 'The Pacific Ocean is the largest.', ur: 'بحر الکاہل، اوقیانوس، بحر ہند، جنوبی، اور قطب شمالی سمندر۔' },
    { label: 'Economics', q: 'What is the difference between a need and a want?', ans: 'A need is essential for living (food, water, shelter); a want is extra (toys, video games).', sol: 'Wise budgeting puts needs before wants.', ur: 'ضرورت زندگی کے لیے لازمی ہے، جبکہ خواہش اضافی چیز ہوتی ہے۔' },
  ]),

  '5:islamiat': buildPracticeQuestions('p-c5-isl', [
    { label: 'Seerah', q: 'What was the migration from Makkah to Madinah called?', ans: 'Hijrah (ہجرت)', sol: 'The Islamic Hijri calendar starts from the Hijrah.', ur: 'مکہ سے مدینہ سفر کو ہجرت کہتے ہیں۔' },
    { label: 'Charity', q: 'What is the yearly obligatory charity paid by eligible Muslims called?', options: ['(a) Sadaqah', '(b) Zakah', '(c) Fitrah', '(d) Gift'], ans: '(b) Zakah', sol: 'Zakah is 2.5% of qualifying savings held for one lunar year.', ur: 'صاحبِ نصاب پر سالانہ زکوٰۃ فرض ہے۔' },
    { label: 'Ethics', q: 'Why is respecting neighbours emphasized in Islam?', ans: 'Kindness to neighbours builds a safe, peaceful community.', sol: 'Neighbours have special rights of care and respect.', ur: 'پڑوسیوں کا احترام معاشرے میں امن اور محبت پیدا کرتا ہے۔' },
  ]),

  '5:nazra_quran': buildPracticeQuestions('p-c5-naz', [
    { label: 'Curriculum Scope', q: 'Which Paras are generally covered in Class 5 Nazra Quran Majeed under Punjab SNC?', ans: 'Parahs 19 to 30 (revision and fluent recitation with Tajweed).', sol: 'Class 5 completes the final section of Nazra recitation.', ur: 'کلاس 5 میں عموماً پارہ 19 سے 30 تک ناظرہ پڑھایا جاتا ہے۔' },
    { label: 'Tajweed', q: 'What is Madd (مد) in Quranic recitation?', ans: 'Stretching/lengthening the vowel sound for a measured count.', sol: 'Madd preserves accurate Arabic pronunciation.', ur: 'مد کا مطلب آواز کو مقررہ مقدار تک لمبا کرنا ہے۔' },
  ]),

  '5:ethics': buildPracticeQuestions('p-c5-eth', [
    { label: 'Human Rights', q: 'Why should all students be treated equally?', ans: 'Every person deserves respect regardless of background.', sol: 'Fairness prevents bullying and helps everyone learn.', ur: 'ہر انسان برابر عزت کا حق دار ہے۔' },
    { label: 'Integrity', q: 'What does academic honesty during exams mean?', ans: 'Doing your own work without cheating or copying.', sol: 'Honest effort builds real knowledge and character.', ur: 'امتحان میں نقل نہ کرنا اور اپنی محنت سے کام کرنا دیانت داری ہے۔' },
  ]),
};
