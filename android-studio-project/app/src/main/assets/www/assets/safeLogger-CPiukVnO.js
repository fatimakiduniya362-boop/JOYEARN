// src/utils/safeLogger.ts
var EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
var BEARER_REGEX = /\bBearer\s+[A-Za-z0-9._~+/=-]+/gi;
var API_KEY_REGEX = /\b(?:AIza[0-9A-Za-z\-_]{20,}|sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{16,})\b/g;
var ADMOB_ID_REGEX = /\bca-app-pub-\d{10,}~?\d*\b/g;
var ADMOB_UNIT_REGEX = /\bca-app-pub-\d{10,}\/\d{6,}\b/g;
var PHONE_REGEX = /\b(?:\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){9,13}\b/g;
var USER_PATH_UID_REGEX = /(\busers\/)([A-Za-z0-9_-]{6,})/g;
var SENSITIVE_KEY_PATTERN = /secret|token|apikey|api_key|password|passwd|auth|bearer|credential|email|phone|account|iban|card|balance|usd|dollar|cash|pin|otp|signature|private|displayname|username|user_name|userid|user_uid|^uid$/i;
function redactSensitiveText(input) {
	return String(input || "").replace(BEARER_REGEX, "Bearer [REDACTED]").replace(API_KEY_REGEX, "[REDACTED_KEY]").replace(ADMOB_UNIT_REGEX, "ca-app-pub-[REDACTED_UNIT]").replace(ADMOB_ID_REGEX, "ca-app-pub-[REDACTED_APP]").replace(EMAIL_REGEX, "[REDACTED_EMAIL]").replace(USER_PATH_UID_REGEX, "$1[REDACTED_UID]").replace(PHONE_REGEX, (match) => match.replace(/\D/g, "").length >= 10 ? "[REDACTED_NUMBER]" : match).slice(0, 400);
}
var SAFE_PROJECT_ID_REGEX = /^[a-z][a-z0-9-]{4,29}$/;
function sanitizeLogMeta(meta) {
	if (!meta || typeof meta !== "object") return void 0;
	const clean = {};
	for (const [key, value] of Object.entries(meta)) {
		if (key === "authState" && (value === "authenticated" || value === "unauthenticated")) {
			clean[key] = value;
			continue;
		}
		if (key === "projectId" && typeof value === "string" && SAFE_PROJECT_ID_REGEX.test(value)) {
			clean[key] = value;
			continue;
		}
		if (SENSITIVE_KEY_PATTERN.test(key)) {
			clean[key] = "[REDACTED]";
			continue;
		}
		if (typeof value === "string") clean[key] = redactSensitiveText(value);
		else if (typeof value === "number" || typeof value === "boolean" || value === null) clean[key] = value;
		else if (Array.isArray(value)) clean[key] = `[Array(${value.length})]`;
		else if (value instanceof Error) clean[key] = redactSensitiveText(value.message);
		else if (typeof value === "object") clean[key] = "[Object]";
	}
	return clean;
}
function safeLog(domain, level, message, meta) {
	const prefix = `[JoyEarn:${domain}]`;
	const cleanMsg = redactSensitiveText(message);
	const cleanMeta = sanitizeLogMeta(meta);
	if (level === "error") {
		if (cleanMeta) console.error(prefix, cleanMsg, cleanMeta);
		else console.error(prefix, cleanMsg);
	} else if (level === "warn") {
		if (cleanMeta) console.warn(prefix, cleanMsg, cleanMeta);
		else console.warn(prefix, cleanMsg);
	} else if (cleanMeta) console.info(prefix, cleanMsg, cleanMeta);
	else console.info(prefix, cleanMsg);
}
export { safeLog as n, sanitizeLogMeta as r, redactSensitiveText as t };
