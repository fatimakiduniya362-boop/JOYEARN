import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  getFirestoreDB,
  isFirestoreServiceUnavailableBlocked,
  isServiceLevelFirestoreUnavailable,
  markFirestoreServiceUnavailable,
} from './firestoreService';
import { getLocalDateKey } from './learningStreakService';
import { getLocalDateKeyFromIso, getLocalWeekKey, getLocalWeekKeyFromIso } from './smartTasksAndStatsService';
import {
  AtomicTxResult,
  PointsLedgerEntry,
  commitTaskRewardPoints,
} from './pointsLedgerService';

export type GameId =
  | 'ludo'
  | 'block_blast'
  | 'messy_room'
  | 'cannon_blast'
  | 'garden_match'
  | 'animal_puzzle'
  | 'rainbow_memory'
  | 'lucky_wheel'
  | 'treasure_maze';

export type GameTaskCadence = 'daily' | 'weekly' | 'new';

export type GameTaskStatus =
  | 'in_progress'
  | 'ready_to_claim'
  | 'pending_verification'
  | 'claimed';

export type GameProgressEvent =
  | { gameId: 'ludo'; type: 'capture' }
  | { gameId: 'ludo'; type: 'win'; targetTokens?: number }
  | { gameId: 'block_blast'; type: 'move'; linesCleared: number; score: number }
  | { gameId: 'messy_room'; type: 'level_win'; levelNumber: number; stars: number; score: number }
  | { gameId: 'cannon_blast'; type: 'level_win'; levelNumber: number; stars: number; score: number }
  | { gameId: 'garden_match'; type: 'round_complete'; score: number }
  | { gameId: 'animal_puzzle'; type: 'puzzle_complete' }
  | { gameId: 'rainbow_memory'; type: 'round_complete'; round: number }
  | { gameId: 'lucky_wheel'; type: 'spin'; points?: number }
  | { gameId: 'treasure_maze'; type: 'coin_collected'; count?: number }
  | { gameId: 'treasure_maze'; type: 'gem_collected'; count?: number }
  | { gameId: 'treasure_maze'; type: 'key_collected'; count?: number }
  | { gameId: 'treasure_maze'; type: 'door_unlocked'; count?: number }
  | { gameId: 'treasure_maze'; type: 'chest_unlocked'; count?: number }
  | { gameId: 'treasure_maze'; type: 'maze_completed'; levelNumber: number; score: number; stars: number; isDaily?: boolean };

export interface GameCatalogEntry {
  id: GameId;
  name: string;
  nameUr: string;
  emoji: string;
  description: string;
}

export const GAME_CATALOG: Record<GameId, GameCatalogEntry> = {
  ludo: {
    id: 'ludo',
    name: 'JoyLudo Royal',
    nameUr: 'جوائے لوڈو رائل',
    emoji: '🎲',
    description: '15×15 Ludo vs Bot AI or Pass & Play',
  },
  block_blast: {
    id: 'block_blast',
    name: 'Block Blast 8×8',
    nameUr: 'بلاک بلاسٹ 8×8',
    emoji: '🧱',
    description: '8×8 block placement & line combos',
  },
  messy_room: {
    id: 'messy_room',
    name: 'Messy Room Sort',
    nameUr: 'میسی روم سورٹ',
    emoji: '🧹',
    description: 'Hidden object 3-match category sorting',
  },
  cannon_blast: {
    id: 'cannon_blast',
    name: 'Cannon Blast 3D',
    nameUr: 'کینن بلاسٹ تھری ڈی',
    emoji: '💣',
    description: 'Physics tower demolition levels',
  },
  garden_match: {
    id: 'garden_match',
    name: 'Cute Garden Match',
    nameUr: 'گارڈن میچ گیم',
    emoji: '🌸',
    description: '12-move 4×4 tile matching round',
  },
  animal_puzzle: {
    id: 'animal_puzzle',
    name: 'Happy Animal Puzzle',
    nameUr: 'جانوروں کا پزل',
    emoji: '🐼',
    description: 'Place all 6 animals in their safe habitats',
  },
  rainbow_memory: {
    id: 'rainbow_memory',
    name: 'Rainbow Memory',
    nameUr: 'رینبو میموری',
    emoji: '🌈',
    description: 'Sequence recall memory rounds',
  },
  lucky_wheel: {
    id: 'lucky_wheel',
    name: 'Lucky Joy Wheel',
    nameUr: 'لکی جوائے وہیل',
    emoji: '🎡',
    description: 'Daily free prize wheel spin',
  },
  treasure_maze: {
    id: 'treasure_maze',
    name: 'Treasure Maze Escape',
    nameUr: 'خزانہ بھول بھلیاں',
    emoji: '🗝️',
    description: '120+ puzzle mazes: find keys, unlock chests & escape',
  },
};

