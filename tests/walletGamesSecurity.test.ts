import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mock minimal browser localStorage & navigator when running in Node tsx
const memoryStorage = new Map<string, string>();
const mockLocalStorage = {
  getItem: (k: string) => memoryStorage.get(k) ?? null,
  setItem: (k: string, v: string) => {
    memoryStorage.set(k, String(v));
  },
  removeItem: (k: string) => {
    memoryStorage.delete(k);
  },
  clear: () => memoryStorage.clear(),
};

if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = globalThis;
}
if (typeof (globalThis as any).localStorage === 'undefined') {
  (globalThis as any).localStorage = mockLocalStorage;
}
if (typeof (globalThis as any).navigator === 'undefined') {
  (globalThis as any).navigator = { onLine: true, language: 'en-US', userAgent: 'node-test' };
}

import {
  MIN_WITHDRAW_USD,
  MIN_POINTS_PER_DOLLAR,
  MAX_POINTS_PER_DOLLAR,
  clampPointsPerDollar,
  pointsToUsd,
  usdToPoints,
  DAILY_MAX_POINTS,
} from '../src/config/paymentConfig';
import { calculatePayoutFee } from '../src/services/monthlyPoolService';
import { generatePointsTxId, sanitizeTxId } from '../src/services/pointsLedgerService';
import { maskAccountDetails } from '../src/services/firestoreService';
import {
  BOARD_SIZE,
  createEmptyBoard,
  createTrayBlockFromDef,
  BLOCK_SHAPES,
  placeShapeOnBoard,
  hasAnyValidMove,
  validateRescueArea,
  applyRescueAreaClear,
} from '../src/services/blockBlastEngine';
import {
  createCannonWorld,
  setCannonAimAngle,
  computeTrajectoryPreview,
  shootCannonBall,
  stepCannonWorld,
  grantExtraCannonBalls,
  MIN_AIM_ANGLE_DEG,
  MAX_AIM_ANGLE_DEG,
} from '../src/services/cannonPhysicsEngine';
import {
  initializeLevelPlayState,
  peekOccluderInRoom,
  tapRoomObject,
  applyHintPowerUp,
  applyExtraSlotPowerUp,
} from '../src/services/messyRoomEngine';
import {
  createInitialLudoMatch,
  beginDiceRoll,
  applyDiceRoll,
  applyTokenMove,
  chooseBestBotToken,
} from '../src/services/ludoEngine';

