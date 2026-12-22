import { t as ALL_QUIZZES } from "./data-quizzes-CTqKu4z1.js";
import { t as getDaysSinceRotationStart } from "./data-videos-D0VzAOkh.js";
import { vt as getTodayDateString } from "./index-BC1qT_OT.js";
// src/services/dailyQuizService.ts
function createPRNG(seed) {
	return function() {
		let t = seed += 1831565813;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function dateToSeed(dateStr) {
	let hash = 0;
	for (let i = 0; i < dateStr.length; i++) {
		hash = (hash << 5) - hash + dateStr.charCodeAt(i);
		hash |= 0;
	}
	return Math.abs(hash);
}
function normalizeQuizDifficulty(diff) {
	const normalized = (diff || "beginner").trim().toLowerCase();
	if (normalized === "intermediate" || normalized === "medium") return "Intermediate";
	if (normalized === "advanced" || normalized === "hard") return "Advanced";
	return "Beginner";
}
function getCorrectOptionIndex(quiz) {
	if (typeof quiz.correctAnswer === "number") return quiz.correctAnswer;
	if (typeof quiz.correctIndex === "number") return quiz.correctIndex;
	return 0;
}
/**
* Randomly shuffles the 4 options of a quiz question so that the correct answer is randomized.
*/
function shuffleQuizOptions(quiz, randomSeed) {
	const indices = [
		0,
		1,
		2,
		3
	];
	const rand = randomSeed !== void 0 ? createPRNG(randomSeed) : Math.random;
	for (let i = indices.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[indices[i], indices[j]] = [indices[j], indices[i]];
	}
	const shuffledOptions = indices.map((idx) => quiz.options[idx]);
	const correctVal = quiz.correctAnswer !== void 0 ? quiz.correctAnswer : quiz.correctIndex ?? 0;
	const newCorrectAnswer = indices.indexOf(correctVal);
	const resolvedCorrect = newCorrectAnswer >= 0 ? newCorrectAnswer : 0;
	return {
		...quiz,
		options: shuffledOptions,
		correctAnswer: resolvedCorrect,
		correctIndex: resolvedCorrect,
		originalCorrectAnswerIndex: correctVal
	};
}
/**
* Marks today's daily quiz as completed and persists record to history
*/
function markDailyQuizCompletedToday(score) {
	if (typeof window === "undefined") return;
	try {
		const today = getTodayDateString();
		localStorage.setItem(`joyearn_daily_quiz_completed_${today}`, "true");
		localStorage.setItem(`joyearn_daily_quiz_score_${today}`, String(score));
		const history = getDailyQuizHistory();
		const existingIndex = history.findIndex((h) => h.date === today);
		const newRecord = {
			date: today,
			score,
			totalQuestions: 5,
			completedAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		if (existingIndex >= 0) history[existingIndex] = newRecord;
		else history.unshift(newRecord);
		localStorage.setItem("joyearn_daily_quiz_history_records", JSON.stringify(history.slice(0, 180)));
		const currentCount = parseInt(localStorage.getItem("joyearn_completed_quizzes_count") || "0", 10);
		localStorage.setItem("joyearn_completed_quizzes_count", String(currentCount + 1));
	} catch {}
}
/**
* Returns today's score if completed, or null
*/
function getTodayDailyQuizScore() {
	if (typeof window === "undefined") return null;
	try {
		const today = getTodayDateString();
		const val = localStorage.getItem(`joyearn_daily_quiz_score_${today}`);
		return val !== null ? parseInt(val, 10) : null;
	} catch {
		return null;
	}
}
/**
* Returns full historical daily quiz scores
*/
function getDailyQuizHistory() {
	if (typeof window === "undefined") return [];
	try {
		const raw = localStorage.getItem("joyearn_daily_quiz_history_records");
		return raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
}
/**
* Gets 5 deterministic, non-repeating family-friendly questions for today's date
* Based on ROTATION_START_DATE, cycling across the 1,000-question bank without repetition for 200 days (6+ months).
*/
function getDailyQuizForToday(allQuizzes = ALL_QUIZZES) {
	const daysElapsed = getDaysSinceRotationStart();
	const safeBank = allQuizzes && allQuizzes.length >= 5 ? allQuizzes : ALL_QUIZZES;
	const totalDays = Math.floor(safeBank.length / 5);
	const startIndex = (totalDays > 0 ? daysElapsed % totalDays : 0) * 5;
	let selectedQuestions = safeBank.slice(startIndex, startIndex + 5);
	if (selectedQuestions.length < 5) selectedQuestions = safeBank.slice(0, 5);
	const seed = dateToSeed(getTodayDateString());
	return selectedQuestions.map((q, idx) => shuffleQuizOptions(q, seed + idx * 7919));
}
/**
* Calculates time remaining until next midnight (in hours, minutes, seconds)
*/
function getTimeUntilMidnight() {
	const now = /* @__PURE__ */ new Date();
	const midnight = new Date(now);
	midnight.setHours(24, 0, 0, 0);
	const diffMs = midnight.getTime() - now.getTime();
	const totalSeconds = Math.max(0, Math.floor(diffMs / 1e3));
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor(totalSeconds % 3600 / 60);
	const seconds = totalSeconds % 60;
	return {
		hours,
		minutes,
		seconds,
		formatted: `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
	};
}
export { markDailyQuizCompletedToday as a, getTodayDailyQuizScore as i, getDailyQuizForToday as n, normalizeQuizDifficulty as o, getTimeUntilMidnight as r, getCorrectOptionIndex as t };