export interface GameTaskDefinition {
  id: string;
  gameId: GameId;
  cadence: GameTaskCadence;
  isNew?: boolean;
  title: string;
  titleUr: string;
  instructions: string;
  instructionsUr: string;
  target: number;
  rewardPoints: number;
  metricKey:
    | 'ludo_captures'
    | 'ludo_wins'
    | 'block_lines'
    | 'block_best_score'
    | 'messy_levels'
    | 'messy_three_stars'
    | 'cannon_levels'
    | 'cannon_best_score'
    | 'garden_rounds'
    | 'garden_best_score'
    | 'animal_puzzles'
    | 'memory_max_round'
    | 'wheel_spins'
    | 'maze_completed'
    | 'maze_coins'
    | 'maze_gems'
    | 'maze_keys'
    | 'maze_doors_unlocked'
    | 'maze_chests'
    | 'maze_highest_level'
    | 'maze_daily_completed';
  aggregation: 'daily_count' | 'daily_max' | 'weekly_count' | 'lifetime_count' | 'lifetime_max';
  supportsBonusAd: boolean;
}

export const GAME_TASK_DEFINITIONS: GameTaskDefinition[] = [
  // 1. JoyLudo Royal
  {
    id: 'ludo_capture_daily',
    gameId: 'ludo',
    cadence: 'daily',
    isNew: true,
    title: 'Capture an Opponent Token',
    titleUr: 'مخالف گوٹی کاٹیں',
    instructions: 'Play JoyLudo Royal and capture 1 opponent token on your turn.',
    instructionsUr: 'لوڈو کھیل کر اپنی باری پر 1 مخالف گوٹی کاٹیں۔',
    target: 1,
    rewardPoints: 20,
    metricKey: 'ludo_captures',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'ludo_win_daily',
    gameId: 'ludo',
    cadence: 'daily',
    title: 'Win a JoyLudo Match',
    titleUr: 'لوڈو میچ جیتیں',
    instructions: 'Finish a JoyLudo Royal match with a human victory.',
    instructionsUr: 'لوڈو میچ کھیل کر فتح حاصل کریں۔',
    target: 1,
    rewardPoints: 50,
    metricKey: 'ludo_wins',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'ludo_win_weekly',
    gameId: 'ludo',
    cadence: 'weekly',
    title: 'Weekly Ludo Champion (3 Wins)',
    titleUr: 'ہفتہ وار لوڈو چیمپئن (3 جیت)',
    instructions: 'Win 3 JoyLudo Royal matches during the current week.',
    instructionsUr: 'اس ہفتے لوڈو کے 3 میچ جیتیں۔',
    target: 3,
    rewardPoints: 150,
    metricKey: 'ludo_wins',
    aggregation: 'weekly_count',
    supportsBonusAd: true,
  },

  // 2. Block Blast 8x8
  {
    id: 'block_lines_daily',
    gameId: 'block_blast',
    cadence: 'daily',
    title: 'Clear 3 Block Lines',
    titleUr: 'بلاک بلاسٹ میں 3 لائنیں صاف کریں',
    instructions: 'Place blocks on the 8×8 board and clear at least 3 rows or columns today.',
    instructionsUr: '8×8 بورڈ پر کم از کم 3 قطاریں یا کالم صاف کریں۔',
    target: 3,
    rewardPoints: 25,
    metricKey: 'block_lines',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'block_score_daily',
    gameId: 'block_blast',
    cadence: 'daily',
    isNew: true,
    title: 'Reach 250 Score in Block Blast',
    titleUr: 'بلاک بلاسٹ میں 250 اسکور بنائیں',
    instructions: 'Reach a score of 250+ points in a Block Blast 8×8 run today.',
    instructionsUr: 'آج بلاک بلاسٹ میں 250 یا اس سے زیادہ اسکور حاصل کریں۔',
    target: 250,
    rewardPoints: 40,
    metricKey: 'block_best_score',
    aggregation: 'daily_max',
    supportsBonusAd: true,
  },
  {
    id: 'block_weekly_lines',
    gameId: 'block_blast',
    cadence: 'weekly',
    title: 'Weekly Line Blaster (15 Lines)',
    titleUr: 'ہفتہ وار لائن بلاسٹر (15 لائنیں)',
    instructions: 'Clear 15 total rows or columns in Block Blast this week.',
    instructionsUr: 'اس ہفتے بلاک بلاسٹ میں 15 لائنیں صاف کریں۔',
    target: 15,
    rewardPoints: 120,
    metricKey: 'block_lines',
    aggregation: 'weekly_count',
    supportsBonusAd: true,
  },

  // 3. Messy Room – Find & Sort
  {
    id: 'messy_level_daily',
    gameId: 'messy_room',
    cadence: 'daily',
    title: 'Clear 1 Messy Room Level',
    titleUr: 'میسی روم کا 1 لیول مکمل کریں',
    instructions: 'Sort all room objects cleanly to win 1 Messy Room level today.',
    instructionsUr: 'کمرے کی تمام چیزیں ترتیب دے کر 1 لیول جیتیں۔',
    target: 1,
    rewardPoints: 30,
    metricKey: 'messy_levels',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'messy_3star_new',
    gameId: 'messy_room',
    cadence: 'new',
    isNew: true,
    title: '3-Star Room Organizer',
    titleUr: 'تھری اسٹار آرگنائزر',
    instructions: 'Earn a 3-Star rating on any Messy Room sorting level.',
    instructionsUr: 'کسی بھی میسی روم لیول پر 3 اسٹار حاصل کریں۔',
    target: 1,
    rewardPoints: 45,
    metricKey: 'messy_three_stars',
    aggregation: 'lifetime_count',
    supportsBonusAd: true,
  },
  {
    id: 'messy_weekly_levels',
    gameId: 'messy_room',
    cadence: 'weekly',
    title: 'Weekly Tidy Master (5 Levels)',
    titleUr: 'ہفتہ وار صفائی ماسٹر (5 لیول)',
    instructions: 'Complete 5 Messy Room levels this week.',
    instructionsUr: 'اس ہفتے میسی روم کے 5 لیول مکمل کریں۔',
    target: 5,
    rewardPoints: 130,
    metricKey: 'messy_levels',
    aggregation: 'weekly_count',
    supportsBonusAd: true,
  },

  // 4. Cannon Blast 3D
  {
    id: 'cannon_level_daily',
    gameId: 'cannon_blast',
    cadence: 'daily',
    title: 'Clear 1 Cannon Blast Level',
    titleUr: 'کینن بلاسٹ کا 1 لیول جیتیں',
    instructions: 'Aim carefully and knock down all targets in 1 Cannon Blast 3D level today.',
    instructionsUr: 'ہدف گرا کر کینن بلاسٹ کا 1 لیول مکمل کریں۔',
    target: 1,
    rewardPoints: 30,
    metricKey: 'cannon_levels',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'cannon_score_new',
    gameId: 'cannon_blast',
    cadence: 'new',
    isNew: true,
    title: 'Sharpshooter (500+ Score)',
    titleUr: 'بہترین نشانہ باز (500+ اسکور)',
    instructions: 'Win a Cannon Blast 3D level with 500+ score.',
    instructionsUr: 'کینن بلاسٹ لیول میں 500+ اسکور کے ساتھ جیتیں۔',
    target: 500,
    rewardPoints: 45,
    metricKey: 'cannon_best_score',
    aggregation: 'lifetime_max',
    supportsBonusAd: true,
  },
  {
    id: 'cannon_weekly_levels',
    gameId: 'cannon_blast',
    cadence: 'weekly',
    title: 'Weekly Demolition Ace (5 Levels)',
    titleUr: 'ہفتہ وار ڈیمولیشن اییس (5 لیول)',
    instructions: 'Clear 5 Cannon Blast 3D physics levels this week.',
    instructionsUr: 'اس ہفتے کینن بلاسٹ کے 5 لیول مکمل کریں۔',
    target: 5,
    rewardPoints: 130,
    metricKey: 'cannon_levels',
    aggregation: 'weekly_count',
    supportsBonusAd: true,
  },

  // 5. Cute Garden Match
  {
    id: 'garden_round_daily',
    gameId: 'garden_match',
    cadence: 'daily',
    title: 'Finish a Garden Match Round',
    titleUr: 'گارڈن میچ راؤنڈ مکمل کریں',
    instructions: 'Complete all 12 moves of a Cute Garden Match round today.',
    instructionsUr: 'گارڈن میچ کی 12 چالوں کا راؤنڈ مکمل کریں۔',
    target: 1,
    rewardPoints: 25,
    metricKey: 'garden_rounds',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'garden_score_new',
    gameId: 'garden_match',
    cadence: 'new',
    isNew: true,
    title: 'Garden Match 60+ Scorer',
    titleUr: 'گارڈن میچ 60+ اسکور',
    instructions: 'Finish a Cute Garden Match round with at least 60 match points.',
    instructionsUr: 'گارڈن میچ راؤنڈ میں کم از کم 60 اسکور بنائیں۔',
    target: 60,
    rewardPoints: 35,
    metricKey: 'garden_best_score',
    aggregation: 'lifetime_max',
    supportsBonusAd: true,
  },

  // 6. Happy Animal Puzzle
  {
    id: 'animal_puzzle_daily',
    gameId: 'animal_puzzle',
    cadence: 'daily',
    title: 'Solve Happy Animal Puzzle',
    titleUr: 'جانوروں کا پزل حل کریں',
    instructions: 'Place all 6 animal friends into their safe habitats today.',
    instructionsUr: 'تمام 6 جانوروں کو ان کے محفوظ گھروں میں رکھیں۔',
    target: 1,
    rewardPoints: 30,
    metricKey: 'animal_puzzles',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'animal_puzzle_weekly',
    gameId: 'animal_puzzle',
    cadence: 'weekly',
    title: 'Weekly Habitat Helper (3 Puzzles)',
    titleUr: 'ہفتہ وار پزل ہیلپر (3 پزل)',
    instructions: 'Solve 3 Happy Animal Puzzles during this week.',
    instructionsUr: 'اس ہفتے جانوروں کے 3 پزل حل کریں۔',
    target: 3,
    rewardPoints: 85,
    metricKey: 'animal_puzzles',
    aggregation: 'weekly_count',
    supportsBonusAd: true,
  },

  // 7. Rainbow Memory
  {
    id: 'memory_round1_daily',
    gameId: 'rainbow_memory',
    cadence: 'daily',
    title: 'Clear a Rainbow Memory Round',
    titleUr: 'رینبو میموری راؤنڈ جیتیں',
    instructions: 'Memorize and repeat a full Rainbow Memory sequence today.',
    instructionsUr: 'رینبو میموری کا پورا سلسلہ یاد رکھ کر دہرائیں۔',
    target: 1,
    rewardPoints: 20,
    metricKey: 'memory_max_round',
    aggregation: 'daily_max',
    supportsBonusAd: true,
  },
  {
    id: 'memory_round3_new',
    gameId: 'rainbow_memory',
    cadence: 'new',
    isNew: true,
    title: 'Rainbow Memory Round 3 Master',
    titleUr: 'رینبو میموری راؤنڈ 3 ماسٹر',
    instructions: 'Reach and clear Round 3 in Rainbow Memory without a mistake.',
    instructionsUr: 'بغیر غلطی کیے رینبو میموری کا راؤنڈ 3 مکمل کریں۔',
    target: 3,
    rewardPoints: 50,
    metricKey: 'memory_max_round',
    aggregation: 'lifetime_max',
    supportsBonusAd: true,
  },

  // 8. Lucky Joy Wheel
  {
    id: 'wheel_spin_daily',
    gameId: 'lucky_wheel',
    cadence: 'daily',
    title: 'Daily Lucky Wheel Spin',
    titleUr: 'روزانہ لکی وہیل گھمائیں',
    instructions: 'Spin the Lucky Joy Wheel once today to finish your daily spin.',
    instructionsUr: 'آج لکی وہیل کو ایک بار گھمائیں۔',
    target: 1,
    rewardPoints: 20,
    metricKey: 'wheel_spins',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'wheel_spin_weekly',
    gameId: 'lucky_wheel',
    cadence: 'weekly',
    title: 'Weekly Wheel Streak (5 Spins)',
    titleUr: 'ہفتہ وار وہیل تسلسل (5 اسپن)',
    instructions: 'Complete 5 Lucky Joy Wheel spins during the current week.',
    instructionsUr: 'اس ہفتے لکی وہیل کے 5 چکر مکمل کریں۔',
    target: 5,
    rewardPoints: 90,
    metricKey: 'wheel_spins',
    aggregation: 'weekly_count',
    supportsBonusAd: true,
  },

  // 9. Treasure Maze Escape
  {
    id: 'maze_complete_1_daily',
    gameId: 'treasure_maze',
    cadence: 'daily',
    isNew: true,
    title: 'Complete 1 Maze',
    titleUr: '1 خزانہ بھول بھلیاں مکمل کریں',
    instructions: 'Find the key, unlock the exit door, and complete 1 maze today.',
    instructionsUr: 'چابی تلاش کریں، دروازہ کھولیں اور آج 1 لیول مکمل کریں۔',
    target: 1,
    rewardPoints: 25,
    metricKey: 'maze_completed',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'maze_complete_3_daily',
    gameId: 'treasure_maze',
    cadence: 'daily',
    isNew: true,
    title: 'Complete 3 Mazes',
    titleUr: '3 خزانہ بھول بھلیاں مکمل کریں',
    instructions: 'Find keys, unlock the archway, and escape 3 Treasure Mazes today.',
    instructionsUr: 'چابیاں تلاش کریں اور آج 3 خزانہ بھول بھلیاں مکمل کریں۔',
    target: 3,
    rewardPoints: 50,
    metricKey: 'maze_completed',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'maze_coins_10_daily',
    gameId: 'treasure_maze',
    cadence: 'daily',
    isNew: true,
    title: 'Collect 10 Coins',
    titleUr: '10 سکے جمع کریں',
    instructions: 'Pick up 10 Gold Coins inside Treasure Maze Escape corridors today.',
    instructionsUr: 'آج خزانہ بھول بھلیاں میں 10 سکے جمع کریں۔',
    target: 10,
    rewardPoints: 25,
    metricKey: 'maze_coins',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'maze_gems_3_daily',
    gameId: 'treasure_maze',
    cadence: 'daily',
    isNew: true,
    title: 'Collect 3 Gems',
    titleUr: '3 جواہرات جمع کریں',
    instructions: 'Collect 3 glowing Crystal Gems inside Treasure Maze Escape today.',
    instructionsUr: 'آج خزانہ بھول بھلیاں میں 3 چمکتے جواہرات حاصل کریں۔',
    target: 3,
    rewardPoints: 25,
    metricKey: 'maze_gems',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'maze_key_daily',
    gameId: 'treasure_maze',
    cadence: 'daily',
    isNew: true,
    title: 'Find the Key',
    titleUr: 'سنہری چابی تلاش کریں',
    instructions: 'Find and collect 1 Golden Key inside Treasure Maze Escape today.',
    instructionsUr: 'آج بھول بھلیاں میں 1 سنہری چابی تلاش کریں۔',
    target: 1,
    rewardPoints: 20,
    metricKey: 'maze_keys',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'maze_door_unlock_daily',
    gameId: 'treasure_maze',
    cadence: 'daily',
    isNew: true,
    title: 'Unlock the Treasure Door',
    titleUr: 'خزانے کا دروازہ کھولیں',
    instructions: 'Collect the required Golden Keys to unlock a maze exit door today.',
    instructionsUr: 'آج چابیاں جمع کر کے خزانے کا دروازہ ان لاک کریں۔',
    target: 1,
    rewardPoints: 25,
    metricKey: 'maze_doors_unlocked',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'maze_daily_challenge',
    gameId: 'treasure_maze',
    cadence: 'daily',
    title: 'Complete the Daily Maze',
    titleUr: 'روزانہ مییز چیلنج مکمل کریں',
    instructions: 'Complete today’s special Daily Maze Challenge puzzle.',
    instructionsUr: 'آج کا خصوصی روزانہ بھول بھلیاں چیلنج مکمل کریں۔',
    target: 1,
    rewardPoints: 35,
    metricKey: 'maze_daily_completed',
    aggregation: 'daily_count',
    supportsBonusAd: true,
  },
  {
    id: 'maze_chest_new',
    gameId: 'treasure_maze',
    cadence: 'new',
    isNew: true,
    title: 'Open the Treasure Chest',
    titleUr: 'خزانے کا صندوق کھولیں',
    instructions: 'Collect the key(s) first and open 1 locked Treasure Chest in any maze.',
    instructionsUr: 'پہلے چابی تلاش کریں اور خزانے کا صندوق کھولیں۔',
    target: 1,
    rewardPoints: 40,
    metricKey: 'maze_chests',
    aggregation: 'lifetime_count',
    supportsBonusAd: true,
  },
  {
    id: 'maze_level_1_new',
    gameId: 'treasure_maze',
    cadence: 'new',
    isNew: true,
    title: 'Complete Level 1',
    titleUr: 'لیول 1 مکمل کریں',
    instructions: 'Solve and escape Level 1 in Treasure Maze Escape.',
    instructionsUr: 'خزانہ بھول بھلیاں کا لیول 1 مکمل کریں۔',
    target: 1,
    rewardPoints: 25,
    metricKey: 'maze_highest_level',
    aggregation: 'lifetime_max',
    supportsBonusAd: true,
  },
  {
    id: 'maze_levels_5_new',
    gameId: 'treasure_maze',
    cadence: 'new',
    isNew: true,
    title: 'Complete 5 Levels',
    titleUr: '5 لیول مکمل کریں',
    instructions: 'Reach and complete 5 different Maze levels.',
    instructionsUr: 'خزانہ بھول بھلیاں کے 5 لیول مکمل کریں۔',
    target: 5,
    rewardPoints: 75,
    metricKey: 'maze_completed',
    aggregation: 'lifetime_count',
    supportsBonusAd: true,
  },
  {
    id: 'maze_weekly_explorer',
    gameId: 'treasure_maze',
    cadence: 'weekly',
    title: 'Complete the Weekly Maze Challenge',
    titleUr: 'ہفتہ وار مییز چیلنج مکمل کریں',
    instructions: 'Escape 10 Treasure Maze levels during the current week.',
    instructionsUr: 'اس ہفتے خزانہ بھول بھلیاں کے 10 لیول مکمل کریں۔',
    target: 10,
    rewardPoints: 150,
    metricKey: 'maze_completed',
    aggregation: 'weekly_count',
    supportsBonusAd: true,
  },
];

