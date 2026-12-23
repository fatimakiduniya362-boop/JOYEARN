import { F as getLocalDateKey, o as getFirestoreDB } from "./firestoreService-BqE8LJ33.js";
import { d as getSponsorPackageByName } from "./data-content-Bg0Fh9HE.js";
import { C as serverTimestamp, a as getDocs, d as query, g as where, h as updateDoc, n as deleteDoc, p as setDoc, r as getDoc, v as collection, y as doc } from "./vendor-firebase-aozOg_fo.js";
// src/services/sponsorAdsService.ts
var LOCAL_STORAGE_KEY = "joyearn_sponsor_ads_cache";
var LOCAL_STORAGE_TIME_KEY = "joyearn_sponsor_ads_cache_time";
var LOCAL_STORAGE_REQUESTS_KEY = "joyearn_sponsor_requests_cache";
var DEFAULT_SPONSOR_ADS = [];
/**
* Checks if a sponsor ad is currently qualified to run.
* Rules:
* 1. Must be marked active (isActive === true)
* 2. Paid status must not be 'no'
* 3. Destination link must be http:// or https://
* 4. Must be within schedule window (startDate <= today <= endDate)
* 5. Automatically stops once delivered impressions reach target reach
*/
function isSponsorAdRunning(ad) {
	if (!ad.isActive) return false;
	if (ad.paid && ad.paid === "no") return false;
	const link = ad.destinationLink || ad.targetUrl || "";
	if (link && !link.startsWith("https://") && !link.startsWith("http://")) return false;
	const todayStr = getLocalDateKey();
	if (ad.startDate && ad.startDate > todayStr) return false;
	if (ad.endDate && ad.endDate < todayStr) return false;
	const deliveredImpressions = ad.impressions || 0;
	const targetReach = ad.targetReach !== void 0 && ad.targetReach > 0 ? ad.targetReach : ad.packageImpressions || (ad.package ? getSponsorPackageByName(ad.package)?.impressions : 0) || 0;
	if (targetReach > 0 && deliveredImpressions >= targetReach) return false;
	return true;
}
async function loadActiveSponsorAds(forceRefresh = false) {
	const now = Date.now();
	if (!forceRefresh) try {
		if (now - parseInt(localStorage.getItem(LOCAL_STORAGE_TIME_KEY) || "0", 10) < 36e5) {
			const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
			if (saved) {
				const filtered = JSON.parse(saved).filter((a) => isSponsorAdRunning(a));
				if (filtered.length > 0) return filtered;
			}
		}
	} catch {}
	const db = getFirestoreDB();
	if (db) try {
		const colRef = collection(db, "sponsor_ads");
		const q = query(colRef, where("isActive", "==", true));
		const snap = await getDocs(q);
		const list = [];
		snap.forEach((d) => {
			const data = d.data();
			if (isSponsorAdRunning(data)) list.push(data);
		});
		if (list.length > 0) {
			localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
			localStorage.setItem(LOCAL_STORAGE_TIME_KEY, String(now));
			return list;
		}
	} catch (e) {
		console.warn("Firestore active sponsor ads query error, using local:", e);
	}
	try {
		const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
		if (saved) {
			const filtered = JSON.parse(saved).filter((a) => isSponsorAdRunning(a));
			if (filtered.length > 0) return filtered;
		}
	} catch {}
	return DEFAULT_SPONSOR_ADS.filter((a) => isSponsorAdRunning(a));
}
async function loadAllSponsorAdsForAdmin() {
	const db = getFirestoreDB();
	if (db) try {
		const colRef = collection(db, "sponsor_ads");
		const snap = await getDocs(colRef);
		const list = [];
		snap.forEach((d) => {
			list.push(d.data());
		});
		if (list.length > 0) {
			list.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
			return list;
		}
	} catch (e) {
		console.warn("Firestore admin sponsor ads query error:", e);
	}
	try {
		const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
		if (saved) {
			const parsed = JSON.parse(saved);
			if (parsed.length > 0) return parsed;
		}
	} catch {}
	return DEFAULT_SPONSOR_ADS;
}
async function createSponsorAd(adData) {
	const newId = "sp_ad_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
	const newAd = {
		...adData,
		id: newId,
		impressions: 0,
		clicks: 0,
		createdAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	try {
		const updated = [newAd, ...(await loadAllSponsorAdsForAdmin()).filter((a) => a.id !== newId)];
		localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
	} catch {}
	const db = getFirestoreDB();
	if (db) try {
		await setDoc(doc(db, "sponsor_ads", newId), newAd);
	} catch (e) {
		console.warn("Error saving sponsor ad in Firestore:", e);
	}
	return newAd;
}
async function updateSponsorAd(id, updates) {
	try {
		const updated = (await loadAllSponsorAdsForAdmin()).map((a) => a.id === id ? {
			...a,
			...updates
		} : a);
		localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
	} catch {}
	const db = getFirestoreDB();
	if (db) try {
		await updateDoc(doc(db, "sponsor_ads", id), updates);
		return true;
	} catch (e) {
		console.warn("Error updating sponsor ad in Firestore:", e);
	}
	return true;
}
async function deleteSponsorAd(id) {
	try {
		const updated = (await loadAllSponsorAdsForAdmin()).filter((a) => a.id !== id);
		localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
	} catch {}
	const db = getFirestoreDB();
	if (db) try {
		await deleteDoc(doc(db, "sponsor_ads", id));
		return true;
	} catch (e) {
		console.warn("Error deleting sponsor ad in Firestore:", e);
	}
	return true;
}
var PENDING_METRICS_KEY = "joyearn_pending_ad_metrics";
function getPendingMetrics() {
	try {
		return JSON.parse(localStorage.getItem(PENDING_METRICS_KEY) || "{}");
	} catch {
		return {};
	}
}
function savePendingMetrics(metrics) {
	try {
		localStorage.setItem(PENDING_METRICS_KEY, JSON.stringify(metrics));
	} catch {}
}
/**
* Sends all accumulated local impressions and clicks in one batched increment
*/
async function flushPendingAdMetrics() {
	const metrics = getPendingMetrics();
	const adIds = Object.keys(metrics);
	if (adIds.length === 0) return;
	localStorage.removeItem(PENDING_METRICS_KEY);
	const db = getFirestoreDB();
	if (!db) return;
	try {
		for (const adId of adIds) {
			const data = metrics[adId];
			if (!data) continue;
			const docRef = doc(db, "sponsor_ads", adId);
			const snap = await getDoc(docRef);
			if (snap.exists()) {
				const curImpressions = snap.data()?.impressions || 0;
				const curClicks = snap.data()?.clicks || 0;
				await updateDoc(docRef, {
					impressions: curImpressions + (data.impressions || 0),
					clicks: curClicks + (data.clicks || 0)
				});
			}
		}
	} catch (err) {
		console.warn("Could not flush batched ad metrics to Firestore:", err);
		try {
			const current = getPendingMetrics();
			adIds.forEach((id) => {
				if (!current[id]) current[id] = {
					impressions: 0,
					clicks: 0
				};
				current[id].impressions += metrics[id].impressions;
				current[id].clicks += metrics[id].clicks;
			});
			savePendingMetrics(current);
		} catch {}
	}
}
if (typeof window !== "undefined") {
	window.addEventListener("beforeunload", () => {
		flushPendingAdMetrics();
	});
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "hidden") flushPendingAdMetrics();
	});
}
/**
* Records an ad impression locally, flushing in one batch every 25 impressions
*/
async function recordAdImpression(adId) {
	if (!adId) return;
	try {
		const updated = (await loadAllSponsorAdsForAdmin()).map((a) => a.id === adId ? {
			...a,
			impressions: (a.impressions || 0) + 1
		} : a);
		localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
	} catch {}
	const pending = getPendingMetrics();
	if (!pending[adId]) pending[adId] = {
		impressions: 0,
		clicks: 0
	};
	pending[adId].impressions += 1;
	savePendingMetrics(pending);
	if (Object.values(pending).reduce((sum, m) => sum + (m.impressions || 0), 0) >= 25) flushPendingAdMetrics();
}
/**
* Records an ad click locally
*/
async function recordAdClick(adId) {
	if (!adId) return;
	try {
		const updated = (await loadAllSponsorAdsForAdmin()).map((a) => a.id === adId ? {
			...a,
			clicks: (a.clicks || 0) + 1
		} : a);
		localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
	} catch {}
	const pending = getPendingMetrics();
	if (!pending[adId]) pending[adId] = {
		impressions: 0,
		clicks: 0
	};
	pending[adId].clicks += 1;
	savePendingMetrics(pending);
}
async function submitSponsorEnquiry(userId, data) {
	const docId = `${userId}_${getLocalDateKey()}`;
	const db = getFirestoreDB();
	const packageName = data.package || "Starter";
	const enquiryData = {
		id: docId,
		userId,
		businessName: data.businessName.trim(),
		websiteLink: data.websiteLink.trim(),
		email: data.email.trim(),
		phone: data.phone?.trim() || "",
		message: data.message.trim().slice(0, 1e3),
		package: packageName,
		status: "new",
		createdAt: serverTimestamp()
	};
	if (data.languageOption) enquiryData.languageOption = data.languageOption;
	if (db) {
		const docRef = doc(db, "sponsor_enquiries", docId);
		await setDoc(docRef, enquiryData);
	}
	try {
		const key = "joyearn_sponsor_enquiries_local";
		const filtered = JSON.parse(localStorage.getItem(key) || "[]").filter((e) => e.id !== docId);
		localStorage.setItem(key, JSON.stringify([{
			...enquiryData,
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		}, ...filtered]));
	} catch {}
	return {
		success: true,
		id: docId
	};
}
async function loadAllSponsorEnquiriesForAdmin() {
	const db = getFirestoreDB();
	if (db) try {
		const colRef = collection(db, "sponsor_enquiries");
		const snap = await getDocs(colRef);
		const list = [];
		snap.forEach((d) => {
			list.push({
				...d.data(),
				id: d.id
			});
		});
		list.sort((a, b) => {
			const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : new Date(a.createdAt || 0).getTime();
			return (b.createdAt?.toMillis ? b.createdAt.toMillis() : new Date(b.createdAt || 0).getTime()) - timeA;
		});
		if (list.length > 0) return list;
	} catch (e) {
		console.warn("Error loading sponsor enquiries from Firestore:", e);
	}
	try {
		return JSON.parse(localStorage.getItem("joyearn_sponsor_enquiries_local") || "[]");
	} catch {
		return [];
	}
}
async function markSponsorEnquiryContacted(enquiryId) {
	const db = getFirestoreDB();
	if (db) try {
		const docRef = doc(db, "sponsor_enquiries", enquiryId);
		await updateDoc(docRef, { status: "contacted" });
	} catch (e) {
		console.warn("Error updating sponsor enquiry status in Firestore:", e);
	}
	try {
		const key = "joyearn_sponsor_enquiries_local";
		const updated = JSON.parse(localStorage.getItem(key) || "[]").map((item) => item.id === enquiryId ? {
			...item,
			status: "contacted"
		} : item);
		localStorage.setItem(key, JSON.stringify(updated));
	} catch {}
	return true;
}
async function submitSponsorRequest(data) {
	const newId = "sp_req_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
	const newRequest = {
		...data,
		id: newId,
		status: "pending",
		submittedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	try {
		const existing = JSON.parse(localStorage.getItem(LOCAL_STORAGE_REQUESTS_KEY) || "[]");
		localStorage.setItem(LOCAL_STORAGE_REQUESTS_KEY, JSON.stringify([newRequest, ...existing]));
	} catch {}
	const db = getFirestoreDB();
	if (db) try {
		await setDoc(doc(db, "sponsor_requests", newId), newRequest);
	} catch (e) {
		console.warn("Error saving sponsor request to Firestore:", e);
	}
	return {
		success: true,
		id: newId
	};
}
async function loadAllSponsorRequestsForAdmin() {
	const db = getFirestoreDB();
	if (db) try {
		const colRef = collection(db, "sponsor_requests");
		const snap = await getDocs(colRef);
		const list = [];
		snap.forEach((d) => {
			list.push({
				...d.data(),
				id: d.id
			});
		});
		if (list.length > 0) {
			list.sort((a, b) => (b.submittedAt || "").localeCompare(a.submittedAt || ""));
			return list;
		}
	} catch (e) {
		console.warn("Error loading sponsor requests from Firestore:", e);
	}
	try {
		return JSON.parse(localStorage.getItem(LOCAL_STORAGE_REQUESTS_KEY) || "[]");
	} catch {
		return [];
	}
}
async function approveSponsorRequest(requestId, startDate, endDate, targetReach) {
	const db = getFirestoreDB();
	const all = await loadAllSponsorRequestsForAdmin();
	const req = all.find((r) => r.id === requestId);
	if (!req) return false;
	const updatedReq = {
		...req,
		status: "approved",
		startDate,
		endDate
	};
	try {
		const updatedAll = all.map((r) => r.id === requestId ? updatedReq : r);
		localStorage.setItem(LOCAL_STORAGE_REQUESTS_KEY, JSON.stringify(updatedAll));
	} catch {}
	if (db) try {
		await updateDoc(doc(db, "sponsor_requests", requestId), {
			status: "approved",
			startDate,
			endDate
		});
	} catch (e) {
		console.warn("Error updating sponsor request status in Firestore:", e);
	}
	await createSponsorAd({
		title: req.adTitle || req.businessName,
		sponsorName: req.businessName || req.name,
		shortText: `${req.businessName} - Official Verified Sponsor`,
		destinationLink: req.adLink,
		startDate,
		endDate,
		isActive: true,
		paid: "yes",
		amountPaid: req.packagePriceUSD,
		package: req.packageName,
		targetReach: targetReach || req.packageReach,
		imageUrl: "/icon.svg"
	});
	return true;
}
async function rejectSponsorRequest(requestId, reason) {
	const db = getFirestoreDB();
	const updatedAll = (await loadAllSponsorRequestsForAdmin()).map((r) => r.id === requestId ? {
		...r,
		status: "rejected",
		notes: reason
	} : r);
	try {
		localStorage.setItem(LOCAL_STORAGE_REQUESTS_KEY, JSON.stringify(updatedAll));
	} catch {}
	if (db) try {
		await updateDoc(doc(db, "sponsor_requests", requestId), {
			status: "rejected",
			notes: reason || ""
		});
	} catch (e) {
		console.warn("Error rejecting sponsor request in Firestore:", e);
	}
	return true;
}
export { loadActiveSponsorAds as a, loadAllSponsorRequestsForAdmin as c, recordAdImpression as d, rejectSponsorRequest as f, updateSponsorAd as h, isSponsorAdRunning as i, markSponsorEnquiryContacted as l, submitSponsorRequest as m, createSponsorAd as n, loadAllSponsorAdsForAdmin as o, submitSponsorEnquiry as p, deleteSponsorAd as r, loadAllSponsorEnquiriesForAdmin as s, approveSponsorRequest as t, recordAdClick as u };