async function runTests() {
  console.log('Running JoyEarn Wallet, Security & Real Game Engines Test Suite...');

  // 1. Payment Config & Payout Fee Math (fixed 10,000 pts = $1.00 USD; retired /1000 blocked)
  assert.equal(MIN_WITHDRAW_USD, 100);
  assert.equal(DAILY_MAX_POINTS, 2500);
  assert.equal(MIN_POINTS_PER_DOLLAR, 10000);
  assert.equal(MAX_POINTS_PER_DOLLAR, 10000);
  assert.equal(clampPointsPerDollar(1000), 10000);
  assert.equal(clampPointsPerDollar(8000), 10000);
  assert.equal(clampPointsPerDollar(50000), 10000);
  assert.equal(pointsToUsd(10000, 10000), 1);
  assert.equal(usdToPoints(100, 10000), 1000000);

  const fee = calculatePayoutFee(100);
  assert.equal(fee.gross, 100);
  assert.equal(fee.feePercent, 2);
  assert.equal(fee.feeAmount, 2);
  assert.equal(fee.netAmount, 98);

  // 2. Account Masking & Points Ledger ID Hygiene
  assert.equal(maskAccountDetails('Easypaisa', '03001234567'), '0300****567');
  assert.equal(maskAccountDetails('PayPal', 'learner@example.com'), 'le***r@example.com');
  const txId = generatePointsTxId('quiz:unit 1', '2026-11-25');
  assert.ok(txId.startsWith('ptx_2026-11-25_quiz_unit_1_'));
  assert.equal(sanitizeTxId('a/b c@d'), 'a_b_c_d');

  // 3. Static Source Audit: Zero fake ad countdowns, fake IAP minting, or retired /1000 math
  const root = process.cwd();
  const walletModalSrc = fs.readFileSync(path.join(root, 'src/components/WalletModal.tsx'), 'utf8');
  const walletPageSrc = fs.readFileSync(path.join(root, 'src/components/WalletPage.tsx'), 'utf8');
  const firestoreSrc = fs.readFileSync(path.join(root, 'src/services/firestoreService.ts'), 'utf8');

  assert.ok(!walletModalSrc.includes('simulatedAdPlaying'), 'WalletModal must not contain fake simulated ad playback');
  assert.ok(!walletModalSrc.includes('handleSimulatePurchase'), 'WalletModal must not grant unverified free IAP purchases');
  assert.ok(
    !walletModalSrc.includes('Watched Rewarded Family Partner Ad'),
    'WalletModal must not award wallet points for ads'
  );
  assert.ok(!walletPageSrc.includes('simulatedAdPlaying'), 'WalletPage must not retain fake simulated ad effect');
  assert.ok(!firestoreSrc.includes('/ 1000'), 'firestoreService must not use retired / 1000 points-to-USD math');

  // 4. Block Blast Engine (placement, line clear, combo, game-over, rescue)
  let board = createEmptyBoard();
  for (let c = 0; c < BOARD_SIZE - 1; c++) {
    board[0][c] = 'turquoise';
  }
  const singleGem = createTrayBlockFromDef(BLOCK_SHAPES[0], '_test');
  const placement = placeShapeOnBoard(board, singleGem, 0, BOARD_SIZE - 1, 0);
  assert.equal(placement.valid, true);
  assert.deepEqual(placement.clearedRows, [0]);
  assert.equal(placement.totalLinesCleared, 1);
  assert.ok(placement.pointsEarned > 100);
  board = placement.nextBoard;

  // Reject out-of-bounds & colliding placement
  const h5 = createTrayBlockFromDef(BLOCK_SHAPES.find((b) => b.id === 'h_5')!, '_h5');
  assert.equal(placeShapeOnBoard(board, h5, 0, 5, 0).valid, false, 'Out-of-bounds placement must fail');

  // Full board has no valid moves & rescue clears 3x3 region
  const fullBoard = Array.from({ length: BOARD_SIZE }, () => Array.from({ length: BOARD_SIZE }, () => 'cyan' as const));
  assert.equal(hasAnyValidMove(fullBoard, [singleGem]), false, 'Full board must detect game over');
  assert.equal(validateRescueArea(fullBoard, 2, 2).valid, true);
  const rescued = applyRescueAreaClear(fullBoard, 2, 2);
  assert.equal(rescued.clearedCells.length, 9);
  assert.equal(hasAnyValidMove(rescued.nextBoard, rescued.newTray), true, 'Rescue must restore playable moves');

  // 5. Cannon Blast 3D Matter.js Physics Engine
  const cannonWorld = createCannonWorld(1);
  assert.equal(cannonWorld.status, 'playing');
  assert.ok(cannonWorld.blocks.length > 0 && cannonWorld.targetsTotal > 0);
  setCannonAimAngle(cannonWorld, 999);
  assert.equal(cannonWorld.aimAngleDeg, MAX_AIM_ANGLE_DEG);
  setCannonAimAngle(cannonWorld, -999);
  assert.equal(cannonWorld.aimAngleDeg, MIN_AIM_ANGLE_DEG);
  setCannonAimAngle(cannonWorld, 12);

  const trajectory = computeTrajectoryPreview(cannonWorld, 10);
  assert.ok(trajectory.length > 0, 'Trajectory preview must compute ballistic points');

  const initialBalls = cannonWorld.ballsRemaining;
  const fired = shootCannonBall(cannonWorld);
  assert.equal(fired, true, 'Cannon must fire Matter.js rigid-body projectile');
  assert.equal(cannonWorld.ballsRemaining, initialBalls - 1);
  assert.equal(cannonWorld.balls.length, 1);

  const startPos = { ...cannonWorld.balls[0].body.position };
  const statsAfterSteps = stepCannonWorld(cannonWorld, 16.67);
  assert.ok(cannonWorld.simTimeMs > 0);
  assert.equal(statsAfterSteps.levelNumber, 1);
  if (cannonWorld.balls[0]) {
    assert.notEqual(
      cannonWorld.balls[0].body.position.y,
      startPos.y,
      'Projectile body must move under Matter.js physics step'
    );
  }

  cannonWorld.ballsRemaining = 0;
  cannonWorld.status = 'lost_out_of_balls';
  grantExtraCannonBalls(cannonWorld, 3);
  assert.equal(cannonWorld.ballsRemaining, 3);
  assert.equal(cannonWorld.status, 'playing');

  // 6. Messy Room: Find & Sort Engine
  let messy = initializeLevelPlayState(1);
  assert.equal(messy.status, 'playing');
  const occ = messy.occluders[0];
  if (occ) {
    messy = peekOccluderInRoom(messy, occ.id);
    assert.ok(messy.peekedOccluderIds.includes(occ.id));
  }
  const hintRes = applyHintPowerUp(messy);
  assert.equal(hintRes.applied, true);
  assert.ok(hintRes.nextState.highlightedObjectId);
  messy = hintRes.nextState;

  const targetObj = messy.objects.find((o) => o.objectId === messy.highlightedObjectId)!;
  const tapRes = tapRoomObject(messy, targetObj.objectId);
  assert.equal(tapRes.accepted, true);
  assert.ok(tapRes.pointsGained >= 50);
  const dupTap = tapRoomObject(tapRes.nextState, targetObj.objectId);
  assert.equal(dupTap.accepted, false);
  assert.equal(dupTap.reason, 'duplicate_ignored');

  const expanded = applyExtraSlotPowerUp({ ...tapRes.nextState, status: 'lost_slots_full' });
  assert.equal(expanded.applied, true);
  assert.equal(expanded.nextState.maxSlots, 8);
  assert.equal(expanded.nextState.status, 'playing');

  // 7. Ludo King Engine
  let ludo = createInitialLudoMatch({
    gameMode: 'bot',
    playerCount: 2,
    targetTokensToWin: 2,
    seniorMode: false,
  });
  assert.equal(ludo.turnPhase, 'awaiting_roll');
  const rollStart = beginDiceRoll(ludo);
  assert.equal(rollStart.accepted, true);
  assert.equal(rollStart.state.turnPhase, 'rolling');

  const rolledSix = applyDiceRoll(rollStart.state, 6);
  assert.equal(rolledSix.accepted, true);
  assert.equal(rolledSix.validMoves.length, 4, 'All 4 yard tokens can enter play on rolling 6');
  const botChoice = chooseBestBotToken(rolledSix.state);
  assert.ok(botChoice !== null);

  const movedOut = applyTokenMove(rolledSix.state, botChoice!);
  assert.equal(movedOut.accepted, true);
  assert.equal(movedOut.bonusTurnAwarded, true, 'Rolling 6 awards bonus roll');
  assert.equal(movedOut.state.players[0].tokens[botChoice!].step, 0);

  // Three consecutive sixes forfeits turn
  const twoSixesState = {
    ...ludo,
    turnPhase: 'rolling' as const,
    consecutiveSixes: 2,
  };
  const thirdSix = applyDiceRoll(twoSixesState, 6);
  assert.equal(thirdSix.forfeitedByThreeSixes, true);
  assert.equal(thirdSix.state.turnPhase, 'transitioning');

  console.log('ALL JOYEARN WALLET, SECURITY & REAL GAME ENGINE TESTS PASSED');
}

void runTests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