export interface MetricBucket {
  ludo_captures: number;
  ludo_wins: number;
  block_lines: number;
  block_best_score: number;
  messy_levels: number;
  messy_three_stars: number;
  cannon_levels: number;
  cannon_best_score: number;
  garden_rounds: number;
  garden_best_score: number;
  animal_puzzles: number;
  memory_max_round: number;
  wheel_spins: number;
  maze_completed: number;
  maze_coins: number;
  maze_gems: number;
  maze_keys: number;
  maze_doors_unlocked: number;
  maze_chests: number;
  maze_highest_level: number;
  maze_daily_completed: number;
}

export interface StoredGameTasksProgress {
  uid: string;
  dailyDateKey: string;
  weeklyWeekKey: string;
  daily: MetricBucket;
  weekly: MetricBucket;
  lifetime: MetricBucket;
  claimedTxIds: string[];
  updatedAt: string;
}

export interface GameTaskItem {
  id: string;
  gameId: GameId;
  gameName: string;
  gameEmoji: string;
  cadence: GameTaskCadence;
  isNew: boolean;
  title: string;
  instructions: string;
  currentProgress: number;
  targetProgress: number;
  rewardPoints: number;
  periodKey: string;
  deterministicTxId: string;
  status: GameTaskStatus;
  supportsBonusAd: boolean;
}

