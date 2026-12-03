// ============================================================================
// 💰 JOYEARN PAYMENT & REWARDS CONFIGURATION (STRICT PRODUCTION INTEGRITY)
// ============================================================================

export const MIN_WITHDRAW_USD = 100;
export const MAX_WITHDRAW_USD_PER_REQUEST = 500;
export const MAX_WITHDRAWALS_PER_MONTH = 2;
export const MIN_ACCOUNT_AGE_DAYS = 7;
export const MIN_ACTIVE_DAYS_TO_WITHDRAW = 15;
export const PAYOUT_REVIEW_TEXT = 'up to 7 days';

// Fixed Production Conversion Rate for Existing Saved Balances:
// Ads NEVER grant cash, dollars, or withdrawable points (non-cash in-app perks only).
// Existing saved JoyPoints / USD balances remain preserved at 10,000 verified points = $1.00 USD.
export const ELIGIBLE_POINTS_PER_REWARDED_AD = 0;
export const MIN_POINTS_PER_DOLLAR = 10000;
export const MAX_POINTS_PER_DOLLAR = 10000;
export const DEFAULT_POINTS_PER_DOLLAR = 10000;
export const POINTS_PER_DOLLAR = DEFAULT_POINTS_PER_DOLLAR;
export const MIN_WITHDRAWAL_POINTS = MIN_WITHDRAW_USD * DEFAULT_POINTS_PER_DOLLAR; // 1,000,000 pts = $100.00
export const MAX_WITHDRAWAL_POINTS = MAX_WITHDRAW_USD_PER_REQUEST * DEFAULT_POINTS_PER_DOLLAR;

const POINTS_PER_DOLLAR_STORAGE_KEY = 'joyearn_points_per_dollar_config_v2';

export function clampPointsPerDollar(rate: number): number {
  if (typeof rate !== 'number' || !Number.isFinite(rate)) {
    return DEFAULT_POINTS_PER_DOLLAR;
  }
  const rounded = Math.round(rate);
  if (rounded < MIN_POINTS_PER_DOLLAR) return MIN_POINTS_PER_DOLLAR;
  if (rounded > MAX_POINTS_PER_DOLLAR) return MAX_POINTS_PER_DOLLAR;
  return rounded;
}

export function getConfiguredPointsPerDollar(): number {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(POINTS_PER_DOLLAR_STORAGE_KEY);
      if (raw) {
        const parsed = parseInt(raw, 10);
        if (!Number.isNaN(parsed)) {
          return clampPointsPerDollar(parsed);
        }
      }
    }
  } catch {}
  return DEFAULT_POINTS_PER_DOLLAR;
}

export function setConfiguredPointsPerDollar(rate: number): number {
  const clamped = clampPointsPerDollar(rate);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(POINTS_PER_DOLLAR_STORAGE_KEY, String(clamped));
    }
  } catch {}
  return clamped;
}

export function eligiblePointsToUsd(eligiblePoints: number, rate?: number): number {
  const activeRate = clampPointsPerDollar(rate ?? getConfiguredPointsPerDollar());
  if (typeof eligiblePoints !== 'number' || !Number.isFinite(eligiblePoints) || eligiblePoints <= 0) {
    return 0;
  }
  return Math.floor(eligiblePoints / activeRate);
}

export function pointsToUsd(points: number, rate?: number): number {
  const activeRate = clampPointsPerDollar(rate ?? getConfiguredPointsPerDollar());
  if (typeof points !== 'number' || !Number.isFinite(points) || points <= 0) return 0;
  return points / activeRate;
}

export function usdToPoints(usd: number, rate?: number): number {
  const activeRate = clampPointsPerDollar(rate ?? getConfiguredPointsPerDollar());
  if (typeof usd !== 'number' || !Number.isFinite(usd) || usd <= 0) return 0;
  return Math.round(usd * activeRate);
}

// Revenue & Pool Distribution
export const OWNER_PERCENT = 0;
export const USERS_PERCENT = 0;
export const RESERVE_PERCENT = 0;
export const MAX_POINT_VALUE_USD = 1 / DEFAULT_POINTS_PER_DOLLAR; // $0.0001 per eligible point
export const PAYOUT_FEE_PERCENT = 2; // Default 2% payout transfer fee
export const POOL_CARRY_OVER = true;

// Strict zero-automatic-bonus rules
export const WELCOME_BONUS_POINTS = 0; // No automatic welcome bonus points or cash
export const DAILY_MAX_POINTS = 2500; // Anti-cheat ceiling per day

// Accurate production reward notices
export const MANDATORY_REWARDS_NOTICE =
  'Rewarded Ads unlock optional non-cash in-app perks only (Quiz Hints, Extra Spins, Game Boosters) and grant 0 wallet points and $0.00 cash. Existing saved JoyPoints and approved USD balances remain protected; minimum withdrawal is $100.00 USD (10,000 verified points = $1.00 USD) subject to manual verification of EasyPaisa, JazzCash, Bank, or PayPal details.';

export const POOL_REVENUE_NOTICE =
  'Watching ads never mints wallet points or cash ($0.00). Payouts apply only to existing verified/approved balances ($100.00 USD minimum) after manual admin review.';

export const UNPUBLISHED_MONTH_NOTICE =
  'Rewarded Ads unlock non-cash in-app perks only. Existing saved user points and USD balances remain protected.';

export const PAYOUT_REVIEW_NOTICE =
  `Withdrawals are reviewed manually by admin and paid within ${PAYOUT_REVIEW_TEXT}.`;

export const CURRENT_DATA_VERSION = '2.5.0';