const STORAGE_PREFIX = 'joyearn_game_tasks_v1_';

function createEmptyBucket(): MetricBucket {
  return {
    ludo_captures: 0,
    ludo_wins: 0,
    block_lines: 0,
    block_best_score: 0,
    messy_levels: 0,
    messy_three_stars: 0,
    cannon_levels: 0,
    cannon_best_score: 0,
    garden_rounds: 0,
    garden_best_score: 0,
    animal_puzzles: 0,
    memory_max_round: 0,
    wheel_spins: 0,
    maze_completed: 0,
    maze_coins: 0,
    maze_gems: 0,
    maze_keys: 0,
    maze_doors_unlocked: 0,
    maze_chests: 0,
    maze_highest_level: 0,
    maze_daily_completed: 0,
  };
}

function normalizeBucket(raw?: Partial<MetricBucket> | null): MetricBucket {
  const empty = createEmptyBucket();
  if (!raw || typeof raw !== 'object') return empty;
  for (const key of Object.keys(empty) as Array<keyof MetricBucket>) {
    const val = Number(raw[key]);
    empty[key] = Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  }
  return empty;
}

function mergeBucketsMax(a: MetricBucket, b: MetricBucket): MetricBucket {
  const merged = createEmptyBucket();
  for (const key of Object.keys(merged) as Array<keyof MetricBucket>) {
    merged[key] = Math.max(a[key] || 0, b[key] || 0);
  }
  return merged;
}

function getStorageKey(uid?: string | null): string {
  return `${STORAGE_PREFIX}${uid || 'local'}`;
}

export function loadGameTaskProgress(uid?: string | null, now: Date = new Date()): StoredGameTasksProgress {
  const safeUid = uid || 'local';
  const todayKey = getLocalDateKey(now);
  const weekKey = getLocalWeekKey(now);

  const fallback: StoredGameTasksProgress = {
    uid: safeUid,
    dailyDateKey: todayKey,
    weeklyWeekKey: weekKey,
    daily: createEmptyBucket(),
    weekly: createEmptyBucket(),
    lifetime: createEmptyBucket(),
    claimedTxIds: [],
    updatedAt: new Date().toISOString(),
  };

  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(getStorageKey(safeUid));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredGameTasksProgress>;
    return {
      uid: safeUid,
      dailyDateKey: todayKey,
      weeklyWeekKey: weekKey,
      daily: parsed.dailyDateKey === todayKey ? normalizeBucket(parsed.daily) : createEmptyBucket(),
      weekly: parsed.weeklyWeekKey === weekKey ? normalizeBucket(parsed.weekly) : createEmptyBucket(),
      lifetime: normalizeBucket(parsed.lifetime),
      claimedTxIds: Array.isArray(parsed.claimedTxIds)
        ? parsed.claimedTxIds.filter((x): x is string => typeof x === 'string').slice(-300)
        : [],
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return fallback;
  }
}

export function saveGameTaskProgress(uid: string | null | undefined, state: StoredGameTasksProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getStorageKey(uid || state.uid), JSON.stringify(state));
  } catch {}
}

async function persistGameTaskProgressToCloud(uid: string, state: StoredGameTasksProgress): Promise<void> {
  if (!uid || uid === 'local' || uid === 'guest' || isFirestoreServiceUnavailableBlocked()) return;
  const db = getFirestoreDB();
  if (!db) return;
  try {
    const ref = doc(db, 'users', uid, 'game_task_progress', 'summary');
    await setDoc(
      ref,
      {
        uid,
        dailyDateKey: state.dailyDateKey,
        weeklyWeekKey: state.weeklyWeekKey,
        daily: state.daily,
        weekly: state.weekly,
        lifetime: state.lifetime,
        claimedTxIds: state.claimedTxIds.slice(-300),
        updatedAt: state.updatedAt,
      },
      { merge: true }
    );
  } catch (err) {
    if (isServiceLevelFirestoreUnavailable(err)) {
      markFirestoreServiceUnavailable(err, 'persistGameTaskProgressToCloud', {
        targetUid: uid,
        path: `users/${uid}/game_task_progress/summary`,
      });
    }
    // Non-fatal if offline or rules not yet deployed
  }
}

export async function syncGameTaskProgressFromCloud(uid?: string | null): Promise<StoredGameTasksProgress> {
  const local = loadGameTaskProgress(uid);
  if (!uid || uid === 'local' || uid === 'guest' || isFirestoreServiceUnavailableBlocked()) return local;
  const db = getFirestoreDB();
  if (!db) return local;

  try {
    const ref = doc(db, 'users', uid, 'game_task_progress', 'summary');
    const snap = await getDoc(ref);
    if (!snap.exists()) return local;
    const remote = snap.data() as Partial<StoredGameTasksProgress>;

    const merged: StoredGameTasksProgress = {
      uid,
      dailyDateKey: local.dailyDateKey,
      weeklyWeekKey: local.weeklyWeekKey,
      daily:
        remote.dailyDateKey === local.dailyDateKey
          ? mergeBucketsMax(local.daily, normalizeBucket(remote.daily))
          : local.daily,
      weekly:
        remote.weeklyWeekKey === local.weeklyWeekKey
          ? mergeBucketsMax(local.weekly, normalizeBucket(remote.weekly))
          : local.weekly,
      lifetime: mergeBucketsMax(local.lifetime, normalizeBucket(remote.lifetime)),
      claimedTxIds: Array.from(
        new Set([
          ...local.claimedTxIds,
          ...(Array.isArray(remote.claimedTxIds)
            ? remote.claimedTxIds.filter((x): x is string => typeof x === 'string')
            : []),
        ])
      ).slice(-300),
      updatedAt: new Date().toISOString(),
    };
    saveGameTaskProgress(uid, merged);
    return merged;
  } catch {
    return local;
  }
}

/**
 * Updates game-task progress strictly from verified real gameplay events.
 * Opening a game modal or clicking a task card NEVER calls this.
 */
export function recordGameTaskEvent(
  uid: string | null | undefined,
  event: GameProgressEvent,
  now: Date = new Date()
): StoredGameTasksProgress {
  const current = loadGameTaskProgress(uid, now);
  const next: StoredGameTasksProgress = {
    ...current,
    daily: { ...current.daily },
    weekly: { ...current.weekly },
    lifetime: { ...current.lifetime },
    updatedAt: new Date().toISOString(),
  };

  const inc = (key: keyof MetricBucket, delta: number) => {
    const clean = Math.max(0, Math.floor(delta));
    if (clean <= 0) return;
    next.daily[key] += clean;
    next.weekly[key] += clean;
    next.lifetime[key] += clean;
  };

  const maxMetric = (key: keyof MetricBucket, value: number) => {
    const clean = Math.max(0, Math.floor(value));
    if (clean <= 0) return;
    next.daily[key] = Math.max(next.daily[key], clean);
    next.weekly[key] = Math.max(next.weekly[key], clean);
    next.lifetime[key] = Math.max(next.lifetime[key], clean);
  };

  switch (event.gameId) {
    case 'ludo':
      if (event.type === 'capture') inc('ludo_captures', 1);
      if (event.type === 'win') inc('ludo_wins', 1);
      break;
    case 'block_blast':
      if (event.linesCleared > 0) inc('block_lines', event.linesCleared);
      if (event.score > 0) maxMetric('block_best_score', event.score);
      break;
    case 'messy_room':
      inc('messy_levels', 1);
      if (event.stars >= 3) inc('messy_three_stars', 1);
      break;
    case 'cannon_blast':
      inc('cannon_levels', 1);
      if (event.score > 0) maxMetric('cannon_best_score', event.score);
      break;
    case 'garden_match':
      inc('garden_rounds', 1);
      if (event.score > 0) maxMetric('garden_best_score', event.score);
      break;
    case 'animal_puzzle':
      inc('animal_puzzles', 1);
      break;
    case 'rainbow_memory':
      if (event.round > 0) maxMetric('memory_max_round', event.round);
      break;
    case 'lucky_wheel':
      inc('wheel_spins', 1);
      break;
    case 'treasure_maze':
      if (event.type === 'coin_collected') inc('maze_coins', event.count ?? 1);
      if (event.type === 'gem_collected') inc('maze_gems', event.count ?? 1);
      if (event.type === 'key_collected') inc('maze_keys', event.count ?? 1);
      if (event.type === 'door_unlocked') inc('maze_doors_unlocked', event.count ?? 1);
      if (event.type === 'chest_unlocked') inc('maze_chests', event.count ?? 1);
      if (event.type === 'maze_completed') {
        inc('maze_completed', 1);
        if (event.levelNumber > 0) maxMetric('maze_highest_level', event.levelNumber);
        if (event.isDaily) inc('maze_daily_completed', 1);
      }
      break;
  }

  saveGameTaskProgress(uid, next);
  if (uid && uid !== 'local' && uid !== 'guest') {
    void persistGameTaskProgressToCloud(uid, next);
  }
  return next;
}

export function getPeriodKeyForTask(task: GameTaskDefinition, now: Date = new Date()): string {
  if (task.cadence === 'daily') return getLocalDateKey(now);
  if (task.cadence === 'weekly') return getLocalWeekKey(now);
  return 'milestone';
}

export function getDeterministicGameTaskTxId(task: GameTaskDefinition, now: Date = new Date()): string {
  const periodKey = getPeriodKeyForTask(task, now);
  return `game_task_${task.id}_${periodKey}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

function getMetricValueForTask(task: GameTaskDefinition, progress: StoredGameTasksProgress): number {
  switch (task.aggregation) {
    case 'daily_count':
    case 'daily_max':
      return progress.daily[task.metricKey] || 0;
    case 'weekly_count':
      return progress.weekly[task.metricKey] || 0;
    case 'lifetime_count':
    case 'lifetime_max':
      return progress.lifetime[task.metricKey] || 0;
  }
}

export function buildUnifiedGameTasks(params: {
  uid?: string | null;
  ledgerEntries: PointsLedgerEntry[];
  seniorMode?: boolean;
  now?: Date;
}): GameTaskItem[] {
  const { uid, ledgerEntries, seniorMode = false, now = new Date() } = params;
  const progress = loadGameTaskProgress(uid, now);
  const todayKey = getLocalDateKey(now);
  const weekKey = getLocalWeekKey(now);

  const ledgerByTxId = new Map<string, PointsLedgerEntry>();
  for (const entry of ledgerEntries) {
    if (entry?.txId && !ledgerByTxId.has(entry.txId)) {
      ledgerByTxId.set(entry.txId, entry);
    }
  }

  return GAME_TASK_DEFINITIONS.map((def) => {
    const game = GAME_CATALOG[def.gameId];
    const periodKey = getPeriodKeyForTask(def, now);
    const txId = getDeterministicGameTaskTxId(def, now);
    const rawValue = getMetricValueForTask(def, progress);
    const currentProgress = Math.min(def.target, Math.max(0, rawValue));

    const matchingLedger = ledgerByTxId.get(txId) || ledgerEntries.find((entry) => {
      if (!entry?.txId) return false;
      if (entry.txId === txId) return true;
      if (entry.activityRef !== `game_task_${def.id}`) return false;
      if (def.cadence === 'daily') return getLocalDateKeyFromIso(entry.createdAt) === todayKey;
      if (def.cadence === 'weekly') return getLocalWeekKeyFromIso(entry.createdAt) === weekKey;
      return true;
    });

    let status: GameTaskStatus = 'in_progress';
    if (matchingLedger?.status === 'pending_sync') {
      status = 'pending_verification';
    } else if (
      matchingLedger ||
      progress.claimedTxIds.includes(txId)
    ) {
      status = 'claimed';
    } else if (currentProgress >= def.target) {
      status = 'ready_to_claim';
    }

    return {
      id: def.id,
      gameId: def.gameId,
      gameName: seniorMode ? game.nameUr : game.name,
      gameEmoji: game.emoji,
      cadence: def.cadence,
      isNew: Boolean(def.isNew),
      title: seniorMode ? def.titleUr : def.title,
      instructions: seniorMode ? def.instructionsUr : def.instructions,
      currentProgress: status === 'claimed' ? def.target : currentProgress,
      targetProgress: def.target,
      rewardPoints: def.rewardPoints,
      periodKey,
      deterministicTxId: txId,
      status,
      supportsBonusAd: def.supportsBonusAd,
    };
  });
}

/**
 * Claims a game task reward strictly through the central Points Ledger,
 * rejecting any attempt where real gameplay progress has not reached target.
 */
export async function claimGameTaskReward(params: {
  uid?: string | null;
  taskId: string;
  email?: string | null;
  displayName?: string | null;
  streakDays?: number;
  now?: Date;
}): Promise<AtomicTxResult> {
  const { uid, taskId, email, displayName, streakDays = 0, now = new Date() } = params;
  const def = GAME_TASK_DEFINITIONS.find((t) => t.id === taskId);
  if (!def) {
    return {
      status: 'rejected',
      txId: `unknown_${taskId}`,
      balance: 0,
      totalEarned: 0,
      reason: 'Unknown game task.',
    };
  }

  const txId = getDeterministicGameTaskTxId(def, now);
  const progress = loadGameTaskProgress(uid, now);
  const currentProgress = getMetricValueForTask(def, progress);

  if (progress.claimedTxIds.includes(txId)) {
    return {
      status: 'duplicate',
      txId,
      balance: 0,
      totalEarned: 0,
      reason: 'This game task reward has already been claimed for the current period.',
    };
  }

  if (currentProgress < def.target) {
    return {
      status: 'rejected',
      txId,
      balance: 0,
      totalEarned: 0,
      reason: `Complete ${def.target - currentProgress} more in ${GAME_CATALOG[def.gameId].name} before claiming.`,
    };
  }

  const res = await commitTaskRewardPoints({
    uid: uid || undefined,
    txId,
    pointsDelta: def.rewardPoints,
    reason: `${GAME_CATALOG[def.gameId].name}: ${def.title}`,
    activityRef: `game_task_${def.id}`,
    email,
    displayName,
    streakDays,
  });

  if (res.status === 'committed' || res.status === 'duplicate') {
    const latest = loadGameTaskProgress(uid, now);
    if (!latest.claimedTxIds.includes(txId)) {
      latest.claimedTxIds = [...latest.claimedTxIds, txId].slice(-300);
      latest.updatedAt = new Date().toISOString();
      saveGameTaskProgress(uid, latest);
      if (uid && uid !== 'local' && uid !== 'guest') {
        void persistGameTaskProgressToCloud(uid, latest);
      }
    }
  }

  return res;
}
