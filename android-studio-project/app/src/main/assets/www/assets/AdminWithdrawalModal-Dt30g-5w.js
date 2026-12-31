import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { C as TriangleAlert, D as ToggleLeft, E as ToggleRight, G as ShieldCheck, Gn as ChartColumn, I as Sparkles, It as Layers, K as ShieldAlert, Nn as CircleCheck, Ot as Mail, Q as Save, Sn as Copy, T as Trash2, V as SlidersVertical, Vn as Check, X as Search, Xn as Building, Xt as Globe, Yn as Calendar, Zn as Building2, at as Play, cn as ExternalLink, ct as PenLine, et as RotateCcw, fn as Download, gn as Crown, hn as Database, hr as Activity, i as Wifi, it as Plus, jt as Lock, kn as CircleX, lt as Pause, nn as Film, on as Eye, or as Ban, ot as Phone, p as Users, pn as DollarSign, pr as ArrowDown, r as X, rt as Power, sr as BadgeCheck, st as Pen, t as Zap, tn as Flag, tt as RefreshCw, ur as ArrowUp, w as TrendingUp, wt as Megaphone, z as Smartphone, zt as Inbox } from "./vendor-ui-JvhZ-o4O.js";
import { $t as PRODUCTION_APP_ADS_URL, An as adminToggleCreatorVerification, At as ownerCampaignAction, Bt as uploadSponsorCreativeMedia, C as reviewOwnerTaskSubmission, Ct as fetchAllAdvertisersForOwner, D as updateOwnerTaskCampaign, E as updateOwnerDeletionRequest, Et as fetchModerationReportsForOwner, Ft as resolveModerationReportForOwner, Hn as fetchContentAppealsForOwner, Ht as getLocalFrequencyConfig, It as reviewAdvertiserAccountForOwner, Jn as getAdminReportedVlogs, Ln as deleteVlog, Lt as saveOwnerFrequencyConfig, Mn as approveVlog, Mt as ownerCreateOrUpdateAdvertiser, O as appSettingsService, Pn as blockCreatorGlobally, Qt as PRODUCTION_ADMOB_SSV_CALLBACK_URL, St as buildOwnerReadinessChecklist, Tn as updateSupportTicketForOwner, Tt as fetchLedgerEntriesForOwner, Un as fetchPlatformAnnouncements, Ut as getLocalTelemetryEvents, Wt as getMediationAdaptersStatus, Xt as ALL_AD_FORMATS, Yn as getApprovedVlogs, b as fetchOwnerDeletionRequests, bn as resolveOwnerUserSafetyReport, dt as openPlayStoreUpdate, en as adMobManager, ft as resetDismissedUpdateVersion, gt as PLAY_STORE_UPDATE_URL, hn as fetchOwnerUserSafetyReports, hr as rejectVlog, ht as APP_VERSION, jn as adminUpdateEntertainmentVlog, jt as ownerCreateDirectCampaign, kn as adminPublishAnnouncement, kt as fetchOwnerAuditLogs, mn as fetchOwnerSupportTickets, mt as APP_PACKAGE_ID, nn as soundService, pt as saveAppUpdateConfig, qn as getAdminPendingVlogs, qt as summarizeTelemetryEvents, tn as useHaptics, ut as checkForAppUpdate, v as createOwnerTaskCampaign, vr as resolveContentAppealForOwner, vt as getTodayDateString, wt as fetchAllCampaignsForOwner, x as fetchOwnerTaskOverview, xr as submitVlog, xt as addFinancialLedgerEntryForOwner } from "./index-D2afrcHf.js";
import { E as getSponsorPackageByName, j as mapEntertainmentCategoryToVlogCategory, k as FUNNY_ENTERTAINMENT_CATEGORIES, w as SPONSOR_PACKAGES } from "./data-content-CxnfXx5_.js";
import { n as apiFetch } from "./platformApiService-BzRCuguw.js";
import { A as computeMonthlyPoolMetrics, M as saveMonthlyNetRevenue, N as validatePayoutFromPool, O as updateWithdrawalStatus, d as isServiceLevelFirestoreUnavailable, f as loadAdminUserLiabilitySummary, g as markFirestoreServiceUnavailable, j as loadAllMonthlyRevenues, k as calculatePayoutFee, l as isFirestoreServiceUnavailableBlocked, o as getFirestoreDB, p as loadPaginatedWithdrawalsForAdmin } from "./firestoreService-BQ9vCBX8.js";
import { c as loadAllSponsorRequestsForAdmin, d as recordAdImpression, f as rejectSponsorRequest, h as updateSponsorAd, i as isSponsorAdRunning, l as markSponsorEnquiryContacted, n as createSponsorAd, o as loadAllSponsorAdsForAdmin, r as deleteSponsorAd, s as loadAllSponsorEnquiriesForAdmin, t as approveSponsorRequest, u as recordAdClick } from "./sponsorAdsService-ClE8gtcb.js";
import { a as loadAllFirestoreVideos, c as toggleFirestoreVideoApproved, l as updateFirestoreVideo, n as deleteFirestoreVideo, o as parseBulkVideoLines, r as extractYouTubeId, s as saveBulkFirestoreVideos, t as addSingleFirestoreVideo } from "./videoAdminService-BMPHMaLT.js";
import { C as serverTimestamp, a as getDocs, d as query, h as updateDoc, o as limit, p as setDoc, r as getDoc, v as collection, y as doc } from "./vendor-firebase-aozOg_fo.js";
import { _ as isVerifiedOwnerEmail, a as SPONSOR_AD_CATEGORIES, o as calculateCampaignContractedAmountUsd, s as computeSevenLedgerSummary, t as DEFAULT_AD_FREQUENCY_CONFIG } from "./adPlatformValidation-DbWULa5J.js";
import "./dailyQuizService-C7NbWY-I.js";
// src/components/AdminAppUpdatePanel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var AdminAppUpdatePanel = ({ adminEmail }) => {
	const [isActive, setIsActive] = (0, import_react.useState)(false);
	const [latestVersion, setLatestVersion] = (0, import_react.useState)(APP_VERSION);
	const [latestVersionCode, setLatestVersionCode] = (0, import_react.useState)(3);
	const [minimumSupportedVersion, setMinimumSupportedVersion] = (0, import_react.useState)("");
	const [updatePriority, setUpdatePriority] = (0, import_react.useState)("optional");
	const [releaseTitle, setReleaseTitle] = (0, import_react.useState)("New JoyEarn Update Available!");
	const [releaseMessage, setReleaseMessage] = (0, import_react.useState)("A newer version of JoyEarn is available on Google Play with reliability, wallet verification, and performance updates.");
	const [changelogText, setChangelogText] = (0, import_react.useState)("Improved AdMob ad recovery & reliability\nClear verified reward & withdrawal tracking\nBug fixes & performance enhancements");
	const [releaseDate, setReleaseDate] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const loadCurrent = async () => {
		setLoading(true);
		setError(null);
		try {
			const evaluation = await checkForAppUpdate({ forceServer: true });
			if (evaluation.hasUpdate || evaluation.source === "firestore") {
				setIsActive(evaluation.hasUpdate);
				setLatestVersion(evaluation.latestVersion);
				setLatestVersionCode(evaluation.latestVersionCode);
				setUpdatePriority(evaluation.updatePriority);
				if (evaluation.releaseTitle && evaluation.releaseTitle !== "JoyEarn is Up to Date") setReleaseTitle(evaluation.releaseTitle);
				if (evaluation.releaseMessage) setReleaseMessage(evaluation.releaseMessage);
				if (evaluation.changelog.length > 0) setChangelogText(evaluation.changelog.join("\n"));
				if (evaluation.releaseDate) setReleaseDate(evaluation.releaseDate);
			}
		} catch (e) {
			setError(e?.message || "Unable to fetch /config/app_update right now.");
		} finally {
			setLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		loadCurrent();
	}, []);
	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		setNotice(null);
		setError(null);
		try {
			const changelog = changelogText.split("\n").map((line) => line.trim()).filter(Boolean);
			const payload = {
				isActive,
				latestVersion: latestVersion.trim(),
				latestVersionCode: Math.max(1, Number(latestVersionCode) || 3),
				minimumSupportedVersion: minimumSupportedVersion.trim() || void 0,
				updatePriority,
				releaseTitle: releaseTitle.trim() || "New JoyEarn Update Available!",
				releaseMessage: releaseMessage.trim(),
				changelog,
				releaseDate: releaseDate.trim() || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
				playStoreUrl: PLAY_STORE_UPDATE_URL
			};
			const saved = await saveAppUpdateConfig(payload, adminEmail);
			soundService.playFanfare();
			setNotice(saved.isActive ? `Published v${saved.latestVersion} (${saved.updatePriority}) update prompt to /config/app_update.` : "Saved update config (banner disabled).");
		} catch (err) {
			setError(err?.message || "Failed to publish update metadata.");
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4 space-y-4 text-xs text-white",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-700",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
					className: "font-black text-sm flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-4 h-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Play Store Update Notification Control" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-[11px] text-slate-400",
					children: [
						"Current client build: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
							className: "text-emerald-300",
							children: ["v", APP_VERSION]
						}),
						" (code ",
						3,
						") • Package",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "text-sky-300",
							children: APP_PACKAGE_ID
						})
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => openPlayStoreUpdate(PLAY_STORE_UPDATE_URL),
						className: "px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold text-[11px] flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Play Store" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => void loadCurrent(),
						disabled: loading,
						className: "px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3 h-3 ${loading ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reload" })]
					})]
				})]
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-600 text-emerald-200 flex items-center gap-2 font-bold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: notice })]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-2.5 rounded-xl bg-rose-950/70 border border-rose-600 text-rose-200 flex items-center gap-2 font-bold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 shrink-0 text-rose-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSave,
				className: "space-y-3 bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-black text-white block",
							children: "Update Notification Active"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] text-slate-400",
							children: ["Prompts users on versions older than Latest Version via Firestore ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "/config/app_update" })]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setIsActive((v) => !v),
							className: `px-3 py-1.5 rounded-xl font-black text-xs ${isActive ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-400"}`,
							children: isActive ? "ENABLED" : "DISABLED"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-[10px] font-bold text-slate-400 uppercase block mb-1",
								children: "Latest Version"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: latestVersion,
								onChange: (e) => setLatestVersion(e.target.value),
								placeholder: "1.2.2",
								className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono",
								required: true
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-[10px] font-bold text-slate-400 uppercase block mb-1",
								children: "Latest Version Code"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 1,
								value: latestVersionCode,
								onChange: (e) => setLatestVersionCode(parseInt(e.target.value, 10) || 1),
								className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono",
								required: true
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-[10px] font-bold text-slate-400 uppercase block mb-1",
								children: "Priority"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: updatePriority,
								onChange: (e) => setUpdatePriority(e.target.value),
								className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-bold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "optional",
									children: "Optional (Dismissible)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "critical",
									children: "Critical (Mandatory)"
								})]
							})] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-[10px] font-bold text-slate-400 uppercase block mb-1",
							children: "Minimum Supported Version (Optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: minimumSupportedVersion,
							onChange: (e) => setMinimumSupportedVersion(e.target.value),
							placeholder: "e.g. 1.2.0",
							className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-[10px] font-bold text-slate-400 uppercase block mb-1",
							children: "Release Date"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "date",
							value: releaseDate,
							onChange: (e) => setReleaseDate(e.target.value),
							className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono"
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-[10px] font-bold text-slate-400 uppercase block mb-1",
						children: "Release Title"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: releaseTitle,
						onChange: (e) => setReleaseTitle(e.target.value),
						className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-[10px] font-bold text-slate-400 uppercase block mb-1",
						children: "Release Message"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						rows: 2,
						value: releaseMessage,
						onChange: (e) => setReleaseMessage(e.target.value),
						className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-[10px] font-bold text-slate-400 uppercase block mb-1",
						children: "Changelog Highlights (One per line)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						rows: 3,
						value: changelogText,
						onChange: (e) => setChangelogText(e.target.value),
						className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								resetDismissedUpdateVersion();
								setNotice("Cleared local dismissed update cache on this device.");
							},
							className: "px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[11px]",
							children: "Reset Local Dismissal"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: saving,
							className: "px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs flex items-center gap-1.5 tap-bounce",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: saving ? "Publishing..." : "Publish Update Config" })]
						})]
					})
				]
			})
		]
	});
};
// src/components/SponsorAdCard.tsx
var SponsorAdCard = ({ ad, variant = "card", className = "" }) => {
	const hasTrackedImpression = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!hasTrackedImpression.current && ad.id) {
			hasTrackedImpression.current = true;
			recordAdImpression(ad.id);
		}
	}, [ad.id]);
	const handleOpenAd = (e) => {
		e.stopPropagation();
		soundService.playClick();
		if (ad.id) recordAdClick(ad.id);
		if (ad.destinationLink?.startsWith("https://")) try {
			window.open(ad.destinationLink, "_blank", "noopener,noreferrer");
		} catch {}
	};
	if (!ad || !ad.isActive) return null;
	if (variant === "compact") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		onClick: handleOpenAd,
		className: `p-2.5 bg-gradient-to-r from-amber-50/90 to-orange-50/90 dark:from-slate-800 dark:to-slate-850 border border-amber-300 dark:border-amber-700/60 rounded-2xl cursor-pointer hover:border-amber-400 transition-all flex items-center justify-between gap-2.5 tap-bounce shadow-2xs ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2.5 min-w-0",
			children: [ad.imageUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: ad.imageUrl,
				alt: ad.title,
				className: "w-10 h-10 rounded-xl object-cover border border-amber-200 dark:border-slate-700 shrink-0",
				loading: "lazy"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[9px] font-black uppercase px-1.5 py-0.2 rounded-md bg-amber-200 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-700",
						children: "Sponsored"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-slate-500 dark:text-slate-400 font-bold truncate",
						children: ad.sponsorName
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
					className: "font-black text-xs text-slate-900 dark:text-white truncate mt-0.5",
					children: ad.title
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: handleOpenAd,
			className: "shrink-0 px-2 py-1 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[10px] flex items-center gap-1 shadow-2xs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Visit" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-2.5 h-2.5" })]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		onClick: handleOpenAd,
		className: `relative overflow-hidden bg-white dark:bg-slate-900 border-2 border-amber-300 dark:border-amber-700/80 rounded-3xl p-3.5 shadow-md cursor-pointer hover:border-amber-400 transition-all space-y-2.5 tap-bounce ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[9.5px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200 border border-amber-300 dark:border-amber-800",
						children: "Sponsored Partner"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-extrabold text-slate-600 dark:text-slate-300 truncate",
						children: ad.sponsorName
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [ad.imageUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-16 h-16 rounded-2xl overflow-hidden border border-amber-200 dark:border-slate-700 shrink-0 shadow-2xs",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: ad.imageUrl,
						alt: ad.title,
						className: "w-full h-full object-cover",
						loading: "lazy"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
						className: "font-black text-xs sm:text-sm text-slate-900 dark:text-white line-clamp-1",
						children: ad.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5 font-medium leading-snug",
						children: ad.shortText
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pt-0.5 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[9px] text-slate-400 dark:text-slate-500 font-medium",
					children: "Zero points awarded for sponsor visits • Verified Safe"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: handleOpenAd,
					className: "px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-xs rounded-xl shadow-xs flex items-center gap-1 hover:brightness-105",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Learn More" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
				})]
			})
		]
	});
};
// src/components/AdminSettingsComponents.tsx
var AdminAppSettingsPanel = () => {
	const { success, warning } = useHaptics();
	const [settings] = (0, import_react.useState)(() => appSettingsService.getSettings());
	const [appName, setAppName] = (0, import_react.useState)(settings.general.appName);
	const [appLogo, setAppLogo] = (0, import_react.useState)(settings.general.appLogo);
	const [welcomeMessage, setWelcomeMessage] = (0, import_react.useState)(settings.general.welcomeMessage);
	const [themeColor, setThemeColor] = (0, import_react.useState)(settings.general.themeColor);
	const [ownerEmail, setOwnerEmail] = (0, import_react.useState)(settings.general.ownerEmail);
	const [ownerWhatsApp, setOwnerWhatsApp] = (0, import_react.useState)(settings.general.ownerWhatsApp);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		setNotice(null);
		try {
			await appSettingsService.updatePartialSettings("general", {
				appName: appName.trim(),
				appLogo: appLogo.trim(),
				welcomeMessage: welcomeMessage.trim(),
				themeColor,
				ownerEmail: ownerEmail.trim(),
				ownerWhatsApp: ownerWhatsApp.trim()
			});
			soundService.playFanfare();
			success();
			setNotice("✓ App Settings saved to Cloud Firestore!");
			setTimeout(() => setNotice(null), 3e3);
		} catch (err) {
			warning();
			setNotice("Error saving settings: " + err.message);
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSave,
		className: "p-4 space-y-4 text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between pb-2 border-b border-slate-700",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "font-black text-sm text-white",
					children: "App General Branding & Settings"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-400",
					children: "Custom app name, logo, theme color, welcome banner and owner contact"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800",
					children: "Real-time Sync"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "font-bold text-slate-300 block mb-1",
					children: "App Name"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "text",
					required: true,
					value: appName,
					onChange: (e) => setAppName(e.target.value),
					className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none focus:border-amber-400 font-bold"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "font-bold text-slate-300 block mb-1",
					children: "App Logo (Emoji or Image URL)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-lg shrink-0",
						children: appLogo.length <= 4 ? appLogo : "🖼️"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						required: true,
						value: appLogo,
						onChange: (e) => setAppLogo(e.target.value),
						className: "flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none focus:border-amber-400"
					})]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "font-bold text-slate-300 block mb-1",
				children: "Theme Accent Color"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 sm:grid-cols-6 gap-2",
				children: [
					{
						id: "rose",
						label: "Rose Pink",
						class: "bg-rose-600"
					},
					{
						id: "indigo",
						label: "Indigo Blue",
						class: "bg-indigo-600"
					},
					{
						id: "emerald",
						label: "Emerald Green",
						class: "bg-emerald-600"
					},
					{
						id: "amber",
						label: "Amber Gold",
						class: "bg-amber-600"
					},
					{
						id: "purple",
						label: "Royal Purple",
						class: "bg-purple-600"
					},
					{
						id: "blue",
						label: "Sky Blue",
						class: "bg-sky-600"
					}
				].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setThemeColor(c.id),
					className: `p-2 rounded-xl border flex items-center gap-1.5 text-[11px] font-bold tap-bounce transition-all ${themeColor === c.id ? "border-white bg-slate-800 text-white shadow-xs" : "border-slate-800 bg-slate-950 text-slate-400"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `w-3 h-3 rounded-full ${c.class}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: c.label })]
				}, c.id))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				className: "font-bold text-slate-300 block mb-1",
				children: "Welcome Text / Announcement Banner"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				rows: 2,
				value: welcomeMessage,
				onChange: (e) => setWelcomeMessage(e.target.value),
				className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none focus:border-amber-400 resize-none"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "font-bold text-slate-300 block mb-1",
					children: "Owner Email (For sponsor enquiries)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "email",
					required: true,
					value: ownerEmail,
					onChange: (e) => setOwnerEmail(e.target.value),
					className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none focus:border-amber-400 font-mono"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "font-bold text-slate-300 block mb-1",
					children: "Owner WhatsApp (International format)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "text",
					required: true,
					value: ownerWhatsApp,
					onChange: (e) => setOwnerWhatsApp(e.target.value),
					placeholder: "+923001234567",
					className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none focus:border-amber-400 font-mono"
				})] })]
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `p-2.5 rounded-xl border font-bold text-center ${notice.startsWith("✓") ? "bg-emerald-950 border-emerald-700 text-emerald-300" : "bg-rose-950 border-rose-700 text-rose-300"}`,
				children: notice
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "submit",
				disabled: saving,
				className: "w-full py-3 bg-gradient-to-r from-amber-600 to-yellow-600 hover:brightness-110 text-white font-black rounded-xl tap-bounce flex items-center justify-center gap-2 shadow-md disabled:opacity-50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: saving ? "Saving to Firestore..." : "Save App Settings" })]
			})
		]
	});
};
var AdminPointsSettingsPanel = () => {
	const { success, warning } = useHaptics();
	const [settings] = (0, import_react.useState)(() => appSettingsService.getSettings());
	const [checkinPoints, setCheckinPoints] = (0, import_react.useState)(settings.points.dailyCheckinPoints);
	const [quizPoints, setQuizPoints] = (0, import_react.useState)(settings.points.dailyQuizPoints);
	const [videoPoints, setVideoPoints] = (0, import_react.useState)(settings.points.dailyVideoPoints);
	const [wheelMinPoints, setWheelMinPoints] = (0, import_react.useState)(settings.points.luckyWheelMinPoints);
	const [wheelMaxPoints, setWheelMaxPoints] = (0, import_react.useState)(settings.points.luckyWheelMaxPoints);
	const [ludoWinPoints, setLudoWinPoints] = (0, import_react.useState)(settings.points.ludoWinPoints);
	const [vlogPublishPoints, setVlogPublishPoints] = (0, import_react.useState)(settings.points.vlogPublishPoints);
	const [dailyMaxCeiling, setDailyMaxCeiling] = (0, import_react.useState)(settings.points.dailyMaxPointsCeiling);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		setNotice(null);
		try {
			await appSettingsService.updatePartialSettings("points", {
				dailyCheckinPoints: Number(checkinPoints),
				dailyQuizPoints: Number(quizPoints),
				dailyVideoPoints: Number(videoPoints),
				luckyWheelMinPoints: Number(wheelMinPoints),
				luckyWheelMaxPoints: Number(wheelMaxPoints),
				ludoWinPoints: Number(ludoWinPoints),
				vlogPublishPoints: Number(vlogPublishPoints),
				dailyMaxPointsCeiling: Number(dailyMaxCeiling),
				pointsPerDollar: 1e4
			});
			soundService.playFanfare();
			success();
			setNotice("✓ Points configuration saved and active!");
			setTimeout(() => setNotice(null), 3e3);
		} catch (err) {
			warning();
			setNotice("Error saving points: " + err.message);
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSave,
		className: "p-4 space-y-4 text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between pb-2 border-b border-slate-700",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "font-black text-sm text-white",
					children: "Points & Rewards Configuration"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-400",
					children: "Ads grant non-cash perks only (0 wallet pts / $0.00) • Saved conversion rate: 10,000 pts = $1.00 USD"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800",
					children: "Point System"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-3 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block",
								children: "Daily Check-in"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 0,
								max: 5e3,
								value: checkinPoints,
								onChange: (e) => setCheckinPoints(Number(e.target.value)),
								className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-amber-400 font-mono font-bold"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] text-slate-500",
								children: "Persistent Task JoyPoints (0 eligible ad USD)"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block",
								children: "Daily Quiz Win"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 0,
								max: 5e3,
								value: quizPoints,
								onChange: (e) => setQuizPoints(Number(e.target.value)),
								className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-amber-400 font-mono font-bold"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] text-slate-500",
								children: "Persistent Task JoyPoints (0 eligible ad USD)"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block",
								children: "Daily Video Watch"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 0,
								max: 5e3,
								value: videoPoints,
								onChange: (e) => setVideoPoints(Number(e.target.value)),
								className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-amber-400 font-mono font-bold"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] text-slate-500",
								children: "Persistent Task JoyPoints (0 eligible ad USD)"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block",
								children: "Wheel Min / Max"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: 0,
									value: wheelMinPoints,
									onChange: (e) => setWheelMinPoints(Number(e.target.value)),
									placeholder: "Min",
									className: "w-1/2 px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-amber-400 font-mono text-[11px]"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: 0,
									value: wheelMaxPoints,
									onChange: (e) => setWheelMaxPoints(Number(e.target.value)),
									placeholder: "Max",
									className: "w-1/2 px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-amber-400 font-mono text-[11px]"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] text-slate-500",
								children: "Persistent Task JoyPoints (0 eligible ad USD)"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block",
								children: "Ludo Game Win"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 0,
								max: 5e3,
								value: ludoWinPoints,
								onChange: (e) => setLudoWinPoints(Number(e.target.value)),
								className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-amber-400 font-mono font-bold"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] text-slate-500",
								children: "Persistent Task JoyPoints (0 eligible ad USD)"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block",
								children: "Publish Community Vlog"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 0,
								max: 5e3,
								value: vlogPublishPoints,
								onChange: (e) => setVlogPublishPoints(Number(e.target.value)),
								className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-amber-400 font-mono font-bold"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] text-slate-500",
								children: "0 eligible cash points"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "font-bold text-slate-300 block",
							children: "Daily Maximum Points Ceiling"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: 500,
							max: 5e4,
							value: dailyMaxCeiling,
							onChange: (e) => setDailyMaxCeiling(Number(e.target.value)),
							className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono font-bold"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] text-slate-400",
							children: "Anti-cheat maximum earnable per user per day"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "font-bold text-slate-300 block",
							children: "Point to Cash Rate (Locked)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							readOnly: true,
							value: 1e4,
							className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-emerald-400 font-mono font-bold cursor-not-allowed"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] text-slate-400",
							children: "Locked: 10,000 Saved Eligible Points = $1.00 USD (Ads earn 0 wallet points)"
						})
					]
				})]
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-2.5 bg-emerald-950 border border-emerald-700 text-emerald-300 rounded-xl font-bold text-center",
				children: notice
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "submit",
				disabled: saving,
				className: "w-full py-3 bg-gradient-to-r from-amber-600 to-yellow-600 hover:brightness-110 text-white font-black rounded-xl tap-bounce flex items-center justify-center gap-2 shadow-md disabled:opacity-50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: saving ? "Updating..." : "Save Points Settings" })]
			})
		]
	});
};
var AdminWalletSettingsPanel = () => {
	const { success, warning } = useHaptics();
	const [settings] = (0, import_react.useState)(() => appSettingsService.getSettings());
	const [minWithdraw, setMinWithdraw] = (0, import_react.useState)(settings.wallet.minWithdrawUSD);
	const [transferFee, setTransferFee] = (0, import_react.useState)(settings.wallet.transferFeePercent);
	const [reviewDaysText, setReviewDaysText] = (0, import_react.useState)(settings.wallet.payoutReviewDaysText);
	const [methods, setMethods] = (0, import_react.useState)(settings.wallet.enabledMethods);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	const toggleMethod = (key) => {
		soundService.playClick();
		setMethods((prev) => ({
			...prev,
			[key]: !prev[key]
		}));
	};
	const handleSave = async (e) => {
		e.preventDefault();
		setSaving(true);
		setNotice(null);
		try {
			await appSettingsService.updatePartialSettings("wallet", {
				minWithdrawUSD: Number(minWithdraw),
				transferFeePercent: Number(transferFee),
				payoutReviewDaysText: reviewDaysText.trim(),
				enabledMethods: methods
			});
			soundService.playFanfare();
			success();
			setNotice("✓ Wallet & payment settings updated!");
			setTimeout(() => setNotice(null), 3e3);
		} catch (err) {
			warning();
			setNotice("Error saving wallet settings: " + err.message);
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSave,
		className: "p-4 space-y-4 text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between pb-2 border-b border-slate-700",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "font-black text-sm text-white",
					children: "Wallet & Withdrawal Rules"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-400",
					children: "Minimum payout amount, transfer fees and payment methods on/off"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800",
					children: "Cashout Controls"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block",
								children: "Minimum Cash Out ($ USD)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-amber-400 font-black text-sm",
									children: "$"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: 1,
									max: 1e3,
									value: minWithdraw,
									onChange: (e) => setMinWithdraw(Number(e.target.value)),
									className: "flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono font-bold"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[9px] text-slate-500",
								children: [
									"Currently $",
									minWithdraw,
									" USD"
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block",
								children: "Transfer Fee Percentage"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: 0,
									max: 25,
									value: transferFee,
									onChange: (e) => setTransferFee(Number(e.target.value)),
									className: "flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono font-bold"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-slate-400 font-bold",
									children: "%"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] text-slate-500",
								children: "e.g. 2% or 0% fee"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block",
								children: "Payout Review Duration"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: reviewDaysText,
								onChange: (e) => setReviewDaysText(e.target.value),
								className: "w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-[11px]"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[9px] text-slate-500",
								children: "e.g. up to 7 days"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "font-bold text-slate-300 block",
					children: "Supported Payment Methods (On / Off Switches)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5",
					children: [
						{
							key: "easypaisa",
							label: "Easypaisa",
							icon: "📱"
						},
						{
							key: "jazzcash",
							label: "JazzCash",
							icon: "💳"
						},
						{
							key: "bank",
							label: "Bank Transfer",
							icon: "🏦"
						},
						{
							key: "paypal",
							label: "PayPal",
							icon: "🌐"
						}
					].map((m) => {
						const isEnabled = methods[m.key];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onClick: () => toggleMethod(m.key),
							className: `p-3 rounded-2xl border flex items-center justify-between cursor-pointer tap-bounce transition-all ${isEnabled ? "bg-slate-950 border-emerald-500/80 text-white" : "bg-slate-950/50 border-slate-800 text-slate-500 opacity-60"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-base",
									children: m.icon
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold text-xs",
									children: m.label
								})]
							}), isEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRight, { className: "w-5 h-5 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleLeft, { className: "w-5 h-5 text-slate-600" })]
						}, m.key);
					})
				})]
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-2.5 bg-emerald-950 border border-emerald-700 text-emerald-300 rounded-xl font-bold text-center",
				children: notice
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "submit",
				disabled: saving,
				className: "w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white font-black rounded-xl tap-bounce flex items-center justify-center gap-2 shadow-md disabled:opacity-50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: saving ? "Saving..." : "Save Wallet Settings" })]
			})
		]
	});
};
var AdminFeatureSwitchesPanel = () => {
	const { success, warning } = useHaptics();
	const [settings] = (0, import_react.useState)(() => appSettingsService.getSettings());
	const [features, setFeatures] = (0, import_react.useState)(settings.features);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	const toggleFeature = (key) => {
		soundService.playClick();
		setFeatures((prev) => ({
			...prev,
			[key]: !prev[key]
		}));
	};
	const handleSave = async () => {
		setSaving(true);
		setNotice(null);
		try {
			await appSettingsService.updatePartialSettings("features", features);
			soundService.playFanfare();
			success();
			setNotice("✓ Feature switches saved in real-time!");
			setTimeout(() => setNotice(null), 3e3);
		} catch (err) {
			warning();
			setNotice("Error: " + err.message);
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4 space-y-4 text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between pb-2 border-b border-slate-700",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "font-black text-sm text-white",
					children: "Feature Switches (Live On / Off)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-400",
					children: "Turn entire sections or games on and off instantly without code edits"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800",
					children: "Kill-switches"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2.5",
				children: [
					{
						key: "enableLudo",
						title: "Ludo Multiplayer Game",
						desc: "Allow users to play in-app 4-player Ludo matches",
						icon: "🎲"
					},
					{
						key: "enableLuckyWheel",
						title: "Lucky Spin Wheel",
						desc: "Daily fortune prize wheel for virtual points",
						icon: "🎡"
					},
					{
						key: "enableDailyQuiz",
						title: "Daily Quiz & Practice",
						desc: "Educational questions module and streak tracker",
						icon: "❓"
					},
					{
						key: "enableWatchSection",
						title: "Watch Curriculum Videos",
						desc: "Verified YouTube educational videos library",
						icon: "📺"
					},
					{
						key: "enableVlogsSection",
						title: "Community Vlogs Section",
						desc: "All-ages family video sharing and submissions",
						icon: "🎬"
					},
					{
						key: "enableSponsorsSection",
						title: "Sponsors & Brand Section",
						desc: "Dedicated sponsor showcase and Advertise page",
						icon: "📢"
					},
					{
						key: "enableSeniorModeToggle",
						title: "Senior Mode / Urdu Toggle",
						desc: "One-tap Urdu & large font accessibility switch",
						icon: "👴"
					}
				].map((item) => {
					const isEnabled = features[item.key];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						onClick: () => toggleFeature(item.key),
						className: `p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer tap-bounce transition-all ${isEnabled ? "bg-slate-950 border-emerald-500/70 text-white" : "bg-slate-950/40 border-slate-800 text-slate-500 opacity-60"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xl",
								children: item.icon
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
								className: "font-bold text-xs text-white",
								children: item.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-slate-400",
								children: item.desc
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-[10px] font-black uppercase ${isEnabled ? "text-emerald-400" : "text-slate-600"}`,
								children: isEnabled ? "ACTIVE" : "DISABLED"
							}), isEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRight, { className: "w-6 h-6 text-emerald-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleLeft, { className: "w-6 h-6 text-slate-600" })]
						})]
					}, item.key);
				})
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-2.5 bg-emerald-950 border border-emerald-700 text-emerald-300 rounded-xl font-bold text-center",
				children: notice
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: handleSave,
				disabled: saving,
				className: "w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 text-white font-black rounded-xl tap-bounce flex items-center justify-center gap-2 shadow-md disabled:opacity-50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: saving ? "Applying..." : "Save & Publish Feature Switches" })]
			})
		]
	});
};
var AdminSponsorPackagesPanel = () => {
	const { success } = useHaptics();
	const [settings] = (0, import_react.useState)(() => appSettingsService.getSettings());
	const [packages, setPackages] = (0, import_react.useState)(settings.packages || []);
	const [showAddForm, setShowAddForm] = (0, import_react.useState)(false);
	const [editingId, setEditingId] = (0, import_react.useState)(null);
	const [name, setName] = (0, import_react.useState)("");
	const [priceUSD, setPriceUSD] = (0, import_react.useState)(25);
	const [durationDays, setDurationDays] = (0, import_react.useState)(15);
	const [reach, setReach] = (0, import_react.useState)(2e4);
	const [placement, setPlacement] = (0, import_react.useState)("featured_card");
	const [description, setDescription] = (0, import_react.useState)("");
	const [isPopular, setIsPopular] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	const [confirmDeletePkgId, setConfirmDeletePkgId] = (0, import_react.useState)(null);
	const handleEditPackage = (pkg) => {
		soundService.playClick();
		setEditingId(pkg.id);
		setName(pkg.name);
		setPriceUSD(pkg.priceUSD);
		setDurationDays(pkg.durationDays);
		setReach(pkg.estimatedReach);
		setPlacement(pkg.placement);
		setDescription(pkg.description);
		setIsPopular(Boolean(pkg.isPopular));
		setShowAddForm(true);
	};
	const handleDeletePackage = async (id) => {
		if (confirmDeletePkgId !== id) {
			soundService.playClick();
			setConfirmDeletePkgId(id);
			return;
		}
		setConfirmDeletePkgId(null);
		soundService.playClick();
		const next = packages.filter((p) => p.id !== id);
		setPackages(next);
		await appSettingsService.updatePartialSettings("packages", next);
		success();
	};
	const handleSavePackage = async (e) => {
		e.preventDefault();
		setSaving(true);
		setNotice(null);
		const payload = {
			id: editingId || `pkg_${Date.now()}`,
			name: name.trim(),
			priceUSD: Number(priceUSD),
			durationDays: Number(durationDays),
			estimatedReach: Number(reach),
			placement,
			description: description.trim(),
			isPopular
		};
		let next;
		if (editingId) next = packages.map((p) => p.id === editingId ? payload : p);
		else next = [...packages, payload];
		setPackages(next);
		await appSettingsService.updatePartialSettings("packages", next);
		soundService.playFanfare();
		success();
		setSaving(false);
		setShowAddForm(false);
		setEditingId(null);
		setName("");
		setDescription("");
		setNotice("✓ Sponsor package saved in real-time!");
		setTimeout(() => setNotice(null), 3e3);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4 space-y-4 text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between pb-2 border-b border-slate-700",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "font-black text-sm text-white",
					children: "Sponsor Packages Manager"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-400",
					children: "Set prices, reach, duration and placement for \"Advertise with us\""
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => {
						soundService.playClick();
						setEditingId(null);
						setName("");
						setDescription("");
						setShowAddForm(!showAddForm);
					},
					className: "px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl flex items-center gap-1 tap-bounce",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Package" })]
				})]
			}),
			showAddForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSavePackage,
				className: "p-3.5 bg-slate-950 rounded-2xl border border-purple-500/50 space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between pb-1 border-b border-slate-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold text-white text-xs",
							children: editingId ? "Edit Package" : "Create New Sponsorship Package"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowAddForm(false),
							className: "text-slate-400 hover:text-white",
							children: "✕"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block mb-0.5",
								children: "Package Name *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								value: name,
								onChange: (e) => setName(e.target.value),
								placeholder: "e.g. Mega Partner",
								className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block mb-0.5",
								children: "Ad Placement"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: placement,
								onChange: (e) => setPlacement(e.target.value),
								className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "banner",
										children: "Banner Card"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "featured_card",
										children: "Featured Card"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "top_sponsor",
										children: "Top Priority Sponsor"
									})
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block mb-0.5",
								children: "Price ($ USD only)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 1,
								required: true,
								value: priceUSD,
								onChange: (e) => setPriceUSD(Number(e.target.value)),
								className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-amber-400 font-mono font-bold"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block mb-0.5",
								children: "Duration (Muddat in Days)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 1,
								max: 365,
								required: true,
								value: durationDays,
								onChange: (e) => setDurationDays(Number(e.target.value)),
								className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "font-bold text-slate-300 block mb-0.5",
								children: "Estimated Reach (Users)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 100,
								required: true,
								value: reach,
								onChange: (e) => setReach(Number(e.target.value)),
								className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
							})] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "font-bold text-slate-300 block mb-0.5",
						children: "Short Description"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						required: true,
						value: description,
						onChange: (e) => setDescription(e.target.value),
						placeholder: "Features and perks for this package...",
						className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 cursor-pointer pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: isPopular,
							onChange: (e) => setIsPopular(e.target.checked),
							className: "rounded text-purple-600 focus:ring-0"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold text-slate-200",
							children: "Highlight as \"Most Popular\" Package"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowAddForm(false),
							className: "flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: saving,
							className: "flex-1 py-2 bg-purple-600 hover:bg-purple-500 text-white font-black rounded-xl",
							children: saving ? "Saving..." : "Save Package"
						})]
					})
				]
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-2.5 bg-emerald-950 border border-emerald-700 text-emerald-300 rounded-xl font-bold text-center",
				children: notice
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2.5",
				children: packages.map((pkg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-white text-xs",
										children: pkg.name
									}),
									pkg.isPopular && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-1.5 py-0.2 rounded-full bg-purple-600 text-white text-[9px] font-black uppercase",
										children: "Popular"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] text-amber-400 font-mono font-bold",
										children: [
											"$",
											pkg.priceUSD,
											" USD"
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] text-slate-400 truncate mt-0.5",
								children: pkg.description
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-[9px] text-slate-500 mt-0.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"⏱️ ",
										pkg.durationDays,
										" Din"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"👥 ",
										pkg.estimatedReach.toLocaleString(),
										" Users"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "capitalize",
										children: pkg.placement.replace("_", " ")
									})
								]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => handleEditPackage(pkg),
							className: "w-7 h-7 rounded-lg bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center tap-bounce",
							title: "Edit",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pen, { className: "w-3.5 h-3.5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => handleDeletePackage(pkg.id),
							className: `px-2 h-7 rounded-lg flex items-center justify-center tap-bounce text-[10px] font-bold ${confirmDeletePkgId === pkg.id ? "bg-rose-600 text-white" : "bg-rose-950/60 text-rose-400 hover:text-rose-300"}`,
							title: confirmDeletePkgId === pkg.id ? "Click again to remove package" : "Delete",
							children: confirmDeletePkgId === pkg.id ? "Confirm?" : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
						})]
					})]
				}, pkg.id))
			})
		]
	});
};
var AdminUsersManagerPanel = () => {
	const { success } = useHaptics();
	const [users, setUsers] = (0, import_react.useState)([]);
	const [searchTerm, setSearchTerm] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [editingUser, setEditingUser] = (0, import_react.useState)(null);
	const [newPoints, setNewPoints] = (0, import_react.useState)(0);
	const [savingPoints, setSavingPoints] = (0, import_react.useState)(false);
	const fetchUsers = async () => {
		setLoading(true);
		try {
			const db = getFirestoreDB();
			if (!db) throw new Error("Firestore not initialized");
			const colRef = collection(db, "users");
			const q = query(colRef, limit(40));
			const snap = await getDocs(q);
			const list = [];
			snap.forEach((d) => {
				list.push({
					uid: d.id,
					...d.data()
				});
			});
			if (list.length > 0) {
				setUsers(list);
				return;
			}
			setUsers([]);
		} catch (e) {
			console.warn("Could not query users directly:", e);
			setUsers([]);
		} finally {
			setLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		fetchUsers();
	}, []);
	const handleToggleBlock = async (user) => {
		soundService.playClick();
		const nextStatus = !user.isBlocked;
		try {
			const db = getFirestoreDB();
			if (db) {
				const userRef = doc(db, "users", user.uid);
				await setDoc(userRef, { isBlocked: nextStatus }, { merge: true });
			}
			setUsers((prev) => prev.map((u) => u.uid === user.uid ? {
				...u,
				isBlocked: nextStatus
			} : u));
			success();
		} catch (e) {
			console.warn("Block error:", e);
			setUsers((prev) => prev.map((u) => u.uid === user.uid ? {
				...u,
				isBlocked: nextStatus
			} : u));
		}
	};
	const handleSavePoints = async () => {
		if (!editingUser) return;
		setSavingPoints(true);
		try {
			const db = getFirestoreDB();
			if (db) {
				const userRef = doc(db, "users", editingUser.uid);
				await setDoc(userRef, {
					points: Number(newPoints),
					updatedAt: (/* @__PURE__ */ new Date()).toISOString()
				}, { merge: true });
			}
			setUsers((prev) => prev.map((u) => u.uid === editingUser.uid ? {
				...u,
				points: Number(newPoints)
			} : u));
			soundService.playFanfare();
			success();
			setEditingUser(null);
		} catch (e) {
			console.warn("Points edit error:", e);
		} finally {
			setSavingPoints(false);
		}
	};
	const filteredUsers = users.filter((u) => {
		if (!searchTerm.trim()) return true;
		const term = searchTerm.toLowerCase();
		return u.displayName && u.displayName.toLowerCase().includes(term) || u.email && u.email.toLowerCase().includes(term) || u.uid && u.uid.toLowerCase().includes(term);
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4 space-y-4 text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between pb-2 border-b border-slate-700",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "font-black text-sm text-white",
					children: "Users Manager"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-400",
					children: "View users, edit JoyPoints balance, and block/unblock accounts"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: fetchUsers,
					className: "text-amber-400 hover:text-amber-300 font-bold text-[11px]",
					children: "Refresh Users"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-500 absolute left-3 top-2.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "text",
					value: searchTerm,
					onChange: (e) => setSearchTerm(e.target.value),
					placeholder: "Search by name, email or UID...",
					className: "w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:border-amber-400 text-xs"
				})]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "py-8 text-center text-slate-400",
				children: "Loading user database..."
			}) : filteredUsers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-6 bg-slate-950 rounded-2xl text-center text-slate-400",
				children: "No users matching query."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2.5",
				children: filteredUsers.map((user) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `p-3 rounded-2xl border flex items-center justify-between gap-3 ${user.isBlocked ? "bg-rose-950/40 border-rose-800" : "bg-slate-950 border-slate-800"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-white text-xs truncate",
										children: user.displayName || "Learner"
									}),
									user.role === "admin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-1.5 py-0.2 rounded-md bg-amber-950 text-amber-300 border border-amber-800 text-[9px] font-black",
										children: "ADMIN"
									}),
									user.isBlocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-1.5 py-0.2 rounded-md bg-rose-950 text-rose-300 border border-rose-800 text-[9px] font-black",
										children: "BLOCKED"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] text-slate-400 font-mono truncate",
								children: user.email || user.uid
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[10px] text-amber-400 font-bold mt-0.5",
								children: [Number(user.points || 0).toLocaleString(), " JoyPoints"]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								setEditingUser(user);
								setNewPoints(Number(user.points || 0));
							},
							className: "px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[10px] tap-bounce",
							children: "Edit Points"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => handleToggleBlock(user),
							className: `px-2.5 py-1 rounded-lg font-bold text-[10px] tap-bounce ${user.isBlocked ? "bg-emerald-950 text-emerald-300 border border-emerald-800" : "bg-rose-950 text-rose-300 border border-rose-800"}`,
							children: user.isBlocked ? "Unblock" : "Block"
						})]
					})]
				}, user.uid))
			}),
			editingUser && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-70 flex items-center justify-center p-3 bg-black/80 backdrop-blur-xs animate-fadeIn",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-slate-900 border border-slate-700 rounded-3xl p-5 max-w-xs w-full space-y-3 text-white",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h5", {
							className: "font-black text-sm",
							children: ["Edit Points for ", editingUser.displayName || "User"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-[10px] text-slate-400 block mb-1",
							children: "Total Points Balance"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: 0,
							value: newPoints,
							onChange: (e) => setNewPoints(Number(e.target.value)),
							className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono font-bold"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setEditingUser(null),
								className: "flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl font-bold",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: handleSavePoints,
								disabled: savingPoints,
								className: "flex-1 py-2 bg-amber-600 hover:bg-amber-500 text-white font-black rounded-xl",
								children: savingPoints ? "Saving..." : "Save Points"
							})]
						})
					]
				})
			})
		]
	});
};
var AdminSponsorRequestsPanel = () => {
	const { success, warning } = useHaptics();
	const [requests, setRequests] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [filter, setFilter] = (0, import_react.useState)("pending");
	const [approvingReq, setApprovingReq] = (0, import_react.useState)(null);
	const [startDate, setStartDate] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [endDate, setEndDate] = (0, import_react.useState)(() => {
		const d = /* @__PURE__ */ new Date();
		d.setDate(d.getDate() + 15);
		return d.toISOString().slice(0, 10);
	});
	const [targetReach, setTargetReach] = (0, import_react.useState)(2e4);
	const [submittingAction, setSubmittingAction] = (0, import_react.useState)(false);
	const [actionNotice, setActionNotice] = (0, import_react.useState)(null);
	const [rejectingReqId, setRejectingReqId] = (0, import_react.useState)(null);
	const [rejectReasonText, setRejectReasonText] = (0, import_react.useState)("Does not meet family-friendly guidelines");
	const fetchRequests = async () => {
		setLoading(true);
		try {
			const data = await loadAllSponsorRequestsForAdmin();
			setRequests(data);
		} catch (e) {
			console.warn("Error fetching sponsor requests:", e);
		} finally {
			setLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		fetchRequests();
	}, []);
	const handleOpenApproveModal = (req) => {
		soundService.playClick();
		setApprovingReq(req);
		const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		setStartDate(today);
		const end = /* @__PURE__ */ new Date();
		end.setDate(end.getDate() + (req.packageDurationDays || 15));
		setEndDate(end.toISOString().slice(0, 10));
		setTargetReach(req.packageReach || 2e4);
	};
	const handleConfirmApproval = async (e) => {
		e.preventDefault();
		if (!approvingReq) return;
		setSubmittingAction(true);
		setActionNotice(null);
		try {
			await approveSponsorRequest(approvingReq.id, startDate, endDate, Number(targetReach));
			soundService.playFanfare();
			success();
			setActionNotice(`✓ Request for "${approvingReq.businessName}" approved! Ad is now LIVE until ${endDate} or ${targetReach.toLocaleString()} users reached.`);
			setApprovingReq(null);
			await fetchRequests();
			setTimeout(() => setActionNotice(null), 4e3);
		} catch (err) {
			warning();
			setActionNotice("Error approving request: " + err.message);
		} finally {
			setSubmittingAction(false);
		}
	};
	const handleReject = async (req) => {
		const reason = rejectReasonText.trim() || "Does not meet family-friendly guidelines";
		soundService.playClick();
		try {
			await rejectSponsorRequest(req.id, reason);
			success();
			setRejectingReqId(null);
			setActionNotice(`Rejected sponsor request from "${req.businessName}".`);
			await fetchRequests();
		} catch (err) {
			warning();
			setActionNotice("Error rejecting: " + (err?.message || "Unknown error"));
		}
	};
	const filtered = requests.filter((r) => {
		if (filter === "all") return true;
		return r.status === filter;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4 space-y-4 text-xs",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between pb-2 border-b border-slate-700",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "font-black text-sm text-white",
					children: "Sponsor Requests (Advertiser Leads)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-slate-400",
					children: "Review incoming package buy requests, set schedule dates, and publish ads directly"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: fetchRequests,
					className: "text-amber-400 hover:text-amber-300 font-bold text-[11px]",
					children: "Refresh Leads"
				})]
			}),
			actionNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-3 bg-emerald-950 border border-emerald-700 text-emerald-300 rounded-xl font-bold",
				children: actionNotice
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800",
				children: [
					"pending",
					"approved",
					"rejected",
					"all"
				].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setFilter(tab),
					className: `flex-1 py-1.5 rounded-lg font-bold text-[11px] capitalize tap-bounce transition-all ${filter === tab ? "bg-purple-600 text-white shadow-xs" : "text-slate-400 hover:text-white"}`,
					children: tab
				}, tab))
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "py-8 text-center text-slate-400",
				children: "Loading sponsor requests..."
			}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-6 bg-slate-950 rounded-2xl text-center text-slate-400 border border-slate-800",
				children: [
					"No ",
					filter !== "all" ? filter : "",
					" sponsor requests found."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: filtered.map((req) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3.5 bg-slate-950 rounded-2xl border border-slate-800 space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
								className: "font-black text-sm text-white",
								children: req.businessName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] text-slate-400",
								children: ["Contact Person: ", req.name]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${req.status === "approved" ? "bg-emerald-950 text-emerald-300 border border-emerald-800" : req.status === "rejected" ? "bg-rose-950 text-rose-300 border border-rose-800" : "bg-amber-950 text-amber-300 border border-amber-800"}`,
									children: req.status
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-amber-400 font-mono font-bold mt-0.5",
									children: [
										"$",
										req.packagePriceUSD,
										" USD (",
										req.packageName,
										")"
									]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 bg-slate-900 rounded-xl space-y-1 text-[11px]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-slate-300 font-bold flex items-center justify-between",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Ad Title: ", req.adTitle] })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-slate-400 text-[10px] flex items-center gap-1.5 truncate",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3 text-purple-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: req.adLink,
										target: "_blank",
										rel: "noreferrer",
										className: "text-purple-300 hover:underline truncate",
										children: req.adLink
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-slate-400 text-[10px] flex items-center gap-2 pt-1 border-t border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["📱 Contact: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-white",
										children: req.contact
									})] }), req.startDate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"• Active: ",
										req.startDate,
										" to ",
										req.endDate
									] })]
								})
							]
						}),
						req.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleOpenApproveModal(req),
									className: "flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl tap-bounce flex items-center justify-center gap-1 shadow-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Approve & Set Schedule" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setRejectReasonText("Does not meet family-friendly guidelines");
										setRejectingReqId(rejectingReqId === req.id ? null : req.id);
									},
									className: "px-3 py-1.5 bg-rose-950/80 hover:bg-rose-900 text-rose-300 font-bold rounded-xl tap-bounce border border-rose-800",
									children: "Reject"
								})]
							}), rejectingReqId === req.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-2.5 bg-slate-900 border border-rose-800/70 rounded-xl space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[10px] font-bold text-rose-300 block",
										children: "Rejection reason (saved to records):"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: rejectReasonText,
										onChange: (e) => setRejectReasonText(e.target.value),
										className: "w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-white text-xs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-2 justify-end",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setRejectingReqId(null),
											className: "px-2.5 py-1 bg-slate-800 text-slate-300 rounded-lg font-bold text-[11px]",
											children: "Cancel"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleReject(req),
											className: "px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold text-[11px]",
											children: "Confirm Reject"
										})]
									})
								]
							})]
						})
					]
				}, req.id))
			}),
			approvingReq && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-70 flex items-center justify-center p-3 bg-black/85 backdrop-blur-xs animate-fadeIn",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleConfirmApproval,
					className: "bg-slate-900 border-2 border-emerald-600 rounded-3xl p-5 max-w-sm w-full space-y-3.5 text-white shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between pb-1 border-b border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h5", {
								className: "font-black text-sm text-emerald-400 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Approve & Launch Sponsor Ad" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setApprovingReq(null),
								className: "text-slate-400 hover:text-white",
								children: "✕"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-300",
							children: [
								"Set the active running period for ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: approvingReq.businessName }),
								". The ad will automatically go live and expire once either the end date passes or the user reach is satisfied."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-[10px] text-slate-400 block mb-1",
							children: "Start Date (Ad goes live)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "date",
							required: true,
							value: startDate,
							onChange: (e) => setStartDate(e.target.value),
							className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-[10px] text-slate-400 block mb-1",
							children: "End Date (Auto-stops)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "date",
							required: true,
							value: endDate,
							onChange: (e) => setEndDate(e.target.value),
							className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-[10px] text-slate-400 block mb-1",
							children: "Target User Reach (Impressions Limit)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: 100,
							required: true,
							value: targetReach,
							onChange: (e) => setTargetReach(Number(e.target.value)),
							className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none font-mono"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setApprovingReq(null),
								className: "flex-1 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: submittingAction,
								className: "flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl shadow-md disabled:opacity-50",
								children: submittingAction ? "Publishing..." : "Approve & Launch"
							})]
						})
					]
				})
			})
		]
	});
};
var AdminLearnManagerPanel = () => {
	const { success } = useHaptics();
	const [subTab, setSubTab] = (0, import_react.useState)("quiz");
	const [customQuestions, setCustomQuestions] = (0, import_react.useState)(() => {
		try {
			return JSON.parse(localStorage.getItem("joyearn_custom_quiz_questions") || "[]");
		} catch {
			return [];
		}
	});
	const [showAddQuiz, setShowAddQuiz] = (0, import_react.useState)(false);
	const [confirmDeleteQuestionId, setConfirmDeleteQuestionId] = (0, import_react.useState)(null);
	const [qText, setQText] = (0, import_react.useState)("");
	const [qUrdu, setQUrdu] = (0, import_react.useState)("");
	const [opt0, setOpt0] = (0, import_react.useState)("");
	const [opt1, setOpt1] = (0, import_react.useState)("");
	const [opt2, setOpt2] = (0, import_react.useState)("");
	const [opt3, setOpt3] = (0, import_react.useState)("");
	const [correctIdx, setCorrectIdx] = (0, import_react.useState)(0);
	const [category, setCategory] = (0, import_react.useState)("Science");
	const [points, setPoints] = (0, import_react.useState)(100);
	const handleSaveQuestion = async (e) => {
		e.preventDefault();
		const newQ = {
			id: "quiz_" + Date.now(),
			question: qText.trim(),
			urduQuestion: qUrdu.trim(),
			options: [
				opt0.trim(),
				opt1.trim(),
				opt2.trim(),
				opt3.trim()
			],
			correctIndex: Number(correctIdx),
			category,
			points: Number(points)
		};
		const next = [newQ, ...customQuestions];
		setCustomQuestions(next);
		try {
			localStorage.setItem("joyearn_custom_quiz_questions", JSON.stringify(next));
			const db = getFirestoreDB();
			if (db) {
				const qRef = doc(db, "custom_quiz_questions", newQ.id);
				await setDoc(qRef, newQ);
			}
		} catch {}
		soundService.playFanfare();
		success();
		setShowAddQuiz(false);
		setQText("");
		setQUrdu("");
		setOpt0("");
		setOpt1("");
		setOpt2("");
		setOpt3("");
	};
	const handleDeleteQuestion = async (id) => {
		if (confirmDeleteQuestionId !== id) {
			soundService.playClick();
			setConfirmDeleteQuestionId(id);
			return;
		}
		setConfirmDeleteQuestionId(null);
		const next = customQuestions.filter((q) => q.id !== id);
		setCustomQuestions(next);
		try {
			localStorage.setItem("joyearn_custom_quiz_questions", JSON.stringify(next));
		} catch {}
		success();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-4 space-y-4 text-xs",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between pb-2 border-b border-slate-700",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
				className: "font-black text-sm text-white",
				children: "Learn Curriculum Manager"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-slate-400",
				children: "Edit and add educational quiz questions, explanations and phonics"
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setSubTab("quiz"),
					className: `px-3 py-1 rounded-lg font-bold text-xs ${subTab === "quiz" ? "bg-purple-600 text-white" : "bg-slate-800 text-slate-400"}`,
					children: "Quiz Bank"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setSubTab("letters"),
					className: `px-3 py-1 rounded-lg font-bold text-xs ${subTab === "letters" ? "bg-purple-600 text-white" : "bg-slate-800 text-slate-400"}`,
					children: "Letters & Phonics"
				})]
			})]
		}), subTab === "quiz" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-bold text-slate-300",
						children: [
							"Custom Questions (",
							customQuestions.length,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setShowAddQuiz(!showAddQuiz),
						className: "px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl flex items-center gap-1.5 tap-bounce",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Question" })]
					})]
				}),
				showAddQuiz && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSaveQuestion,
					className: "p-4 bg-slate-950 rounded-2xl border border-purple-500/50 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
							className: "font-bold text-white text-xs",
							children: "New Educational Question"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-[10px] text-slate-400 block mb-0.5",
							children: "Question (English) *"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							required: true,
							value: qText,
							onChange: (e) => setQText(e.target.value),
							placeholder: "e.g. Which planet is closest to the Sun?",
							className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "text-[10px] text-slate-400 block mb-0.5",
							children: "Question (Urdu Translation)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: qUrdu,
							onChange: (e) => setQUrdu(e.target.value),
							placeholder: "کون سا سیارہ سورج کے سب سے قریب ہے؟",
							className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-serif"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[10px] text-slate-400 block mb-0.5",
									children: "Option 1"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: opt0,
									onChange: (e) => setOpt0(e.target.value),
									placeholder: "Mercury",
									className: "w-full px-2.5 py-1 bg-slate-900 border border-slate-700 rounded-lg text-white"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[10px] text-slate-400 block mb-0.5",
									children: "Option 2"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: opt1,
									onChange: (e) => setOpt1(e.target.value),
									placeholder: "Venus",
									className: "w-full px-2.5 py-1 bg-slate-900 border border-slate-700 rounded-lg text-white"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[10px] text-slate-400 block mb-0.5",
									children: "Option 3"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: opt2,
									onChange: (e) => setOpt2(e.target.value),
									placeholder: "Mars",
									className: "w-full px-2.5 py-1 bg-slate-900 border border-slate-700 rounded-lg text-white"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[10px] text-slate-400 block mb-0.5",
									children: "Option 4"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: opt3,
									onChange: (e) => setOpt3(e.target.value),
									placeholder: "Jupiter",
									className: "w-full px-2.5 py-1 bg-slate-900 border border-slate-700 rounded-lg text-white"
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[10px] text-slate-400 block mb-0.5",
									children: "Correct Option"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: correctIdx,
									onChange: (e) => setCorrectIdx(Number(e.target.value)),
									className: "w-full px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-white",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 0,
											children: "Option 1"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 1,
											children: "Option 2"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 2,
											children: "Option 3"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: 3,
											children: "Option 4"
										})
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[10px] text-slate-400 block mb-0.5",
									children: "Category"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: category,
									onChange: (e) => setCategory(e.target.value),
									className: "w-full px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-white",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Science",
											children: "Science"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "General Knowledge",
											children: "General Knowledge"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "History",
											children: "History"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "Nature",
											children: "Nature"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "English & Vocabulary",
											children: "Vocabulary"
										})
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[10px] text-slate-400 block mb-0.5",
									children: "Reward Points"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									value: points,
									onChange: (e) => setPoints(Number(e.target.value)),
									className: "w-full px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono"
								})] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowAddQuiz(false),
								className: "flex-1 py-1.5 bg-slate-800 text-slate-300 rounded-xl",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "flex-1 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl",
								children: "Save Question"
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: customQuestions.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-bold text-white text-xs",
									children: q.question
								}),
								q.urduQuestion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-slate-400 font-serif",
									children: q.urduQuestion
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[9px] text-purple-400 mt-0.5",
									children: [
										q.category,
										" • Correct: ",
										q.options[q.correctIndex || 0],
										" • ",
										q.points,
										" Pts"
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => handleDeleteQuestion(q.id),
							className: `px-2 h-7 rounded-lg flex items-center justify-center tap-bounce text-[10px] font-bold ${confirmDeleteQuestionId === q.id ? "bg-rose-600 text-white" : "bg-rose-950/60 text-rose-400 hover:text-rose-300"}`,
							title: confirmDeleteQuestionId === q.id ? "Click again to delete" : "Delete question",
							children: confirmDeleteQuestionId === q.id ? "Confirm?" : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
						})]
					}, q.id))
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
						className: "font-bold text-white text-xs",
						children: "Curriculum Letter Audio & Phonics"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-400",
						children: "Letters automatically use high-fidelity Web Speech Synthesis for accurate English & Urdu pronunciations. Sounds start reliably upon initial user interaction."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-4 sm:grid-cols-6 gap-2 pt-1",
						children: [
							"A - Apple",
							"B - Ball",
							"C - Cat",
							"D - Dog",
							"E - Elephant",
							"F - Fish"
						].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-2 bg-slate-900 rounded-xl border border-slate-800 text-center font-bold text-slate-300",
							children: item
						}, item))
					})
				]
			})
		})]
	});
};
// src/components/AdminAdMobAnalyticsPanel.tsx
var FORMAT_LABELS = {
	banner: "Adaptive Banner",
	native: "Native Advanced",
	interstitial: "Interstitial",
	rewarded: "Rewarded Video (Perks)",
	rewarded_interstitial: "Rewarded Interstitial (Perks)",
	app_open: "App Open (Android)"
};
function formatSlotBadge(state) {
	switch (state) {
		case "ready": return {
			label: "READY",
			cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
		};
		case "loading": return {
			label: "LOADING",
			cls: "bg-sky-500/20 text-sky-300 border-sky-500/40"
		};
		case "showing": return {
			label: "SHOWING",
			cls: "bg-violet-500/20 text-violet-300 border-violet-500/40"
		};
		case "dismissed": return {
			label: "DISMISSED",
			cls: "bg-teal-500/20 text-teal-300 border-teal-500/40"
		};
		case "reloading": return {
			label: "RELOADING",
			cls: "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
		};
		case "recovering": return {
			label: "RECOVERING",
			cls: "bg-lime-500/20 text-lime-300 border-lime-500/40"
		};
		case "backoff": return {
			label: "RETRY BACKOFF",
			cls: "bg-amber-500/20 text-amber-300 border-amber-500/40"
		};
		case "expired": return {
			label: "EXPIRED",
			cls: "bg-orange-500/20 text-orange-300 border-orange-500/40"
		};
		case "failed":
		case "unavailable": return {
			label: state.toUpperCase(),
			cls: "bg-rose-500/20 text-rose-300 border-rose-500/40"
		};
		case "uninitialized": return {
			label: "NOT INIT",
			cls: "bg-slate-800 text-slate-400 border-slate-700"
		};
		default: return {
			label: "IDLE",
			cls: "bg-slate-800 text-slate-300 border-slate-700"
		};
	}
}
function unitModeBadge(mode, isValidFormat) {
	if (!isValidFormat || mode === "invalid") return {
		label: "INVALID FORMAT",
		cls: "bg-rose-500/20 text-rose-300 border-rose-500/40"
	};
	if (mode === "unset") return {
		label: "UNSET",
		cls: "bg-rose-500/20 text-rose-300 border-rose-500/40"
	};
	if (mode === "test") return {
		label: "TEST ID",
		cls: "bg-amber-500/20 text-amber-300 border-amber-500/40"
	};
	return {
		label: "LIVE PROD",
		cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
	};
}
function trafficBadge(clsType) {
	switch (clsType) {
		case "production_sdk": return {
			label: "Live Production SDK",
			cls: "text-emerald-400"
		};
		case "google_test_ids": return {
			label: "Google Test IDs",
			cls: "text-amber-300"
		};
		case "web_adsense": return {
			label: "Web AdSense",
			cls: "text-sky-300"
		};
		case "external_wrapper_managed": return {
			label: "Wrapper-Managed (AppCreator24)",
			cls: "text-indigo-300"
		};
		default: return {
			label: "Web Preview Idle",
			cls: "text-slate-300"
		};
	}
}
var AdminAdMobAnalyticsPanel = () => {
	const [report, setReport] = (0, import_react.useState)(() => adMobManager.getAnalyticsReport());
	const [appAdsCheck, setAppAdsCheck] = (0, import_react.useState)(null);
	const [prodAppAdsCheck, setProdAppAdsCheck] = (0, import_react.useState)(null);
	const [checkingAppAds, setCheckingAppAds] = (0, import_react.useState)(false);
	const [inspectorStatus, setInspectorStatus] = (0, import_react.useState)(null);
	const [copiedDiag, setCopiedDiag] = (0, import_react.useState)(false);
	const [adsCfg, setAdsCfg] = (0, import_react.useState)(() => adMobManager.getConfig());
	const updateAdControl = (partial) => {
		const next = adMobManager.updateConfig(partial);
		setAdsCfg(next);
	};
	const handleRefresh = () => {
		adMobManager.initializeAdMob();
		adMobManager.syncNativeDiagnostics();
		setReport(adMobManager.getAnalyticsReport());
	};
	const handlePreloadSlots = () => {
		adMobManager.retryNativeConsentAndPreload();
		adMobManager.syncNativeDiagnostics();
		setReport(adMobManager.getAnalyticsReport());
	};
	const handleOpenAdInspector = async () => {
		setInspectorStatus("Opening Ad Inspector...");
		const res = await adMobManager.openNativeAdInspector();
		setInspectorStatus(res.opened ? "Ad Inspector closed." : res.error || "Unavailable in browser preview.");
		handleRefresh();
	};
	const handleCheckAppAds = async () => {
		setCheckingAppAds(true);
		const [localRes, prodRes] = await Promise.all([adMobManager.checkAppAdsTxtStatus("/app-ads.txt"), adMobManager.checkAppAdsTxtStatus(PRODUCTION_APP_ADS_URL)]);
		setAppAdsCheck(localRes);
		setProdAppAdsCheck(prodRes);
		setCheckingAppAds(false);
	};
	(0, import_react.useEffect)(() => {
		handleCheckAppAds();
	}, []);
	const snapshot = adMobManager.buildDiagnosticsSnapshot(prodAppAdsCheck ?? appAdsCheck);
	const matchRate = snapshot.matchRatePct.toFixed(1);
	const fillRate = snapshot.fillRatePct.toFixed(1);
	const showRate = snapshot.showRatePct.toFixed(1);
	const ecpm = snapshot.ecpmUsd.toFixed(2);
	const trafficInfo = trafficBadge(snapshot.trafficClassification);
	const handleCopyDiagnostics = async () => {
		try {
			const sanitizedPayload = {
				generatedAt: snapshot.generatedAt,
				appVersion: snapshot.appVersion,
				sdkStatus: snapshot.sdkStatus,
				trafficClassification: snapshot.trafficClassification,
				isUsingTestIds: snapshot.isUsingTestIds,
				missingProductionKeys: snapshot.missingProductionKeys,
				duplicateUnitWarnings: snapshot.duplicateUnitWarnings,
				networkOnline: snapshot.networkOnline,
				consentStatus: snapshot.consentStatus,
				umpStatus: snapshot.umpStatus,
				canRequestAds: snapshot.canRequestAds,
				mediationAdaptersReady: snapshot.mediationAdaptersReady,
				mediationAdapterCount: snapshot.mediationAdapterCount,
				totals: {
					requests: snapshot.totalRequests,
					matched: snapshot.totalMatched,
					loaded: snapshot.totalLoaded,
					impressions: snapshot.totalImpressions,
					clicks: snapshot.totalClicks,
					matchRatePct: snapshot.matchRatePct,
					fillRatePct: snapshot.fillRatePct,
					showRatePct: snapshot.showRatePct,
					noFillErrors: snapshot.totalNoFillErrors,
					failedAdLoads: snapshot.totalFailedLoads,
					loadErrors: snapshot.totalLoadErrors,
					showErrors: snapshot.totalShowErrors
				},
				perFormat: snapshot.perFormat,
				unitAudit: snapshot.unitAudit.map((u) => ({
					key: u.key,
					label: u.label,
					envKey: u.envKey,
					androidKey: u.androidKey,
					redactedId: u.redactedId,
					mode: u.mode,
					isValidFormat: u.isValidFormat,
					duplicateWithKeys: u.duplicateWithKeys
				})),
				localAppAdsCheck: appAdsCheck,
				cloudflareAppAdsCheck: prodAppAdsCheck,
				appAdsStatus: snapshot.appAdsStatus,
				readinessBlockers: snapshot.readinessBlockers
			};
			if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(JSON.stringify(sanitizedPayload, null, 2));
				setCopiedDiag(true);
				setTimeout(() => setCopiedDiag(false), 2500);
			}
		} catch {}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-slate-900 border border-slate-700/80 rounded-2xl p-4 space-y-4 text-white",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-4 h-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-black",
						children: "Smart AdMob Delivery & Revenue Telemetry"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-400",
						children: "All 6 formats • Factual local SDK telemetry & reporting API only (no fabricated revenue)"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void handleCopyDiagnostics(),
							className: "px-2.5 py-1.5 rounded-xl bg-emerald-700/80 hover:bg-emerald-600 border border-emerald-500/50 text-xs font-bold flex items-center gap-1.5",
							children: [copiedDiag ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedDiag ? "Copied Report" : "Copy Diagnostics" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void handleOpenAdInspector(),
							className: "px-2.5 py-1.5 rounded-xl bg-amber-600/90 hover:bg-amber-500 border border-amber-400/50 text-xs font-bold flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ad Inspector" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handlePreloadSlots,
							className: "px-2.5 py-1.5 rounded-xl bg-indigo-600/90 hover:bg-indigo-500 border border-indigo-400/50 text-xs font-bold flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Retry UMP & Preload" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleRefresh,
							className: "px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Refresh" })]
						})
					]
				})]
			}),
			inspectorStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-amber-200",
				children: inspectorStatus
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-6 gap-2 text-[11px]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950/90 border border-slate-800 rounded-xl p-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-slate-400 font-semibold",
							children: "SDK Status"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-black text-amber-300 mt-0.5 truncate",
							children: report.sdkStatus
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950/90 border border-slate-800 rounded-xl p-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-slate-400 font-semibold",
							children: "Traffic Attribution"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: `font-black mt-0.5 truncate ${trafficInfo.cls}`,
							children: trafficInfo.label
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950/90 border border-slate-800 rounded-xl p-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-slate-400 font-semibold flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-3 h-3" }), " Device"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-black text-slate-200 mt-0.5 truncate",
							children: report.deviceDiagnostics.deviceBucket
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950/90 border border-slate-800 rounded-xl p-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-slate-400 font-semibold flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, { className: "w-3 h-3" }), " Network"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-black text-sky-300 mt-0.5 truncate",
							children: report.networkOnline ? report.deviceDiagnostics.connectionType : "offline"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950/90 border border-slate-800 rounded-xl p-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-slate-400 font-semibold flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3 h-3" }), " UMP / Region"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-black text-slate-200 mt-0.5 truncate",
							children: [
								report.umpStatus && report.umpStatus !== "unknown" ? report.umpStatus : report.consentStatus,
								" • ",
								report.regionLocale
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950/90 border border-slate-800 rounded-xl p-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-slate-400 font-semibold",
							children: "Adapters Ready"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-black text-emerald-300 mt-0.5 truncate",
							children: report.mediationAdapterCount ? `${report.mediationAdaptersReady || 0}/${report.mediationAdapterCount}` : "SDK pending"
						})]
					})
				]
			}),
			(report.isUsingTestIds || snapshot.duplicateUnitWarnings.length > 0 || !report.reportingApiConnected || appAdsCheck?.status !== "verified" || prodAppAdsCheck?.status !== "verified") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-amber-950/50 border border-amber-700/60 rounded-xl p-3 text-xs text-amber-200 space-y-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-black flex items-center gap-1.5 text-amber-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Production AdMob & Fill Rate Readiness Checklist" })]
					}),
					report.isUsingTestIds && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px]",
						children: [
							"• Currently running official Google Test IDs. Supply the",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [snapshot.missingProductionKeys.length, " missing production keys"] }),
							" (",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "text-amber-100",
								children: snapshot.missingProductionKeys.join(", ")
							}),
							") in",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "text-amber-100",
								children: "android-studio-project/local.properties"
							}),
							" &",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "text-amber-100",
								children: "VITE_ADMOB_*"
							}),
							" before Play Store release."
						]
					}),
					snapshot.duplicateUnitWarnings.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-rose-200",
						children: [
							"• ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Duplicate Unit ID Warning" }),
							": ",
							snapshot.duplicateUnitWarnings.join(" | ")
						]
					}),
					!report.reportingApiConnected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px]",
						children: [
							"• Google AdMob Reporting API is not connected (",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "text-amber-100",
								children: "VITE_ADMOB_REPORTING_ENDPOINT"
							}),
							" must be a valid HTTPS URL, not an Ad Unit ID); estimated earnings & eCPM remain ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "$0.00" }),
							" until connected (never confirmed payout)."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 text-[11px] pt-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"• ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Local app-ads.txt" }),
								" (/app-ads.txt):",
								" ",
								appAdsCheck ? appAdsCheck.details : "Checking bundled asset..."
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"• ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Live Cloudflare app-ads.txt" }),
								" (",
								"https://joyearn.fatimakiduniya362.workers.dev/app-ads.txt",
								"):",
								" ",
								prodAppAdsCheck ? prodAppAdsCheck.details : "Checking live Cloudflare worker..."
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void handleCheckAppAds(),
							disabled: checkingAppAds,
							className: "px-2 py-1 rounded bg-amber-900/80 hover:bg-amber-800 text-amber-100 font-bold text-[10px] shrink-0",
							children: checkingAppAds ? "Checking..." : "Re-check app-ads.txt"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-bold",
							children: "Requests"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base font-black text-white tabular-nums",
							children: snapshot.totalRequests
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-bold",
							children: "Matched"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base font-black text-sky-400 tabular-nums",
							children: snapshot.totalMatched
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-bold",
							children: "Match Rate"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-base font-black text-white tabular-nums",
							children: [matchRate, "%"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-bold",
							children: "Loaded"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base font-black text-indigo-300 tabular-nums",
							children: snapshot.totalLoaded
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-bold",
							children: "Impressions"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base font-black text-emerald-400 tabular-nums",
							children: snapshot.totalImpressions
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-bold",
							children: "Show Rate"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-base font-black text-white tabular-nums",
							children: [showRate, "%"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-bold",
							children: "Fill Rate"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-base font-black text-indigo-300 tabular-nums",
							children: [fillRate, "%"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-bold",
							children: "Clicks"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base font-black text-pink-300 tabular-nums",
							children: snapshot.totalClicks
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-bold",
							children: "NO FILL"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base font-black text-amber-300 tabular-nums",
							children: snapshot.totalNoFillErrors
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-bold",
							children: "Failed Loads"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base font-black text-rose-300 tabular-nums",
							children: snapshot.totalFailedLoads
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2",
				children: ALL_AD_FORMATS.map((f) => {
					const slot = report.slotHealth[f];
					const badge = formatSlotBadge(slot?.state || "idle");
					const m = snapshot.perFormat[f];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950/90 border border-slate-800 rounded-xl p-2.5 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10.5px] font-bold text-slate-200 truncate",
								children: FORMAT_LABELS[f]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `px-1.5 py-0.5 text-[9px] font-black rounded border ${badge.cls}`,
								children: badge.label
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-[10px] text-slate-400 tabular-nums",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Req ", m.requests] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Imp ", m.impressions] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Match ",
									m.matchRatePct.toFixed(0),
									"%"
								] })
							]
						})]
					}, f);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950 border border-slate-800 rounded-xl p-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-bold",
							children: "eCPM (Reported)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-black text-emerald-300 tabular-nums",
							children: ["$", ecpm]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950 border border-slate-800 rounded-xl p-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-bold",
							children: "Est. Daily Earnings"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-black text-emerald-300 tabular-nums",
							children: ["$", snapshot.totalDailyRevenueUsd.toFixed(2)]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-950 border border-slate-800 rounded-xl p-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-slate-400 font-bold",
							children: "Monthly Reported"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-black text-emerald-300 tabular-nums",
							children: ["$", (snapshot.monthlyReportedRevenueUsd || 0).toFixed(2)]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-[11px] border-collapse",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-slate-800 text-slate-400",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1.5 pr-2 font-bold",
								children: "Format"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1.5 px-2 font-bold",
								children: "Slot State"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1.5 px-2 font-bold text-right",
								children: "Req"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1.5 px-2 font-bold text-right",
								children: "Match"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1.5 px-2 font-bold text-right",
								children: "Match %"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1.5 px-2 font-bold text-right",
								children: "Imp"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1.5 px-2 font-bold text-right",
								children: "Show %"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1.5 px-2 font-bold text-right",
								children: "Clicks"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1.5 px-2 font-bold text-right",
								children: "NO_FILL"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1.5 px-2 font-bold text-right",
								children: "Failed Loads"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1.5 pl-2 font-bold text-right",
								children: "Rev"
							})
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: ALL_AD_FORMATS.map((f) => {
						const row = snapshot.perFormat[f];
						const slot = report.slotHealth[f];
						const badge = formatSlotBadge(slot?.state || "idle");
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-slate-800/60",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 pr-2 font-semibold text-slate-200",
									children: FORMAT_LABELS[f]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `inline-block px-1.5 py-0.5 text-[9.5px] font-black rounded border ${badge.cls}`,
										children: badge.label
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2 text-right tabular-nums",
									children: row.requests
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2 text-right tabular-nums text-sky-300",
									children: row.matched
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-1.5 px-2 text-right tabular-nums text-slate-200",
									children: [row.matchRatePct.toFixed(1), "%"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2 text-right tabular-nums text-emerald-300",
									children: row.impressions
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-1.5 px-2 text-right tabular-nums text-slate-200",
									children: [row.showRatePct.toFixed(1), "%"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2 text-right tabular-nums text-pink-300",
									children: row.clicks
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2 text-right tabular-nums text-amber-300",
									children: row.noFillErrors
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-1.5 px-2 text-right tabular-nums text-rose-300",
									children: row.failedAdLoads
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-1.5 pl-2 text-right tabular-nums text-emerald-300",
									children: ["$", row.reportedRevenueUsd.toFixed(2)]
								})
							]
						}, f);
					}) })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
					className: "cursor-pointer font-bold text-slate-300 select-none",
					children: [
						"Per-Format SDK Diagnostics (Redacted / v",
						report.appVersion,
						" • ",
						report.deviceModel,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left text-[10px] border-collapse",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-slate-800 text-slate-400",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1 pr-2 font-bold",
									children: "Format"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1 px-2 font-bold",
									children: "Unit (Redacted)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1 px-2 font-bold",
									children: "Load / Show"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1 px-2 font-bold",
									children: "Ad Source / Mediation"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1 px-2 font-bold",
									children: "Reward / SSV"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1 px-2 font-bold",
									children: "Retry"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1 pl-2 font-bold",
									children: "Last Activity"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: ALL_AD_FORMATS.map((f) => {
							const slot = report.slotHealth[f];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b border-slate-800/50 text-slate-300",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-1 pr-2 font-bold text-slate-200",
										children: FORMAT_LABELS[f]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-1 px-2 font-mono text-slate-400",
										children: slot?.redactedUnitId || "unset"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-1 px-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sky-300",
												children: slot?.loadStatus || "idle"
											}),
											" / ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-emerald-300",
												children: slot?.showStatus || "idle"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-1 px-2 text-slate-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "truncate max-w-[180px]",
											title: slot?.mediationSummary || "",
											children: [slot?.adSourceName || "AdMob Default", slot?.loadLatencyMs ? ` (${slot.loadLatencyMs}ms)` : ""]
										}), slot?.mediationSummary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[9px] text-slate-500 truncate max-w-[180px]",
											children: slot.mediationSummary
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-1 px-2 text-amber-200",
										children: slot?.rewardVerificationStatus || "n/a"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-1 px-2 tabular-nums",
										children: [slot?.retryAttempts || 0, slot?.nextRetryAt ? ` (next ${new Date(slot.nextRetryAt).toISOString().slice(11, 19)}Z)` : ""]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-1 pl-2 font-mono text-slate-400",
										children: slot?.lastErrorAt ? `err:${slot.lastErrorAt.slice(11, 19)}Z` : slot?.lastShownAt ? `show:${slot.lastShownAt.slice(11, 19)}Z` : slot?.lastLoadedAt ? `load:${slot.lastLoadedAt.slice(11, 19)}Z` : slot?.lastRequestAt ? `req:${slot.lastRequestAt.slice(11, 19)}Z` : "none"
									})
								]
							}, f);
						}) })]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
						className: "cursor-pointer font-bold text-sky-300 select-none",
						children: "AppCreator24-Style Ad Controls (Live Enforcement)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-[10.5px]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 space-y-2 md:col-span-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-black text-slate-200",
										children: "Global & Format Controls"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center justify-between gap-2 text-slate-200 font-semibold cursor-pointer pb-1 border-b border-slate-800/80",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Global Ads Enabled (Master Switch)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-global-enabled",
											type: "checkbox",
											checked: adsCfg.adsEnabled !== false,
											onChange: (e) => updateAdControl({ adsEnabled: e.target.checked })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1.5 pt-0.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-center justify-between gap-2 text-slate-300 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Banner Ads" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													id: "ac24-fmt-banners",
													type: "checkbox",
													checked: adsCfg.bannersEnabled !== false,
													onChange: (e) => updateAdControl({ bannersEnabled: e.target.checked })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-center justify-between gap-2 text-slate-300 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Feed Native Ads" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													id: "ac24-fmt-native",
													type: "checkbox",
													checked: adsCfg.feedNativeEnabled !== false,
													onChange: (e) => updateAdControl({ feedNativeEnabled: e.target.checked })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-center justify-between gap-2 text-slate-300 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Games Interstitials" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													id: "ac24-fmt-games-int",
													type: "checkbox",
													checked: adsCfg.gamesInterstitialsEnabled !== false,
													onChange: (e) => updateAdControl({ gamesInterstitialsEnabled: e.target.checked })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-center justify-between gap-2 text-slate-300 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rewarded Perks" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													id: "ac24-fmt-rewarded",
													type: "checkbox",
													checked: adsCfg.rewardedPerksEnabled !== false,
													onChange: (e) => updateAdControl({ rewardedPerksEnabled: e.target.checked })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-center justify-between gap-2 text-slate-300 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sponsored Reels" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													id: "ac24-fmt-reels",
													type: "checkbox",
													checked: adsCfg.reelsSponsoredEnabled !== false,
													onChange: (e) => updateAdControl({ reelsSponsoredEnabled: e.target.checked })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "flex items-center justify-between gap-2 text-slate-300 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sponsored Stories" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													id: "ac24-fmt-stories",
													type: "checkbox",
													checked: adsCfg.storiesSponsoredEnabled !== false,
													onChange: (e) => updateAdControl({ storiesSponsoredEnabled: e.target.checked })
												})]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 pt-1 text-[10px] text-slate-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rewarded Interstitial (no unit ID provided)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-rose-300",
											children: "Disabled (Unset)"
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-black text-slate-200",
										children: "Banner Ads"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-banner-pos",
											className: "text-slate-400",
											children: "Position"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											id: "ac24-banner-pos",
											value: adsCfg.bannerPosition || "bottom",
											onChange: (e) => updateAdControl({ bannerPosition: e.target.value }),
											className: "bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "top",
													children: "Top"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "bottom",
													children: "Bottom"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "inactive",
													children: "Inactive"
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-banner-size",
											className: "text-slate-400",
											children: "Size"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											id: "ac24-banner-size",
											value: adsCfg.bannerSize || "normal",
											onChange: (e) => updateAdControl({ bannerSize: e.target.value }),
											className: "bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "normal",
												children: "Normal"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "large",
												children: "Large"
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-banner-cd",
											className: "text-slate-400",
											children: "Cooldown (sec, 0–300)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-banner-cd",
											type: "number",
											min: 0,
											max: 300,
											value: adsCfg.bannerCooldownSeconds ?? 30,
											onChange: (e) => updateAdControl({ bannerCooldownSeconds: Math.max(0, Math.min(300, Math.round(Number(e.target.value) || 0))) }),
											className: "w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-black text-slate-200",
										children: "Native Ad Placements (Sponsored)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center justify-between gap-2 text-slate-300 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "User Profile" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: adsCfg.nativeProfileEnabled !== false,
											onChange: (e) => updateAdControl({ nativeProfileEnabled: e.target.checked })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center justify-between gap-2 text-slate-300 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Main Menus (Home, Tasks, Learn, Games)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: adsCfg.nativeMenuEnabled !== false,
											onChange: (e) => updateAdControl({ nativeMenuEnabled: e.target.checked })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center justify-between gap-2 text-slate-300 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Submenus (Vlogs, Watch, Wallet, Settings)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: adsCfg.nativeSubmenuEnabled !== false,
											onChange: (e) => updateAdControl({ nativeSubmenuEnabled: e.target.checked })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 pt-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-native-every",
											className: "text-slate-400",
											children: "Every N Feed Items (2–20)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-native-every",
											type: "number",
											min: 2,
											max: 20,
											value: adsCfg.nativeAdEveryNItems ?? 4,
											onChange: (e) => updateAdControl({ nativeAdEveryNItems: Math.max(2, Math.min(20, Math.round(Number(e.target.value) || 4))) }),
											className: "w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-black text-slate-200",
										children: "Interstitial Frequencies & Caps"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-int-page",
											className: "text-slate-400",
											children: "Pages (2–15)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-int-page",
											type: "number",
											min: 2,
											max: 15,
											value: adsCfg.interstitialPageEveryN ?? 5,
											onChange: (e) => updateAdControl({ interstitialPageEveryN: Number(e.target.value) }),
											className: "w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-int-game",
											className: "text-slate-400",
											children: "Games (2–15 plays)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-int-game",
											type: "number",
											min: 2,
											max: 15,
											value: adsCfg.interstitialGameEveryN ?? 3,
											onChange: (e) => updateAdControl({ interstitialGameEveryN: Number(e.target.value) }),
											className: "w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-int-video",
											className: "text-slate-400",
											children: "Social Videos (2–20)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-int-video",
											type: "number",
											min: 2,
											max: 20,
											value: adsCfg.interstitialVideoEveryN ?? 5,
											onChange: (e) => updateAdControl({ interstitialVideoEveryN: Number(e.target.value) }),
											className: "w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-1.5 text-slate-400 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: Boolean(adsCfg.interstitialChatEnabled),
												onChange: (e) => updateAdControl({ interstitialChatEnabled: e.target.checked })
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Chat natural breaks (2–15)" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: 2,
											max: 15,
											disabled: !adsCfg.interstitialChatEnabled,
											value: adsCfg.interstitialChatEveryN ?? 8,
											onChange: (e) => updateAdControl({ interstitialChatEveryN: Number(e.target.value) }),
											className: "w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100 disabled:opacity-40"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-int-launch",
											className: "text-slate-400",
											children: "App Launch (0=off)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-int-launch",
											type: "number",
											min: 0,
											max: 20,
											value: adsCfg.interstitialAppLaunchEveryN ?? 3,
											onChange: (e) => updateAdControl({ interstitialAppLaunchEveryN: Number(e.target.value) }),
											className: "w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 pt-1 border-t border-slate-800/70",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-int-cd",
											className: "text-slate-400",
											children: "Cooldown (sec, 0–600)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-int-cd",
											type: "number",
											min: 0,
											max: 600,
											value: adsCfg.interstitialCooldownSeconds ?? 45,
											onChange: (e) => updateAdControl({ interstitialCooldownSeconds: Math.max(0, Math.min(600, Math.round(Number(e.target.value) || 0))) }),
											className: "w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-game-int-cd",
											className: "text-slate-400",
											children: "Game Cooldown (sec, 10–600)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-game-int-cd",
											type: "number",
											min: 10,
											max: 600,
											value: adsCfg.gameInterstitialCooldownSeconds ?? 60,
											onChange: (e) => updateAdControl({ gameInterstitialCooldownSeconds: Math.max(10, Math.min(600, Math.round(Number(e.target.value) || 60))) }),
											className: "w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-max-fs-day",
											className: "text-slate-400",
											children: "Daily Fullscreen Cap (1–100)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-max-fs-day",
											type: "number",
											min: 1,
											max: 100,
											value: adsCfg.maxFullscreenAdsPerDay ?? 30,
											onChange: (e) => updateAdControl({ maxFullscreenAdsPerDay: Math.max(1, Math.min(100, Math.round(Number(e.target.value) || 30))) }),
											className: "w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-black text-slate-200",
										children: "Rewarded Video & App Open"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-rew-interval",
											className: "text-slate-400",
											children: "Rewarded Interval"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											id: "ac24-rew-interval",
											value: adsCfg.rewardedInterval || "always",
											onChange: (e) => updateAdControl({ rewardedInterval: e.target.value }),
											className: "bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "always",
													children: "Always"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "once",
													children: "Once"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "1d",
													children: "Every 1 day"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "3d",
													children: "Every 3 days"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "7d",
													children: "Every 7 days"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "15d",
													children: "Every 15 days"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "30d",
													children: "Every 30 days"
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-max-rew-day",
											className: "text-slate-400",
											children: "Rewarded Daily Cap (1–100)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-max-rew-day",
											type: "number",
											min: 1,
											max: 100,
											value: adsCfg.maxRewardedAdsPerDay ?? 50,
											onChange: (e) => updateAdControl({ maxRewardedAdsPerDay: Math.max(1, Math.min(100, Math.round(Number(e.target.value) || 50))) }),
											className: "w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-rew-msg",
											className: "text-slate-400 block",
											children: "Pre-Watch Custom Message (non-cash perk)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-rew-msg",
											type: "text",
											maxLength: 240,
											placeholder: "Optional note shown before watching",
											value: adsCfg.rewardedCustomMessage || "",
											onChange: (e) => updateAdControl({ rewardedCustomMessage: e.target.value }),
											className: "w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-100 placeholder:text-slate-500"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center justify-between gap-2 text-slate-300 cursor-pointer pt-1 border-t border-slate-800/70",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "App Open on First Launch" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: Boolean(adsCfg.appOpenShowOnFirstLaunch),
											onChange: (e) => updateAdControl({ appOpenShowOnFirstLaunch: e.target.checked })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-ao-freq",
											className: "text-slate-400",
											children: "App Open Every N Launches"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-ao-freq",
											type: "number",
											min: 1,
											max: 20,
											value: adsCfg.appOpenLaunchFrequency ?? 2,
											onChange: (e) => updateAdControl({ appOpenLaunchFrequency: Number(e.target.value) }),
											className: "w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "ac24-ao-cd",
											className: "text-slate-400",
											children: "App Open Cooldown (sec, 0–3600)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "ac24-ao-cd",
											type: "number",
											min: 0,
											max: 3600,
											value: adsCfg.appOpenCooldownSeconds ?? 300,
											onChange: (e) => updateAdControl({ appOpenCooldownSeconds: Math.max(0, Math.min(3600, Math.round(Number(e.target.value) || 0))) }),
											className: "w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-slate-100"
										})]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2.5 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-2 text-[10px] text-slate-300 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-emerald-300",
								children: "Exemptions & Protections (Always Enforced):"
							}),
							" ",
							"Owner exemption (",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: adMobManager.isOwnerAdExempt() ? "Active for current session" : "Inactive" }),
							"), Shop Ad-Free pass exemption, zero-cash/zero-wallet reward policy, anti-duplicate nonce locking, and fullscreen anti-stacking gap are active."
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-amber-300",
							children: [
								"Configured: App ID ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "ca-app-pub-9417570083314502~5466787236" }),
								" with 5/6 unit slots (Banner, Native, Interstitial, Rewarded, App Open; Rewarded Interstitial unset & disabled) and ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "app-ads.txt" }),
								" for ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "pub-9417570083314502" }),
								". Live serving still depends on Google AdMob review, Play developer website verification, and deploying updated assets."
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				open: true,
				className: "bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
					className: "cursor-pointer font-bold text-slate-300 select-none",
					children: [
						"Ad Unit ID Configuration Verification (",
						report.isUsingTestIds ? "Test Mode Active" : "Live Production Configured",
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left text-[10px] border-collapse",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-slate-800 text-slate-400",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1 pr-2 font-bold",
									children: "Slot"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1 px-2 font-bold",
									children: "Env / Android Key"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1 px-2 font-bold",
									children: "Status"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-1 pl-2 font-bold",
									children: "Configured ID"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: snapshot.unitAudit.map((item) => {
							const badge = unitModeBadge(item.mode, item.isValidFormat);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b border-slate-800/50",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-1 pr-2 font-semibold text-slate-200",
										children: item.label
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-1 px-2 font-mono text-slate-400",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: item.envKey }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[9px] text-slate-500",
											children: item.androidKey
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-1 px-2 space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `inline-block px-1.5 py-0.5 text-[9px] font-black rounded border ${badge.cls}`,
											children: badge.label
										}), item.duplicateWithKeys.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "inline-block ml-1 px-1.5 py-0.5 text-[9px] font-black rounded border bg-rose-500/20 text-rose-300 border-rose-500/40",
											children: "DUPLICATE"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: `py-1 pl-2 font-mono truncate max-w-[240px] ${item.mode === "live" ? "text-emerald-300" : item.mode === "test" ? "text-amber-300" : "text-rose-300"}`,
										children: item.fullUnitId
									})
								]
							}, item.key);
						}) })]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				open: true,
				className: "bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "cursor-pointer font-bold text-slate-300 select-none",
					children: "Limited Ad Serving & JOY EARN LEARNER Account vs Code Audit"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[10.5px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-black text-emerald-300",
							children: "App Code Ready (Verify Keys Connected)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "space-y-1 text-slate-300 list-disc list-inside",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"Package ID matched: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "com.joyearn.rewards.learning" }),
									" (",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "AndroidManifest.xml" }),
									" & ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "build.gradle" }),
									")."
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"All 7 existing ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "JOY EARN LEARNER" }),
									" slots mapped to ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "local.properties" }),
									" & ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "VITE_ADMOB_*" }),
									" (no duplicates created)."
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"Embedded WebView (",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "JoyEarnWebViewActivity" }),
									"), ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: ".workers.dev" }),
									" bridge trust, UMP delay init, backoff retry & non-cash perk guard active (ECDSA SSV webhook ready at ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: PRODUCTION_ADMOB_SSV_CALLBACK_URL }),
									"; optional ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "VITE_ADMOB_SSV_VERIFY_ENDPOINT" }),
									" stays unset unless overriding same-origin verification)."
								] })
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-900/90 border border-amber-700/40 rounded-xl p-2.5 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-black text-amber-300",
							children: "AdMob & Play Console Actions (Cannot Be Bypassed by Code)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "space-y-1 text-slate-300 list-disc list-inside",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Requires review & Play Store link:" }),
									" Link ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "com.joyearn.rewards.learning" }),
									" under AdMob ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "Apps > JOY EARN LEARNER > App settings" }),
									" and set Play website to ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "https://joyearn.fatimakiduniya362.workers.dev" }),
									"."
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Payment setup Incomplete:" }),
									" Complete payee, tax & payment details in ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "AdMob > Payments" }),
									"."
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Limited ad serving / Policy Center:" }),
									" Check ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: "AdMob > Policy center" }),
									" notices, deploy Worker + ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "dist/" }),
									" to Cloudflare (",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "app-ads.txt" }),
									" + ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "/api/v1/admob/ssv" }),
									"), and paste ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: PRODUCTION_ADMOB_SSV_CALLBACK_URL }),
									" into AdMob Rewarded SSV settings."
								] })
							]
						})]
					})]
				})]
			}),
			report.recentErrors && report.recentErrors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 text-[11px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
					className: "cursor-pointer font-bold text-amber-300 select-none",
					children: [
						"Recent Ad Diagnostics (",
						report.recentErrors.length,
						" events • v",
						report.appVersion,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 space-y-1 max-h-36 overflow-y-auto",
					children: report.recentErrors.slice(0, 5).map((err, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-2 py-1 rounded bg-slate-900 border border-slate-800 text-[10px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono text-amber-200 truncate",
							children: [
								"[",
								err.format,
								"] ",
								err.errorCode,
								" (",
								err.errorDomain,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-slate-400 shrink-0",
							children: [err.timestamp.slice(11, 19), "Z"]
						})]
					}, `${err.timestamp}_${idx}`))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[11px] text-slate-400",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-1.5 text-emerald-400 font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5" }), "Non-Cash Ad Perk Policy Active (0 Cash / 0 Wallet Pts)"]
				}), report.lastError ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-1 text-amber-300 truncate",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "w-3.5 h-3.5 shrink-0" }),
						report.lastError,
						" (",
						snapshot.totalNoFillErrors,
						" NO_FILL today)"
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-1 text-slate-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-400" }), "No ad errors recorded today"]
				})]
			})
		]
	});
};
// src/services/pointsResetMigrationService.ts
var POINTS_RESET_MIGRATION_ID = "points_reset_2026_11_v1";
var OWNER_EMAIL = "joyearnlearner@gmail.com";
async function getCloudPointsResetMigrationStatus() {
	const db = getFirestoreDB();
	if (!db) return {
		migrationId: POINTS_RESET_MIGRATION_ID,
		status: "not_started",
		usersBackedUp: 0,
		usersReset: 0
	};
	try {
		const snap = await getDoc(doc(db, "config", "points_reset_migration"));
		if (!snap.exists()) return {
			migrationId: POINTS_RESET_MIGRATION_ID,
			status: "not_started",
			usersBackedUp: 0,
			usersReset: 0
		};
		const d = snap.data();
		return {
			migrationId: String(d.migrationId || "points_reset_2026_11_v1"),
			status: d.status || "not_started",
			completedAt: typeof d.completedAt === "string" ? d.completedAt : void 0,
			rolledBackAt: typeof d.rolledBackAt === "string" ? d.rolledBackAt : void 0,
			executedBy: typeof d.executedBy === "string" ? d.executedBy : void 0,
			usersBackedUp: typeof d.usersBackedUp === "number" ? d.usersBackedUp : 0,
			usersReset: typeof d.usersReset === "number" ? d.usersReset : 0
		};
	} catch {
		return {
			migrationId: POINTS_RESET_MIGRATION_ID,
			status: "not_started",
			usersBackedUp: 0,
			usersReset: 0
		};
	}
}
/**
* Controlled ONE-TIME Firestore database migration (Owner-only: joyearnlearner@gmail.com).
* 1. Verifies migration has not already completed.
* 2. Backs up every user's pre-reset balances into /migration_backups/{migrationId}/users/{uid}.
* 3. Sets current available points balance to 0 while preserving reward_ledger, referrals,
*    withdrawals, and user profile records.
* 4. Writes an immutable reconciliation log per user and marks /config/points_reset_migration complete.
*/
async function executeOwnerPointsResetMigration(_ownerEmail) {
	return {
		ok: false,
		usersBackedUp: 0,
		usersReset: 0,
		error: "Mass points reset is permanently disabled to protect existing user points and dollar balances."
	};
}
/**
* Rollback plan implementation (Owner-only: joyearnlearner@gmail.com).
* Restores all backed-up user balances from /migration_backups/{migrationId}/users/*.
*/
async function rollbackOwnerPointsResetMigration(ownerEmail) {
	if (!ownerEmail || ownerEmail.trim().toLowerCase() !== OWNER_EMAIL) return {
		ok: false,
		usersRestored: 0,
		error: "Only verified owner joyearnlearner@gmail.com may roll back this migration."
	};
	const db = getFirestoreDB();
	if (!db) return {
		ok: false,
		usersRestored: 0,
		error: "Firestore is not initialized."
	};
	const nowIso = (/* @__PURE__ */ new Date()).toISOString();
	let usersRestored = 0;
	try {
		const backupsSnap = await getDocs(collection(db, "migration_backups", POINTS_RESET_MIGRATION_ID, "users"));
		for (const backupDoc of backupsSnap.docs) {
			const b = backupDoc.data();
			await updateDoc(doc(db, "users", b.uid), {
				points: b.previousPoints,
				todayPoints: b.previousTodayPoints,
				totalEarned: b.previousTotalEarned,
				eligiblePoints: b.previousEligiblePoints,
				totalEligiblePointsEarned: b.previousTotalEligiblePointsEarned,
				dailyRewardPoints: b.previousDailyRewardPoints,
				referralPoints: b.previousReferralPoints,
				pointsResetMigrationId: null,
				pointsResetAt: null,
				updatedAt: nowIso,
				serverUpdatedAt: serverTimestamp()
			});
			usersRestored++;
		}
		await setDoc(doc(db, "config", "points_reset_migration"), {
			migrationId: POINTS_RESET_MIGRATION_ID,
			status: "rolled_back",
			rolledBackAt: nowIso,
			executedBy: OWNER_EMAIL,
			usersRestored,
			updatedAt: nowIso
		}, { merge: true });
		return {
			ok: true,
			usersRestored
		};
	} catch (err) {
		return {
			ok: false,
			usersRestored,
			error: err?.message || "Rollback failed."
		};
	}
}
// src/components/AdminPointsResetPanel.tsx
var AdminPointsResetPanel = ({ ownerEmail }) => {
	const [status, setStatus] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const refreshStatus = async () => {
		const s = await getCloudPointsResetMigrationStatus();
		setStatus(s);
	};
	(0, import_react.useEffect)(() => {
		refreshStatus();
	}, []);
	const handleRunMigration = async () => {
		setBusy(true);
		setError(null);
		setMessage(null);
		const res = await executeOwnerPointsResetMigration(ownerEmail);
		setBusy(false);
		if (!res.ok) setError(res.error || "Migration failed.");
		else if (res.alreadyCompleted) setMessage(`Migration ${POINTS_RESET_MIGRATION_ID} was already completed (${res.usersReset} users reset).`);
		else setMessage(`Completed: backed up ${res.usersBackedUp} users and reset ${res.usersReset} current balances to 0.`);
		await refreshStatus();
	};
	const handleRollback = async () => {
		setBusy(true);
		setError(null);
		setMessage(null);
		const res = await rollbackOwnerPointsResetMigration(ownerEmail);
		setBusy(false);
		if (!res.ok) setError(res.error || "Rollback failed.");
		else setMessage(`Rollback completed: restored ${res.usersRestored} users from backup.`);
		await refreshStatus();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-4 mb-6 p-4 rounded-2xl border border-rose-200 bg-rose-50/70 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "w-4 h-4 text-rose-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
						className: "text-sm font-black text-slate-900",
						children: [
							"Balance Protection & Recovery (",
							POINTS_RESET_MIGRATION_ID,
							")"
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-rose-200 text-rose-700",
					children: [
						"Reset Locked (",
						status?.status || "protected",
						")"
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-slate-600 leading-relaxed",
				children: [
					"Mass balance reset is permanently disabled so existing users' points and USD balances can never be zeroed or overwritten. Only restoring from prior backups in ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("code", { children: ["/migration_backups/", POINTS_RESET_MIGRATION_ID] }),
					" is permitted."
				]
			}),
			status && status.status === "completed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"Backed up: ",
					status.usersBackedUp,
					" • Reset: ",
					status.usersReset,
					" • Completed: ",
					status.completedAt ? new Date(status.completedAt).toLocaleString() : "Yes"
				] })]
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5",
				children: message
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl p-2.5 flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: true,
					onClick: handleRunMigration,
					className: "px-3.5 py-2 rounded-xl bg-slate-300 text-slate-600 text-xs font-extrabold cursor-not-allowed",
					children: "Mass Balance Reset Permanently Disabled"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: busy || status?.status !== "completed",
					onClick: handleRollback,
					className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 border border-slate-300 text-xs font-extrabold transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rollback From Backup" })]
				})]
			})
		]
	});
};
// src/components/OwnerSponsorDashboardPanel.tsx
var LEDGER_LABELS = [
	{
		type: "admob_estimated",
		title: "1. AdMob Estimated Revenue",
		defaultLabel: "Estimated",
		hint: "Provisional AdMob reporting estimate only — NEVER mixed into verified cash."
	},
	{
		type: "admob_finalized",
		title: "2. AdMob Finalized Revenue",
		defaultLabel: "Finalized",
		hint: "Finalized monthly AdMob statement / bank payout received."
	},
	{
		type: "other_network",
		title: "3. Other Network Revenue",
		defaultLabel: "Estimated",
		hint: "Future AdMob Mediation / Ad Manager finalized or estimated partner revenue."
	},
	{
		type: "sponsor_invoice",
		title: "4. Direct Sponsor Invoices",
		defaultLabel: "Pending",
		hint: "Issued direct brand sponsorship invoices (not cash until manually verified)."
	},
	{
		type: "sponsor_payment_verified",
		title: "5. Manually Verified Sponsor Payments",
		defaultLabel: "Manually Verified",
		hint: "Real cash payments manually confirmed by Owner with transaction reference."
	},
	{
		type: "outstanding_balance",
		title: "6. Outstanding Sponsor Balances",
		defaultLabel: "Pending",
		hint: "Remaining unpaid sponsor invoice balance owed."
	},
	{
		type: "refund_adjustment",
		title: "7. Refunds & Adjustments",
		defaultLabel: "Finalized",
		hint: "Campaign refunds, credits, or fee adjustments."
	}
];
var OwnerSponsorDashboardPanel = ({ ownerEmail, emailVerified = true }) => {
	const isOwner = isVerifiedOwnerEmail(ownerEmail, emailVerified);
	const [subTab, setSubTab] = (0, import_react.useState)("overview");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [bannerMsg, setBannerMsg] = (0, import_react.useState)(null);
	const [advertisers, setAdvertisers] = (0, import_react.useState)([]);
	const [campaigns, setCampaigns] = (0, import_react.useState)([]);
	const [ledgerEntries, setLedgerEntries] = (0, import_react.useState)([]);
	const [ledgerSummary, setLedgerSummary] = (0, import_react.useState)(() => computeSevenLedgerSummary([]));
	const [moderationReports, setModerationReports] = (0, import_react.useState)([]);
	const [auditLogs, setAuditLogs] = (0, import_react.useState)([]);
	const [freqConfig, setFreqConfig] = (0, import_react.useState)(() => getLocalFrequencyConfig());
	const [appAdsVerified, setAppAdsVerified] = (0, import_react.useState)(false);
	const [inspectCampaign, setInspectCampaign] = (0, import_react.useState)(null);
	const [editingCampaign, setEditingCampaign] = (0, import_react.useState)(null);
	const [editHeadline, setEditHeadline] = (0, import_react.useState)("");
	const [editDestination, setEditDestination] = (0, import_react.useState)("");
	const [editDailyCap, setEditDailyCap] = (0, import_react.useState)(4);
	const [ledgerType, setLedgerType] = (0, import_react.useState)("sponsor_payment_verified");
	const [ledgerAmount, setLedgerAmount] = (0, import_react.useState)("");
	const [ledgerCampaignId, setLedgerCampaignId] = (0, import_react.useState)("");
	const [ledgerAdvertiser, setLedgerAdvertiser] = (0, import_react.useState)("");
	const [ledgerInvoice, setLedgerInvoice] = (0, import_react.useState)("");
	const [ledgerTxRef, setLedgerTxRef] = (0, import_react.useState)("");
	const [ledgerMethod, setLedgerMethod] = (0, import_react.useState)("Bank Transfer");
	const [ledgerDate, setLedgerDate] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [ledgerNotes, setLedgerNotes] = (0, import_react.useState)("");
	const [ledgerManuallyVerified, setLedgerManuallyVerified] = (0, import_react.useState)(true);
	const [showAdvertiserForm, setShowAdvertiserForm] = (0, import_react.useState)(false);
	const [advUidEdit, setAdvUidEdit] = (0, import_react.useState)("");
	const [advCompanyName, setAdvCompanyName] = (0, import_react.useState)("");
	const [advContactName, setAdvContactName] = (0, import_react.useState)("");
	const [advEmail, setAdvEmail] = (0, import_react.useState)("");
	const [advPhone, setAdvPhone] = (0, import_react.useState)("");
	const [advWebsite, setAdvWebsite] = (0, import_react.useState)("https://");
	const [advLogoUrl, setAdvLogoUrl] = (0, import_react.useState)("/icon.svg");
	const [advCountry, setAdvCountry] = (0, import_react.useState)("PK");
	const [advCategory, setAdvCategory] = (0, import_react.useState)(SPONSOR_AD_CATEGORIES[0]);
	const [advStatus, setAdvStatus] = (0, import_react.useState)("approved");
	const [showCreateCampaignModal, setShowCreateCampaignModal] = (0, import_react.useState)(false);
	const [newCmpCompany, setNewCmpCompany] = (0, import_react.useState)("");
	const [newCmpAdvertiserUid, setNewCmpAdvertiserUid] = (0, import_react.useState)("");
	const [newCmpHeadline, setNewCmpHeadline] = (0, import_react.useState)("");
	const [newCmpCaption, setNewCmpCaption] = (0, import_react.useState)("");
	const [newCmpDestUrl, setNewCmpDestUrl] = (0, import_react.useState)("https://");
	const [newCmpCta, setNewCmpCta] = (0, import_react.useState)("Learn More");
	const [newCmpCategory, setNewCmpCategory] = (0, import_react.useState)(SPONSOR_AD_CATEGORIES[0]);
	const [newCmpCreativeType, setNewCmpCreativeType] = (0, import_react.useState)("image");
	const [newCmpCreativeUrl, setNewCmpCreativeUrl] = (0, import_react.useState)("");
	const [newCmpBrandLogo, setNewCmpBrandLogo] = (0, import_react.useState)("/icon.svg");
	const [newCmpPlacements, setNewCmpPlacements] = (0, import_react.useState)(["reels_sponsored", "feed_native"]);
	const [newCmpPricingModel, setNewCmpPricingModel] = (0, import_react.useState)("fixed");
	const [newCmpUnitRate, setNewCmpUnitRate] = (0, import_react.useState)(75);
	const [newCmpTargetImps, setNewCmpTargetImps] = (0, import_react.useState)(18e3);
	const [newCmpDailyCap, setNewCmpDailyCap] = (0, import_react.useState)(4);
	const [newCmpStartDate, setNewCmpStartDate] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [newCmpEndDate, setNewCmpEndDate] = (0, import_react.useState)(() => {
		const d = /* @__PURE__ */ new Date();
		d.setDate(d.getDate() + 30);
		return d.toISOString().slice(0, 10);
	});
	const [uploadingOwnerAsset, setUploadingOwnerAsset] = (0, import_react.useState)(false);
	const loadAllOwnerData = (0, import_react.useCallback)(async () => {
		if (!isOwner) return;
		setLoading(true);
		try {
			const [advs, cmps, led, mods, logs, appAds] = await Promise.all([
				fetchAllAdvertisersForOwner(ownerEmail),
				fetchAllCampaignsForOwner(ownerEmail),
				fetchLedgerEntriesForOwner(ownerEmail),
				fetchModerationReportsForOwner(ownerEmail),
				fetchOwnerAuditLogs(ownerEmail),
				adMobManager.checkAppAdsTxtStatus()
			]);
			setAdvertisers(advs);
			setCampaigns(cmps);
			setLedgerEntries(led.entries);
			setLedgerSummary(led.summary);
			setModerationReports(mods);
			setAuditLogs(logs);
			setAppAdsVerified(appAds.status === "verified");
		} finally {
			setLoading(false);
		}
	}, [isOwner, ownerEmail]);
	(0, import_react.useEffect)(() => {
		loadAllOwnerData();
	}, [loadAllOwnerData]);
	if (!isOwner) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "p-6 rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-center space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-8 h-8 text-rose-500 mx-auto" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-extrabold text-rose-900 dark:text-rose-100",
				children: "Owner Authorization Required"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-rose-700 dark:text-rose-300",
				children: [
					"Ad & Sponsor Governance is strictly locked to verified owner account",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "joyearnlearner@gmail.com" }),
					"."
				]
			})
		]
	});
	const telemetrySummary = summarizeTelemetryEvents(getLocalTelemetryEvents());
	const mediationAdapters = getMediationAdaptersStatus();
	const checklist = buildOwnerReadinessChecklist({
		advertisersCount: advertisers.length,
		campaignsCount: campaigns.length,
		verifiedPaymentsCount: ledgerEntries.filter((e) => e.ledgerType === "sponsor_payment_verified" && e.manuallyVerified).length,
		appAdsVerified
	});
	const handleCampaignCmd = async (campaignId, action, reason) => {
		setLoading(true);
		setBannerMsg(null);
		try {
			const res = await ownerCampaignAction({
				ownerEmail,
				campaignId,
				action,
				reason
			});
			if (!res.ok) setBannerMsg({
				type: "err",
				text: res.error || "Action failed."
			});
			else {
				setBannerMsg({
					type: "ok",
					text: `Campaign ${action.toUpperCase()} completed.`
				});
				await loadAllOwnerData();
			}
		} finally {
			setLoading(false);
		}
	};
	const handleSaveCampaignEdit = async (e) => {
		e.preventDefault();
		if (!editingCampaign) return;
		setLoading(true);
		try {
			const res = await ownerCampaignAction({
				ownerEmail,
				campaignId: editingCampaign.id,
				action: "edit",
				updates: {
					headline: editHeadline,
					destinationUrl: editDestination,
					dailyImpressionCap: editDailyCap
				}
			});
			if (res.ok) {
				setEditingCampaign(null);
				setBannerMsg({
					type: "ok",
					text: "Campaign details updated."
				});
				await loadAllOwnerData();
			} else setBannerMsg({
				type: "err",
				text: res.error || "Update failed."
			});
		} finally {
			setLoading(false);
		}
	};
	const handleRecordLedgerEntry = async (e) => {
		e.preventDefault();
		setBannerMsg(null);
		const meta = LEDGER_LABELS.find((l) => l.type === ledgerType);
		const verificationLabel = ledgerType === "sponsor_payment_verified" && ledgerManuallyVerified ? "Manually Verified" : meta?.defaultLabel || "Estimated";
		const res = await addFinancialLedgerEntryForOwner(ownerEmail, {
			ledgerType,
			verificationLabel,
			amountUsd: Number(ledgerAmount),
			campaignId: ledgerCampaignId || void 0,
			advertiserName: ledgerAdvertiser || void 0,
			invoiceNumber: ledgerInvoice || void 0,
			transactionReference: ledgerTxRef || void 0,
			paymentMethod: ledgerMethod || void 0,
			evidenceNote: ledgerNotes || void 0,
			entryDate: ledgerDate,
			manuallyVerified: ledgerType === "sponsor_payment_verified" ? ledgerManuallyVerified : ledgerType === "admob_finalized"
		});
		if (res.ok) {
			setLedgerAmount("");
			setLedgerTxRef("");
			setLedgerInvoice("");
			setLedgerNotes("");
			setBannerMsg({
				type: "ok",
				text: `Recorded $${res.entry?.amountUsd.toFixed(2)} under ${meta?.title}.`
			});
			await loadAllOwnerData();
		} else setBannerMsg({
			type: "err",
			text: res.error || "Could not add ledger entry."
		});
	};
	const handleSaveOwnerAdvertiser = async (e) => {
		e.preventDefault();
		setLoading(true);
		setBannerMsg(null);
		try {
			const res = await ownerCreateOrUpdateAdvertiser(ownerEmail, {
				uid: advUidEdit || void 0,
				companyName: advCompanyName,
				contactName: advContactName,
				email: advEmail,
				phone: advPhone || void 0,
				websiteUrl: advWebsite,
				logoUrl: advLogoUrl,
				country: advCountry,
				category: advCategory,
				status: advStatus
			});
			if (!res.ok) setBannerMsg({
				type: "err",
				text: res.error || "Could not save advertiser."
			});
			else {
				setBannerMsg({
					type: "ok",
					text: `Advertiser "${res.account?.companyName}" saved (${res.account?.status}).`
				});
				setShowAdvertiserForm(false);
				setAdvUidEdit("");
				setAdvCompanyName("");
				setAdvContactName("");
				setAdvEmail("");
				await loadAllOwnerData();
			}
		} finally {
			setLoading(false);
		}
	};
	const handleUploadOwnerSponsorAsset = async (file, target) => {
		setUploadingOwnerAsset(true);
		setBannerMsg(null);
		try {
			const res = await uploadSponsorCreativeMedia(newCmpAdvertiserUid || advUidEdit || "owner_direct", file);
			if (!res.ok || !res.url) {
				setBannerMsg({
					type: "err",
					text: res.error || "Media upload failed."
				});
				return;
			}
			if (target === "adv_logo") setAdvLogoUrl(res.url);
			else if (target === "cmp_logo") setNewCmpBrandLogo(res.url);
			else {
				setNewCmpCreativeUrl(res.url);
				if (res.mediaType) setNewCmpCreativeType(res.mediaType);
			}
			setBannerMsg({
				type: "ok",
				text: "Sponsor media uploaded cleanly."
			});
		} finally {
			setUploadingOwnerAsset(false);
		}
	};
	const handleOwnerCreateCampaignSubmit = async (publishImmediately) => {
		setLoading(true);
		setBannerMsg(null);
		try {
			const contracted = calculateCampaignContractedAmountUsd({
				pricingModel: newCmpPricingModel,
				unitRateUsd: newCmpUnitRate,
				targetImpressions: newCmpTargetImps,
				fixedAmountUsd: newCmpUnitRate
			});
			const res = await ownerCreateDirectCampaign(ownerEmail, {
				advertiserUid: newCmpAdvertiserUid || `owner_adv_${Date.now()}`,
				advertiserName: newCmpCompany,
				companyName: newCmpCompany,
				brandLogoUrl: newCmpBrandLogo || "/icon.svg",
				headline: newCmpHeadline,
				caption: newCmpCaption,
				ctaLabel: newCmpCta,
				destinationUrl: newCmpDestUrl,
				creativeType: newCmpCreativeType,
				creativeUrl: newCmpCreativeUrl || "/icon.svg",
				posterImageUrl: newCmpBrandLogo || "/icon.svg",
				placements: newCmpPlacements,
				targetCountries: ["ALL"],
				targetLanguage: "both",
				targetAudience: "Families, Students & Everyday Learners",
				adCategory: newCmpCategory,
				pricingModel: newCmpPricingModel,
				unitRateUsd: newCmpUnitRate,
				contractedAmountUsd: contracted,
				targetImpressions: newCmpTargetImps,
				dailyImpressionCap: newCmpDailyCap,
				startDate: newCmpStartDate,
				endDate: newCmpEndDate,
				activateNow: publishImmediately
			});
			if (!res.ok) setBannerMsg({
				type: "err",
				text: res.error || "Failed to create campaign."
			});
			else {
				setShowCreateCampaignModal(false);
				setNewCmpHeadline("");
				setNewCmpCaption("");
				setNewCmpCreativeUrl("");
				setBannerMsg({
					type: "ok",
					text: `Direct campaign created (${publishImmediately ? "ACTIVE" : "PAUSED"}). Contracted budget: $${contracted.toFixed(2)} USD (invoice pending verification).`
				});
				await loadAllOwnerData();
			}
		} finally {
			setLoading(false);
		}
	};
	const handleSaveControls = async () => {
		setLoading(true);
		setBannerMsg(null);
		try {
			const res = await saveOwnerFrequencyConfig(ownerEmail, freqConfig);
			adMobManager.applyPrivacyPreferences({
				childDirectedTreatment: freqConfig.childDirectedTreatment,
				nonPersonalizedAdsOnly: freqConfig.nonPersonalizedAdsOnly
			});
			if (res.ok) {
				setBannerMsg({
					type: "ok",
					text: "Global Ad Frequency Caps & Privacy rules saved."
				});
				await loadAllOwnerData();
			} else setBannerMsg({
				type: "err",
				text: res.error || "Failed to save configuration."
			});
		} finally {
			setLoading(false);
		}
	};
	const activeCount = campaigns.filter((c) => c.status === "active" && c.ownerEnabled).length;
	const pendingCount = campaigns.filter((c) => c.status === "pending_approval").length;
	const totalSponsorImps = campaigns.reduce((s, c) => s + (c.verifiedImpressions || 0), 0);
	const totalSponsorClicks = campaigns.reduce((s, c) => s + (c.verifiedClicks || 0), 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, { className: "w-5 h-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm sm:text-base font-extrabold",
						children: "JoyEarn Owner Advertising & Sponsor Command"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] text-slate-300",
						children: [
							"Verified Owner: ",
							ownerEmail,
							" · Zero Coding Control · Strict 7-Ledger Isolation"
						]
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => void loadAllOwnerData(),
					disabled: loading,
					className: "px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${loading ? "animate-spin" : ""}` }), "Refresh"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-2 overflow-x-auto pb-1",
				children: [
					{
						id: "overview",
						label: "Overview & Checklist",
						icon: Activity
					},
					{
						id: "campaigns",
						label: `Campaigns (${campaigns.length})`,
						icon: Layers
					},
					{
						id: "ledgers",
						label: "Revenue & 7 Ledgers",
						icon: DollarSign
					},
					{
						id: "controls",
						label: "Analytics & Controls",
						icon: SlidersVertical
					}
				].map((item) => {
					const Icon = item.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setSubTab(item.id),
						className: `px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-colors ${subTab === item.id ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.label })]
					}, item.id);
				})
			}),
			bannerMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${bannerMsg.type === "ok" ? "bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200" : "bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200"}`,
				children: [bannerMsg.type === "ok" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: bannerMsg.text })]
			}),
			subTab === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 sm:grid-cols-4 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-semibold text-slate-500",
									children: "Active Sponsor Campaigns"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-black text-slate-900 dark:text-white mt-0.5 tabular-nums",
									children: activeCount
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-amber-600 font-semibold mt-0.5",
									children: [pendingCount, " pending owner approval"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-semibold text-slate-500",
									children: "Sponsor Impressions"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-black text-slate-900 dark:text-white mt-0.5 tabular-nums",
									children: totalSponsorImps.toLocaleString()
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-slate-500 mt-0.5",
									children: [totalSponsorClicks.toLocaleString(), " clicks"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-bold text-emerald-700 dark:text-emerald-300",
									children: "Verified Cash Total"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xl font-black text-emerald-800 dark:text-emerald-200 mt-0.5 tabular-nums",
									children: ["$", ledgerSummary.verifiedCashTotalUsd.toFixed(2)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-emerald-700/80 dark:text-emerald-300/80 mt-0.5",
									children: "Excludes estimates & unpaid invoices"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] font-bold text-amber-700 dark:text-amber-300",
									children: "AdMob Estimated (Separate)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xl font-black text-amber-800 dark:text-amber-200 mt-0.5 tabular-nums",
									children: ["$", ledgerSummary.admobEstimatedUsd.toFixed(2)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-amber-700/80 dark:text-amber-300/80 mt-0.5",
									children: ["Outstanding Invoices: $", ledgerSummary.outstandingSponsorBalancesUsd.toFixed(2)]
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
						className: "text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-emerald-500" }), "Live Monetization & Platform Readiness Checklist"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-slate-100 dark:divide-slate-800",
						children: checklist.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-2.5 flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300",
										children: item.category
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.title })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-500 dark:text-slate-400 mt-0.5",
									children: item.detail
								}),
								item.actionHint && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] text-indigo-600 dark:text-indigo-400 mt-0.5",
									children: ["Next: ", item.actionHint]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `shrink-0 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${item.status === "ready" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"}`,
								children: item.status === "ready" ? "Ready" : "Action / External"
							})]
						}, item.id))
					})]
				})]
			}),
			subTab === "campaigns" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-bold text-indigo-950 dark:text-indigo-100",
							children: "Manage Direct Brands & Campaigns directly (CPM / CPC / Fixed)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setAdvUidEdit("");
									setShowAdvertiserForm((v) => !v);
								},
								className: "px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 text-[11px] font-extrabold flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "w-3.5 h-3.5" }), " + Add / Edit Advertiser"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowCreateCampaignModal(true),
								className: "px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-extrabold flex items-center gap-1 shadow-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), " Create Direct Campaign"]
							})]
						})]
					}),
					showAdvertiserForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSaveOwnerAdvertiser,
						className: "p-4 rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300",
									children: advUidEdit ? "Edit Advertiser Account" : "Add New Direct Brand / Advertiser"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowAdvertiserForm(false),
									className: "text-xs text-slate-400 font-bold",
									children: "Close"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										value: advCompanyName,
										onChange: (e) => setAdvCompanyName(e.target.value),
										placeholder: "Company / Brand Name *",
										className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										value: advContactName,
										onChange: (e) => setAdvContactName(e.target.value),
										placeholder: "Contact Person *",
										className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										type: "email",
										value: advEmail,
										onChange: (e) => setAdvEmail(e.target.value),
										placeholder: "Business Email *",
										className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										type: "url",
										value: advWebsite,
										onChange: (e) => setAdvWebsite(e.target.value),
										placeholder: "https://brand.com *",
										className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: advPhone,
										onChange: (e) => setAdvPhone(e.target.value),
										placeholder: "Phone (optional)",
										className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: advCategory,
										onChange: (e) => setAdvCategory(e.target.value),
										className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950",
										children: SPONSOR_AD_CATEGORIES.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: cat,
											children: cat
										}, cat))
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: advLogoUrl,
										onChange: (e) => setAdvLogoUrl(e.target.value),
										placeholder: "Logo URL...",
										className: "flex-1 min-w-[160px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold cursor-pointer",
										children: [uploadingOwnerAsset ? "Uploading..." : "Upload Logo", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "file",
											accept: "image/png,image/jpeg,image/webp",
											className: "hidden",
											onChange: (e) => {
												const f = e.target.files?.[0];
												if (f) handleUploadOwnerSponsorAsset(f, "adv_logo");
											}
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: advStatus,
										onChange: (e) => setAdvStatus(e.target.value),
										className: "px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-bold",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "approved",
												children: "Approved"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "pending_approval",
												children: "Pending Approval"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "suspended",
												children: "Suspended"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										disabled: loading,
										className: "px-4 py-1.5 rounded-xl bg-indigo-600 text-white font-extrabold",
										children: "Save Advertiser"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300",
							children: "Direct Sponsor Campaigns — One-Click Lifecycle Control"
						}), campaigns.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-6 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500",
							children: "No direct sponsor campaigns submitted yet."
						}) : campaigns.map((cmp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: cmp.brandLogoUrl || "/icon.svg",
										alt: cmp.companyName,
										className: "w-10 h-10 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 flex-wrap",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-extrabold text-slate-900 dark:text-white",
													children: cmp.headline
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-bold uppercase",
													children: cmp.status.replace("_", " ")
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `px-2 py-0.5 rounded-full text-[10px] font-bold ${cmp.paymentStatus === "manually_verified" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"}`,
													children: cmp.paymentStatus.replace("_", " ")
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-slate-500 mt-0.5",
											children: [
												cmp.companyName,
												" · $",
												cmp.proposedBudgetUsd,
												" USD (",
												(cmp.pricingModel || "fixed").toUpperCase(),
												") · ",
												cmp.adCategory || "General",
												" · ",
												cmp.placements.join(", "),
												" · ",
												cmp.startDate,
												" → ",
												cmp.endDate
											]
										}),
										(cmp.editRequestNote || cmp.cancellationRequested) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-amber-600 dark:text-amber-400 font-semibold mt-1",
											children: [
												"Advertiser Request:",
												" ",
												cmp.cancellationRequested ? `CANCEL (${cmp.cancellationReason || "requested"}) ` : "",
												cmp.editRequestNote
											]
										})
									] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right text-xs font-bold tabular-nums text-slate-700 dark:text-slate-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [cmp.verifiedImpressions.toLocaleString(), " imps"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-slate-500",
										children: [cmp.verifiedClicks.toLocaleString(), " clicks"]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800",
								children: [
									cmp.status === "pending_approval" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void handleCampaignCmd(cmp.id, "approve"),
										className: "px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3" }), " APPROVE"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void handleCampaignCmd(cmp.id, "reject", "Rejected by Owner review"),
										className: "px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-extrabold flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-3 h-3" }), " REJECT"]
									})] }),
									cmp.status === "active" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void handleCampaignCmd(cmp.id, "pause"),
										className: "px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-extrabold flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "w-3 h-3" }), " PAUSE"]
									}),
									cmp.status === "paused" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void handleCampaignCmd(cmp.id, "resume"),
										className: "px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "w-3 h-3" }), " RESUME"]
									}),
									(cmp.status === "active" || cmp.status === "paused") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void handleCampaignCmd(cmp.id, "complete"),
										className: "px-2.5 py-1.5 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-[11px] font-bold flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-3 h-3" }), " END CAMPAIGN"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void handleCampaignCmd(cmp.id, cmp.ownerEnabled ? "disable" : "enable"),
										className: "px-2.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[11px] font-bold flex items-center gap-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Power, { className: "w-3 h-3" }),
											" ",
											cmp.ownerEnabled ? "DISABLE" : "ENABLE"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setEditingCampaign(cmp);
											setEditHeadline(cmp.headline);
											setEditDestination(cmp.destinationUrl);
											setEditDailyCap(cmp.dailyImpressionCap);
										},
										className: "px-2.5 py-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3 h-3" }), " EDIT"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setInspectCampaign(cmp),
										className: "px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-bold flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3 h-3" }), " VIEW REPORT"]
									})
								]
							})]
						}, cmp.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
							className: "text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "w-3.5 h-3.5" }),
								" Advertiser Accounts (",
								advertisers.length,
								")"
							]
						}), advertisers.map((adv) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-bold text-slate-900 dark:text-white",
								children: [
									adv.companyName,
									" (",
									adv.country,
									") · ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "uppercase",
										children: adv.status
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-slate-500",
								children: [
									adv.contactName,
									" · ",
									adv.email,
									" · ",
									adv.websiteUrl
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setAdvUidEdit(adv.uid);
											setAdvCompanyName(adv.companyName);
											setAdvContactName(adv.contactName);
											setAdvEmail(adv.email);
											setAdvPhone(adv.phone || "");
											setAdvWebsite(adv.websiteUrl);
											setAdvLogoUrl(adv.logoUrl || "/icon.svg");
											setAdvCountry(adv.country || "PK");
											setAdvCategory(adv.category || SPONSOR_AD_CATEGORIES[0]);
											setAdvStatus(adv.status);
											setShowAdvertiserForm(true);
										},
										className: "px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold",
										children: "Edit"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void reviewAdvertiserAccountForOwner(ownerEmail, adv.uid, "approved").then(() => loadAllOwnerData()),
										className: "px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold",
										children: "Approve"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void reviewAdvertiserAccountForOwner(ownerEmail, adv.uid, "suspended").then(() => loadAllOwnerData()),
										className: "px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold",
										children: "Suspend"
									})
								]
							})]
						}, adv.uid))]
					}),
					moderationReports.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
							className: "text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "w-3.5 h-3.5" }),
								" User Ad Safety Reports (",
								moderationReports.length,
								")"
							]
						}), moderationReports.map((rep) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/20 flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-xs font-bold text-slate-900 dark:text-white",
								children: [
									rep.advertiserName,
									" · ",
									rep.reason,
									" (",
									rep.status,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] text-slate-500",
								children: [
									"Action: ",
									rep.action,
									" · Placement: ",
									rep.placement,
									" · ",
									rep.details || "No extra note"
								]
							})] }), rep.status === "pending_review" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void resolveModerationReportForOwner(ownerEmail, rep.id, "campaign_paused", rep.campaignId).then(() => loadAllOwnerData()),
									className: "px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold",
									children: "Pause Campaign"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => void resolveModerationReportForOwner(ownerEmail, rep.id, "resolved_kept").then(() => loadAllOwnerData()),
									className: "px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold",
									children: "Dismiss"
								})]
							})]
						}, rep.id))]
					})
				]
			}),
			subTab === "ledgers" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-900 dark:text-indigo-100",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Strict Financial Separation Guarantee:" }), " Estimated AdMob figures never mix with Verified Cash Received. Sponsor payments require explicit manual Owner verification and transaction references."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3",
						children: [
							{
								label: "1. AdMob Estimated",
								val: ledgerSummary.admobEstimatedUsd,
								badge: "Estimated",
								color: "amber"
							},
							{
								label: "2. AdMob Finalized",
								val: ledgerSummary.admobFinalizedUsd,
								badge: "Finalized",
								color: "emerald"
							},
							{
								label: "3. Other Networks",
								val: ledgerSummary.otherNetworksUsd,
								badge: "Partner",
								color: "slate"
							},
							{
								label: "4. Direct Sponsor Invoiced",
								val: ledgerSummary.directSponsorInvoicedUsd,
								badge: "Pending",
								color: "amber"
							},
							{
								label: "5. Manually Verified Payments",
								val: ledgerSummary.directSponsorVerifiedReceivedUsd,
								badge: "Manually Verified",
								color: "emerald"
							},
							{
								label: "6. Outstanding Sponsor Balances",
								val: ledgerSummary.outstandingSponsorBalancesUsd,
								badge: "Unpaid",
								color: "rose"
							},
							{
								label: "7. Refunds & Adjustments",
								val: ledgerSummary.refundsAndAdjustmentsUsd,
								badge: "Adjusted",
								color: "slate"
							},
							{
								label: "Verified Cash Received Total",
								val: ledgerSummary.verifiedCashTotalUsd,
								badge: "Cash Only",
								color: "emerald"
							}
						].map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-bold text-slate-600 dark:text-slate-300",
									children: card.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[9px] font-bold uppercase",
									children: card.badge
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-lg font-black text-slate-900 dark:text-white mt-1 tabular-nums",
								children: [
									"$",
									card.val.toFixed(2),
									" USD"
								]
							})]
						}, card.label))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleRecordLedgerEntry,
						className: "p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4 text-emerald-500" }), " Record Revenue or Verify Sponsor Payment"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] font-bold mb-1",
										children: "Ledger Category"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: ledgerType,
										onChange: (e) => setLedgerType(e.target.value),
										className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs",
										children: LEDGER_LABELS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: l.type,
											children: l.title
										}, l.type))
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] font-bold mb-1",
										children: "Amount (USD) *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										type: "number",
										step: "0.01",
										min: "0",
										value: ledgerAmount,
										onChange: (e) => setLedgerAmount(e.target.value),
										placeholder: "75.00",
										className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] font-bold mb-1",
										children: "Entry Date"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "date",
										value: ledgerDate,
										onChange: (e) => setLedgerDate(e.target.value),
										className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] font-bold mb-1",
										children: "Linked Campaign (Optional)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: ledgerCampaignId,
										onChange: (e) => setLedgerCampaignId(e.target.value),
										className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "-- General / None --"
										}), campaigns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: c.id,
											children: [
												c.companyName,
												": ",
												c.headline.slice(0, 30)
											]
										}, c.id))]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] font-bold mb-1",
										children: "Invoice # / Reference"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: ledgerInvoice,
										onChange: (e) => setLedgerInvoice(e.target.value),
										placeholder: "INV-2026-001",
										className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-[11px] font-bold mb-1",
										children: "Bank / Payment Tx Ref"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: ledgerTxRef,
										onChange: (e) => setLedgerTxRef(e.target.value),
										placeholder: "TRX-998812",
										className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-3 items-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: ledgerAdvertiser,
										onChange: (e) => setLedgerAdvertiser(e.target.value),
										placeholder: "Advertiser / Network name...",
										className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: ledgerMethod,
										onChange: (e) => setLedgerMethod(e.target.value),
										placeholder: "Method (Bank / JazzCash / Wire)",
										className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: ledgerNotes,
										onChange: (e) => setLedgerNotes(e.target.value),
										placeholder: "Evidence / Notes...",
										className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
									})
								]
							}),
							ledgerType === "sponsor_payment_verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: ledgerManuallyVerified,
									onChange: (e) => setLedgerManuallyVerified(e.target.checked)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Confirm payment has been manually verified in Owner bank/account" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow",
								children: "Record Financial Entry"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
							className: "text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300",
							children: [
								"Financial Ledger Audit History (",
								ledgerEntries.length,
								")"
							]
						}), ledgerEntries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "No ledger entries recorded yet."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-slate-100 dark:divide-slate-800",
							children: ledgerEntries.slice(0, 20).map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2 flex flex-wrap items-center justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-bold text-slate-900 dark:text-white",
										children: [
											"$",
											e.amountUsd.toFixed(2),
											" USD"
										]
									}),
									" ",
									"· ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "uppercase text-[10px] font-bold",
										children: e.ledgerType.replace("_", " ")
									}),
									" ",
									"· ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-indigo-600 dark:text-indigo-400 font-semibold",
										children: e.verificationLabel
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-slate-500",
										children: [
											e.entryDate,
											" · ",
											e.advertiserName || e.networkName || "Direct",
											" · Inv: ",
											e.invoiceNumber || "-",
											" · Ref: ",
											e.transactionReference || "-"
										]
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-slate-400",
									children: e.verifiedByOwnerEmail
								})]
							}, e.id))
						})]
					})
				]
			}),
			subTab === "controls" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
									className: "text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersVertical, { className: "w-4 h-4 text-indigo-500" }), " Frequency Caps, Placement Switches & Privacy"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setFreqConfig(DEFAULT_AD_FREQUENCY_CONFIG),
									className: "text-[11px] font-semibold text-slate-500 hover:text-slate-700",
									children: "Reset Defaults"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs",
								children: [
									["adsEnabled", "Master Ads Enabled"],
									["reelsSponsoredEnabled", "Sponsored Reels Enabled"],
									["feedNativeEnabled", "Feed Native Ads Enabled"],
									["storiesSponsoredEnabled", "Stories Ads Enabled"],
									["gamesInterstitialsEnabled", "Games Interstitials Enabled"],
									["childDirectedTreatment", "Child-Directed Safe Mode"],
									["nonPersonalizedAdsOnly", "Non-Personalized Ads Only"],
									["mediationEnabled", "AdMob Mediation Telemetry"],
									["adManagerReady", "Ad Manager Slot Ready"]
								].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 p-2 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: Boolean(freqConfig[key]),
										onChange: (e) => setFreqConfig((prev) => ({
											...prev,
											[key]: e.target.checked
										}))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: label
									})]
								}, key))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold mb-1",
										children: "Reel every N items"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 2,
										max: 20,
										value: freqConfig.sponsoredReelEveryNItems,
										onChange: (e) => setFreqConfig((p) => ({
											...p,
											sponsoredReelEveryNItems: Number(e.target.value) || 5
										})),
										className: "w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold mb-1",
										children: "Max Reels / Session"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 0,
										max: 20,
										value: freqConfig.maxSponsoredReelsPerSession,
										onChange: (e) => setFreqConfig((p) => ({
											...p,
											maxSponsoredReelsPerSession: Number(e.target.value) || 4
										})),
										className: "w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold mb-1",
										children: "Game Interstitial Cooldown (s)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 20,
										max: 600,
										value: freqConfig.gameInterstitialCooldownSeconds,
										onChange: (e) => setFreqConfig((p) => ({
											...p,
											gameInterstitialCooldownSeconds: Number(e.target.value) || 60
										})),
										className: "w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold mb-1",
										children: "Feed Native every N items"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 2,
										max: 20,
										value: freqConfig.feedNativeEveryNItems,
										onChange: (e) => setFreqConfig((p) => ({
											...p,
											feedNativeEveryNItems: Number(e.target.value) || 4
										})),
										className: "w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void handleSaveControls(),
								className: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold shadow",
								children: "Save Frequency & Privacy Rules"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
							className: "text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-4 h-4 text-emerald-500" }), " Telemetry Performance (Fill Rate, CTR & Video Quartiles)"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-500",
										children: "Requests"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-sm",
										children: telemetrySummary.totalRequests
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-500",
										children: "Impressions"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-sm",
										children: telemetrySummary.totalImpressions
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-500",
										children: "Clicks / CTR"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-sm",
										children: [
											telemetrySummary.totalClicks,
											" (",
											telemetrySummary.ctrPct,
											"%)"
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-500",
										children: "Fill Rate"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-sm",
										children: [telemetrySummary.fillRatePct, "%"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-500",
										children: "Video Completion"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-sm",
										children: [telemetrySummary.completionRatePct, "%"]
									})]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200",
							children: "AdMob Mediation & Future Ad Manager Adapter Status"
						}), mediationAdapters.map((adp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-slate-900 dark:text-white",
								children: adp.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-slate-500",
								children: adp.note
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${adp.ready ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`,
								children: adp.ready ? "Active" : adp.configured ? "Ready" : "Pending"
							})]
						}, adp.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
							className: "text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200",
							children: [
								"Immutable Owner Audit Log (",
								auditLogs.length,
								")"
							]
						}), auditLogs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "No owner actions logged yet."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 text-xs",
							children: auditLogs.slice(0, 30).map((log) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold",
										children: log.action
									}),
									" · ",
									log.summary
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-slate-400 shrink-0",
									children: log.createdAt.slice(0, 16).replace("T", " ")
								})]
							}, log.id))
						})]
					})
				]
			}),
			inspectCampaign && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[130] bg-black/75 flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "text-sm font-extrabold",
							children: inspectCampaign.headline
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setInspectCampaign(null),
							className: "text-xs font-bold text-slate-500",
							children: "Close"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs space-y-1.5 text-slate-600 dark:text-slate-300",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Brand: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: inspectCampaign.companyName })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Destination: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "break-all",
								children: inspectCampaign.destinationUrl
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								"Verified Impressions: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: inspectCampaign.verifiedImpressions }),
								" / ",
								inspectCampaign.targetImpressions
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Verified Clicks: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: inspectCampaign.verifiedClicks })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								"Video Funnel: Starts ",
								inspectCampaign.videoStarts,
								" → 25% ",
								inspectCampaign.videoQ25,
								" → 50% ",
								inspectCampaign.videoQ50,
								" → 75% ",
								inspectCampaign.videoQ75,
								" → 100% ",
								inspectCampaign.videoCompletions
							] })
						]
					})]
				})
			}),
			editingCampaign && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[130] bg-black/75 flex items-center justify-center p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSaveCampaignEdit,
					className: "w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
							className: "text-sm font-extrabold",
							children: ["Edit Campaign: ", editingCampaign.companyName]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-bold mb-1",
							children: "Headline"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							required: true,
							value: editHeadline,
							onChange: (e) => setEditHeadline(e.target.value),
							className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-bold mb-1",
							children: "Destination URL (https://)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							required: true,
							type: "url",
							value: editDestination,
							onChange: (e) => setEditDestination(e.target.value),
							className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-bold mb-1",
							children: "Daily User Cap"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							min: 1,
							max: 20,
							value: editDailyCap,
							onChange: (e) => setEditDailyCap(Number(e.target.value) || 4),
							className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setEditingCampaign(null),
								className: "px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold",
								children: "Save Changes"
							})]
						})
					]
				})
			}),
			showCreateCampaignModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-[130] bg-black/80 flex items-center justify-center p-4 overflow-y-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-5 space-y-3 my-auto max-h-[92vh] overflow-y-auto text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-sm font-black text-slate-900 dark:text-white",
								children: "Create Direct Sponsor Campaign (Owner)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowCreateCampaignModal(false),
								className: "px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold",
								children: "Close"
							})]
						}),
						advertisers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block font-bold mb-1",
							children: "Existing Advertiser (optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: newCmpAdvertiserUid,
							onChange: (e) => {
								const uid = e.target.value;
								setNewCmpAdvertiserUid(uid);
								const found = advertisers.find((a) => a.uid === uid);
								if (found) {
									setNewCmpCompany(found.companyName);
									setNewCmpBrandLogo(found.logoUrl || "/icon.svg");
								}
							},
							className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "-- Enter Brand Manually --"
							}), advertisers.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: a.uid,
								children: [
									a.companyName,
									" (",
									a.email,
									")"
								]
							}, a.uid))]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: newCmpCompany,
								onChange: (e) => setNewCmpCompany(e.target.value),
								placeholder: "Company / Brand Name *",
								className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: newCmpCategory,
								onChange: (e) => setNewCmpCategory(e.target.value),
								className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950",
								children: SPONSOR_AD_CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: c,
									children: c
								}, c))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: newCmpHeadline,
							onChange: (e) => setNewCmpHeadline(e.target.value),
							placeholder: "Ad Headline *",
							className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							rows: 2,
							value: newCmpCaption,
							onChange: (e) => setNewCmpCaption(e.target.value),
							placeholder: "Family-safe sponsor message...",
							className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "url",
								value: newCmpDestUrl,
								onChange: (e) => setNewCmpDestUrl(e.target.value),
								placeholder: "https://destination-url.com *",
								className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: newCmpCta,
								onChange: (e) => setNewCmpCta(e.target.value),
								className: "px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Learn More",
										children: "Learn More"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Install",
										children: "Install"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Visit Website",
										children: "Visit Website"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: newCmpBrandLogo,
									onChange: (e) => setNewCmpBrandLogo(e.target.value),
									placeholder: "Brand logo URL",
									className: "flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-bold cursor-pointer",
									children: ["Upload Logo", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/png,image/jpeg,image/webp",
										className: "hidden",
										onChange: (e) => {
											const f = e.target.files?.[0];
											if (f) handleUploadOwnerSponsorAsset(f, "cmp_logo");
										}
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: newCmpCreativeUrl,
									onChange: (e) => setNewCmpCreativeUrl(e.target.value),
									placeholder: "Creative image or video URL",
									className: "flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "px-2.5 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-extrabold cursor-pointer",
									children: [uploadingOwnerAsset ? "Uploading..." : "Upload Creative", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime",
										className: "hidden",
										onChange: (e) => {
											const f = e.target.files?.[0];
											if (f) handleUploadOwnerSponsorAsset(f, "cmp_creative");
										}
									})]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold mb-1",
										children: "Pricing Model"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: newCmpPricingModel,
										onChange: (e) => setNewCmpPricingModel(e.target.value),
										className: "w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-bold",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "fixed",
												children: "Fixed Package"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "cpm",
												children: "CPM ($ / 1k imps)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "cpc",
												children: "CPC ($ / click)"
											})
										]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold mb-1",
										children: "Unit Rate ($)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 0,
										step: "0.01",
										value: newCmpUnitRate,
										onChange: (e) => setNewCmpUnitRate(Number(e.target.value) || 0),
										className: "w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block font-bold mb-1",
										children: "Target Imps"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 100,
										step: 500,
										value: newCmpTargetImps,
										onChange: (e) => setNewCmpTargetImps(Number(e.target.value) || 1e3),
										className: "w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
									})] })
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] font-extrabold text-indigo-900 dark:text-indigo-200 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Contracted Amount (Invoice Pending):" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"$",
									calculateCampaignContractedAmountUsd({
										pricingModel: newCmpPricingModel,
										unitRateUsd: newCmpUnitRate,
										targetImpressions: newCmpTargetImps,
										fixedAmountUsd: newCmpUnitRate
									}).toFixed(2),
									" ",
									"USD (NOT Verified Cash until paid)"
								] })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1.5",
							children: [
								"reels_sponsored",
								"feed_native",
								"stories_sponsored",
								"banner"
							].map((p) => {
								const active = newCmpPlacements.includes(p);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setNewCmpPlacements((prev) => prev.includes(p) ? prev.length > 1 ? prev.filter((x) => x !== p) : prev : [...prev, p]),
									className: `px-2.5 py-1 rounded-lg font-bold border ${active ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"}`,
									children: p
								}, p);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: newCmpStartDate,
									onChange: (e) => setNewCmpStartDate(e.target.value),
									className: "px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: newCmpEndDate,
									onChange: (e) => setNewCmpEndDate(e.target.value),
									className: "px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: 1,
									max: 20,
									value: newCmpDailyCap,
									onChange: (e) => setNewCmpDailyCap(Number(e.target.value) || 4),
									placeholder: "Daily cap",
									className: "px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: loading || uploadingOwnerAsset,
								onClick: () => void handleOwnerCreateCampaignSubmit(false),
								className: "flex-1 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-extrabold",
								children: "Save as Paused"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: loading || uploadingOwnerAsset,
								onClick: () => void handleOwnerCreateCampaignSubmit(true),
								className: "flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black",
								children: "Publish Active Now"
							})]
						})
					]
				})
			})
		]
	});
};
// src/services/rotationConfigService.ts
var CONFIG_CACHE_KEY = "joyearn_firestore_rotation_date";
/**
* Reads from Firestore document `config/rotation`.
* If document does not exist yet, initializes it with today's date
* (the date the app is first opened by any user) and saves it once.
*/
async function getLaunchDateFromFirestore() {
	const db = getFirestoreDB();
	const fallbackToday = getTodayDateString();
	if (db && !isFirestoreServiceUnavailableBlocked()) try {
		const configDocRef = doc(db, "config", "rotation");
		const snap = await getDoc(configDocRef);
		if (snap.exists() && snap.data()?.launchDate) {
			const cloudDate = snap.data().launchDate;
			try {
				localStorage.setItem(CONFIG_CACHE_KEY, cloudDate);
			} catch {}
			return cloudDate;
		} else {
			const initialData = {
				launchDate: fallbackToday,
				createdAt: (/* @__PURE__ */ new Date()).toISOString(),
				initialFirstOpenDate: fallbackToday,
				description: "Automated 190+ day rotation launch date config"
			};
			await setDoc(configDocRef, initialData, { merge: true });
			try {
				localStorage.setItem(CONFIG_CACHE_KEY, fallbackToday);
			} catch {}
			return fallbackToday;
		}
	} catch (err) {
		if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "getLaunchDateFromFirestore", { path: "config/rotation" });
		else console.warn("Error reading config/rotation from Firestore, using local fallback:", err);
	}
	try {
		const cached = localStorage.getItem(CONFIG_CACHE_KEY);
		if (cached && /^\d{4}-\d{2}-\d{2}$/.test(cached)) return cached;
		localStorage.setItem(CONFIG_CACHE_KEY, fallbackToday);
	} catch {}
	return fallbackToday;
}
/**
* Updates launch date in Firestore document `config/rotation` (Admin only)
*/
async function updateLaunchDateInFirestore(newLaunchDate, adminEmail) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(newLaunchDate)) throw new Error("Launch date must be in YYYY-MM-DD format (e.g. 2026-10-07)");
	try {
		localStorage.setItem(CONFIG_CACHE_KEY, newLaunchDate);
	} catch {}
	const db = getFirestoreDB();
	if (db && !isFirestoreServiceUnavailableBlocked()) try {
		const configDocRef = doc(db, "config", "rotation");
		await setDoc(configDocRef, {
			launchDate: newLaunchDate,
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			updatedBy: adminEmail || "admin"
		}, { merge: true });
		return true;
	} catch (err) {
		if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "updateLaunchDateInFirestore", { path: "config/rotation" });
		else console.warn("Error updating config/rotation in Firestore:", err);
		throw err;
	}
	return true;
}
// src/components/AdminWithdrawalModal.tsx
var ADMIN_EMAIL = "joyearnlearner@gmail.com";
var AdminWithdrawalModal = ({ isOpen, onClose, currentUserEmail, seniorMode: _seniorMode = false }) => {
	const [ownerTopSection, setOwnerTopSection] = (0, import_react.useState)("overview");
	const [activeAdminTab, setActiveAdminTab] = (0, import_react.useState)("owner_overview");
	const [ownerSupportTickets, setOwnerSupportTickets] = (0, import_react.useState)([]);
	const [ticketReplyDrafts, setTicketReplyDrafts] = (0, import_react.useState)({});
	const [ownerUserReports, setOwnerUserReports] = (0, import_react.useState)([]);
	const [ownerAppeals, setOwnerAppeals] = (0, import_react.useState)([]);
	const [ownerSponsorCampaigns, setOwnerSponsorCampaigns] = (0, import_react.useState)([]);
	const [ownerAdReports, setOwnerAdReports] = (0, import_react.useState)([]);
	const [ownerSponsorCashUsd, setOwnerSponsorCashUsd] = (0, import_react.useState)(0);
	const [loadingOwnerOps, setLoadingOwnerOps] = (0, import_react.useState)(false);
	const [ownerTaskStats, setOwnerTaskStats] = (0, import_react.useState)(null);
	const [ownerTaskCampaigns, setOwnerTaskCampaigns] = (0, import_react.useState)([]);
	const [ownerTaskSubmissions, setOwnerTaskSubmissions] = (0, import_react.useState)([]);
	const [ownerTaskFraudAlerts, setOwnerTaskFraudAlerts] = (0, import_react.useState)([]);
	const [ownerTaskAuditLogs, setOwnerTaskAuditLogs] = (0, import_react.useState)([]);
	const [ownerTaskNotice, setOwnerTaskNotice] = (0, import_react.useState)(null);
	const [savingTaskCampaign, setSavingTaskCampaign] = (0, import_react.useState)(false);
	const [ownerDeletionRequests, setOwnerDeletionRequests] = (0, import_react.useState)([]);
	const [ownerFlaggedCreators, setOwnerFlaggedCreators] = (0, import_react.useState)([]);
	const [newTaskForm, setNewTaskForm] = (0, import_react.useState)({
		advertiserName: "",
		title: "",
		description: "",
		instructions: "",
		taskType: "sponsored_action",
		destinationUrl: "https://",
		verificationMethod: "owner_manual",
		rewardJoyPoints: 120,
		budgetUsd: 25,
		maxCompletions: 100,
		countryEligibility: "ALL",
		startDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		endDate: "2027-12-31",
		paymentStatus: "invoice_pending",
		invoicePaidUsd: 0
	});
	const [cmsVideos, setCmsVideos] = (0, import_react.useState)([]);
	const [cmsLoading, setCmsLoading] = (0, import_react.useState)(false);
	const [cmsNotice, setCmsNotice] = (0, import_react.useState)(null);
	const [cmsTitle, setCmsTitle] = (0, import_react.useState)("");
	const [cmsMediaUrl, setCmsMediaUrl] = (0, import_react.useState)("");
	const [cmsEntCategory, setCmsEntCategory] = (0, import_react.useState)(FUNNY_ENTERTAINMENT_CATEGORIES[0]);
	const [cmsFeatured, setCmsFeatured] = (0, import_react.useState)(true);
	const [cmsTrending, setCmsTrending] = (0, import_react.useState)(true);
	const [cmsPublishing, setCmsPublishing] = (0, import_react.useState)(false);
	const [verifyUidInput, setVerifyUidInput] = (0, import_react.useState)("");
	const [verifyCreatorFlag, setVerifyCreatorFlag] = (0, import_react.useState)(true);
	const [announcementTitle, setAnnouncementTitle] = (0, import_react.useState)("");
	const [announcementBody, setAnnouncementBody] = (0, import_react.useState)("");
	const [announcements, setAnnouncements] = (0, import_react.useState)([]);
	const [moderationQueue, setModerationQueue] = (0, import_react.useState)({});
	const [pendingVlogs, setPendingVlogs] = (0, import_react.useState)([]);
	const [reportedVlogs, setReportedVlogs] = (0, import_react.useState)([]);
	const [loadingVlogs, setLoadingVlogs] = (0, import_react.useState)(false);
	const [rejectReasonInput, setRejectReasonInput] = (0, import_react.useState)({});
	const [vlogActionNotice, setVlogActionNotice] = (0, import_react.useState)(null);
	const [vlogSubTab, setVlogSubTab] = (0, import_react.useState)("pending");
	const [confirmDeleteVlogId, setConfirmDeleteVlogId] = (0, import_react.useState)(null);
	const [confirmBlockCreatorUid, setConfirmBlockCreatorUid] = (0, import_react.useState)(null);
	const loadEntertainmentCmsData = async () => {
		setCmsLoading(true);
		try {
			const [approved, anns, modRes] = await Promise.all([
				getApprovedVlogs(),
				fetchPlatformAnnouncements(),
				apiFetch("/api/v1/admin/moderation", { requireAuth: true })
			]);
			setCmsVideos(approved || []);
			setAnnouncements(anns || []);
			if (modRes.ok && modRes.data) setModerationQueue(modRes.data);
		} finally {
			setCmsLoading(false);
		}
	};
	const [dailyRevTarget, setDailyRevTarget] = (0, import_react.useState)(100);
	const [estimatedEcpm, setEstimatedEcpm] = (0, import_react.useState)(2);
	const [adsPerUser, setAdsPerUser] = (0, import_react.useState)(8);
	const [realDau, setRealDau] = (0, import_react.useState)(0);
	const [userSummary, setUserSummary] = (0, import_react.useState)(null);
	const [loadingUserSummary, setLoadingUserSummary] = (0, import_react.useState)(false);
	const [monthlyOperatingCostUsd, setMonthlyOperatingCostUsd] = (0, import_react.useState)(() => {
		try {
			const saved = parseFloat(localStorage.getItem("joyearn_admin_operating_costs_usd") || "0");
			return Number.isFinite(saved) && saved >= 0 ? saved : 0;
		} catch {
			return 0;
		}
	});
	const [todayImpressions, setTodayImpressions] = (0, import_react.useState)(() => adMobManager.getTodayImpressions());
	const [dynamicConfig, setDynamicConfig] = (0, import_react.useState)(() => adMobManager.getConfig());
	const [savingDynamicConfig, setSavingDynamicConfig] = (0, import_react.useState)(false);
	const [configSaveNotice, setConfigSaveNotice] = (0, import_react.useState)(null);
	const fetchAdminVlogs = async () => {
		setLoadingVlogs(true);
		try {
			const [pending, reported] = await Promise.all([getAdminPendingVlogs(), getAdminReportedVlogs()]);
			setPendingVlogs(pending);
			setReportedVlogs(reported);
		} catch (e) {
			console.warn("Failed to fetch admin vlogs:", e);
		} finally {
			setLoadingVlogs(false);
		}
	};
	const [adminVideos, setAdminVideos] = (0, import_react.useState)([]);
	const [loadingAdminVideos, setLoadingAdminVideos] = (0, import_react.useState)(false);
	const [bulkVideoText, setBulkVideoText] = (0, import_react.useState)("");
	const [parsedBulkResults, setParsedBulkResults] = (0, import_react.useState)([]);
	const [adminVideoFilter, setAdminVideoFilter] = (0, import_react.useState)("All");
	const [savingBulkVideos, setSavingBulkVideos] = (0, import_react.useState)(false);
	const [bulkSaveNotice, setBulkSaveNotice] = (0, import_react.useState)(null);
	const [showSingleVideoForm, setShowSingleVideoForm] = (0, import_react.useState)(false);
	const [editingVideoId, setEditingVideoId] = (0, import_react.useState)(null);
	const [singleVideoCategory, setSingleVideoCategory] = (0, import_react.useState)("Science");
	const [singleVideoTitle, setSingleVideoTitle] = (0, import_react.useState)("");
	const [singleVideoLink, setSingleVideoLink] = (0, import_react.useState)("");
	const [singleVideoOrder, setSingleVideoOrder] = (0, import_react.useState)(1);
	const [singleVideoNotice, setSingleVideoNotice] = (0, import_react.useState)(null);
	const [confirmDeleteVideoId, setConfirmDeleteVideoId] = (0, import_react.useState)(null);
	const [confirmDeleteAdId, setConfirmDeleteAdId] = (0, import_react.useState)(null);
	const [previewAd, setPreviewAd] = (0, import_react.useState)(null);
	const [previewPlacement, setPreviewPlacement] = (0, import_react.useState)("home");
	const [requests, setRequests] = (0, import_react.useState)([]);
	const [loadingWithdrawals, setLoadingWithdrawals] = (0, import_react.useState)(true);
	const [hasMoreWithdrawals, setHasMoreWithdrawals] = (0, import_react.useState)(false);
	const [lastWithdrawalCreatedAt, setLastWithdrawalCreatedAt] = (0, import_react.useState)(void 0);
	const [loadingMoreWithdrawals, setLoadingMoreWithdrawals] = (0, import_react.useState)(false);
	const [filter, setFilter] = (0, import_react.useState)("Pending");
	const [adminNoteInput, setAdminNoteInput] = (0, import_react.useState)({});
	const [processingId, setProcessingId] = (0, import_react.useState)(null);
	const [copiedId, setCopiedId] = (0, import_react.useState)(null);
	const [allRevenues, setAllRevenues] = (0, import_react.useState)({});
	const [selectedMonth, setSelectedMonth] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 7));
	const [netRevenueInput, setNetRevenueInput] = (0, import_react.useState)("1000");
	const [savingRevenue, setSavingRevenue] = (0, import_react.useState)(false);
	const [revenueSaveNotice, setRevenueSaveNotice] = (0, import_react.useState)(null);
	const [poolRefusalError, setPoolRefusalError] = (0, import_react.useState)(null);
	const [sponsorAds, setSponsorAds] = (0, import_react.useState)([]);
	const [, setLoadingAds] = (0, import_react.useState)(false);
	const [showAddAdForm, setShowAddAdForm] = (0, import_react.useState)(false);
	const [editingAdId, setEditingAdId] = (0, import_react.useState)(null);
	const [copiedReport, setCopiedReport] = (0, import_react.useState)(false);
	const [enquiries, setEnquiries] = (0, import_react.useState)([]);
	const [loadingEnquiries, setLoadingEnquiries] = (0, import_react.useState)(false);
	const [copiedEnquiryKey, setCopiedEnquiryKey] = (0, import_react.useState)(null);
	const [contactingId, setContactingId] = (0, import_react.useState)(null);
	const [adForm, setAdForm] = (0, import_react.useState)({
		sponsorName: "",
		imageUrl: "",
		title: "",
		shortText: "",
		destinationLink: "https://",
		package: "Starter",
		packageImpressions: 2e3,
		packageMinDays: 7,
		languageTarget: "both",
		paid: "yes",
		amountPaid: 5,
		startDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		endDate: "2026-12-31",
		isActive: true
	});
	const [adFormError, setAdFormError] = (0, import_react.useState)(null);
	const [launchDate, setLaunchDate] = (0, import_react.useState)("");
	const [, setLoadingLaunchDate] = (0, import_react.useState)(false);
	const [savingLaunchDate, setSavingLaunchDate] = (0, import_react.useState)(false);
	const [launchDateSavedSuccess, setLaunchDateSavedSuccess] = (0, import_react.useState)(false);
	const [launchDateError, setLaunchDateError] = (0, import_react.useState)(null);
	const activeOwnerEmail = (appSettingsService.getSettings().general?.ownerEmail || "joyearnlearner@gmail.com").trim().toLowerCase();
	const isAdmin = Boolean(currentUserEmail && (currentUserEmail.trim().toLowerCase() === activeOwnerEmail || currentUserEmail.trim().toLowerCase() === "joyearnlearner@gmail.com".toLowerCase()));
	const fetchWithdrawals = async () => {
		setLoadingWithdrawals(true);
		const result = await loadPaginatedWithdrawalsForAdmin(50);
		setRequests(result.requests);
		setHasMoreWithdrawals(result.hasMore);
		setLastWithdrawalCreatedAt(result.lastCreatedAt);
		setLoadingWithdrawals(false);
	};
	const handleLoadMoreWithdrawals = async () => {
		if (loadingMoreWithdrawals || !hasMoreWithdrawals) return;
		soundService.playClick();
		setLoadingMoreWithdrawals(true);
		const result = await loadPaginatedWithdrawalsForAdmin(50, lastWithdrawalCreatedAt);
		setRequests((prev) => [...prev, ...result.requests]);
		setHasMoreWithdrawals(result.hasMore);
		setLastWithdrawalCreatedAt(result.lastCreatedAt);
		setLoadingMoreWithdrawals(false);
	};
	const fetchSponsorAds = async () => {
		setLoadingAds(true);
		const data = await loadAllSponsorAdsForAdmin();
		setSponsorAds(data);
		setLoadingAds(false);
	};
	const fetchEnquiries = async () => {
		setLoadingEnquiries(true);
		const data = await loadAllSponsorEnquiriesForAdmin();
		setEnquiries(data);
		setLoadingEnquiries(false);
	};
	const fetchLaunchDate = async () => {
		setLoadingLaunchDate(true);
		const date = await getLaunchDateFromFirestore();
		setLaunchDate(date);
		setLoadingLaunchDate(false);
	};
	const fetchRevenues = async () => {
		const revs = await loadAllMonthlyRevenues();
		setAllRevenues(revs);
		if (revs[selectedMonth] !== void 0) setNetRevenueInput(String(revs[selectedMonth]));
	};
	(0, import_react.useEffect)(() => {
		if (allRevenues[selectedMonth] !== void 0) setNetRevenueInput(String(allRevenues[selectedMonth]));
		else setNetRevenueInput("1000");
		setPoolRefusalError(null);
	}, [selectedMonth, allRevenues]);
	const fetchAdminVideos = async () => {
		setLoadingAdminVideos(true);
		try {
			const list = await loadAllFirestoreVideos();
			setAdminVideos(list);
		} catch (err) {
			console.warn("Error fetching admin videos:", err);
		} finally {
			setLoadingAdminVideos(false);
		}
	};
	(0, import_react.useEffect)(() => {
		if (!bulkVideoText.trim()) {
			setParsedBulkResults([]);
			return;
		}
		const results = parseBulkVideoLines(bulkVideoText);
		setParsedBulkResults(results);
	}, [bulkVideoText]);
	const handleSaveBulkVideos = async () => {
		const valid = parsedBulkResults.filter((r) => r.isValid && r.videoId);
		if (valid.length === 0) {
			setBulkSaveNotice("No valid video lines found to save. Please fix any red errors in the preview.");
			return;
		}
		setSavingBulkVideos(true);
		setBulkSaveNotice(null);
		soundService.playClick();
		try {
			const res = await saveBulkFirestoreVideos(valid.map((v, i) => ({
				category: v.category,
				title: v.title,
				videoId: v.videoId,
				order: i + 1
			})));
			soundService.playFanfare();
			setBulkSaveNotice(`✓ Successfully saved ${res.addedCount} videos to Firestore collection 'videos'!`);
			setBulkVideoText("");
			setParsedBulkResults([]);
			await fetchAdminVideos();
			setTimeout(() => setBulkSaveNotice(null), 5e3);
		} catch (err) {
			setBulkSaveNotice(`Error saving bulk videos: ${err?.message || "Firestore write error"}`);
		} finally {
			setSavingBulkVideos(false);
		}
	};
	const handleSaveSingleVideo = async (e) => {
		e.preventDefault();
		setSingleVideoNotice(null);
		const vId = extractYouTubeId(singleVideoLink);
		if (!vId) {
			soundService.playWrong();
			setSingleVideoNotice("Please enter a valid YouTube link or 11-character video ID.");
			return;
		}
		soundService.playClick();
		try {
			if (editingVideoId) await updateFirestoreVideo(editingVideoId, {
				category: singleVideoCategory.trim(),
				title: singleVideoTitle.trim(),
				videoId: vId,
				order: singleVideoOrder
			});
			else await addSingleFirestoreVideo({
				category: singleVideoCategory.trim(),
				title: singleVideoTitle.trim(),
				videoId: vId,
				order: singleVideoOrder
			});
			soundService.playFanfare();
			setShowSingleVideoForm(false);
			setEditingVideoId(null);
			setSingleVideoTitle("");
			setSingleVideoLink("");
			await fetchAdminVideos();
		} catch (err) {
			setSingleVideoNotice(`Error saving video: ${err?.message || "Write failed"}`);
		}
	};
	const handleToggleVideoApproved = async (v) => {
		soundService.playClick();
		const next = await toggleFirestoreVideoApproved(v.id, v.approved !== false);
		setAdminVideos((prev) => prev.map((item) => item.id === v.id ? {
			...item,
			approved: next
		} : item));
	};
	const handleDeleteVideo = async (id) => {
		if (confirmDeleteVideoId !== id) {
			soundService.playClick();
			setConfirmDeleteVideoId(id);
			return;
		}
		setConfirmDeleteVideoId(null);
		soundService.playClick();
		await deleteFirestoreVideo(id);
		setAdminVideos((prev) => prev.filter((item) => item.id !== id));
	};
	const handleMoveVideoOrder = async (index, direction) => {
		const targetIndex = direction === "up" ? index - 1 : index + 1;
		if (targetIndex < 0 || targetIndex >= adminVideos.length) return;
		soundService.playClick();
		const current = adminVideos[index];
		const target = adminVideos[targetIndex];
		const currentOrder = current.order || index + 1;
		const targetOrder = target.order || targetIndex + 1;
		await updateFirestoreVideo(current.id, { order: targetOrder });
		await updateFirestoreVideo(target.id, { order: currentOrder });
		await fetchAdminVideos();
	};
	const getSponsorAdStatusBadge = (ad) => {
		const todayStr = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
		const pkg = ad.package ? getSponsorPackageByName(ad.package) : void 0;
		const targetImpressions = ad.packageImpressions || pkg?.impressions;
		const minDays = ad.packageMinDays !== void 0 ? ad.packageMinDays : pkg?.minDays || 0;
		const startMs = ad.startDate ? new Date(ad.startDate).getTime() : ad.createdAt ? new Date(ad.createdAt).getTime() : Date.now();
		const elapsedDays = Math.max(0, Math.floor((Date.now() - startMs) / 864e5));
		const delivered = ad.impressions || 0;
		if (targetImpressions && delivered >= targetImpressions && elapsedDays >= minDays || ad.endDate && ad.endDate < todayStr) return {
			status: "Finished",
			label: "Finished",
			badgeClass: "bg-purple-950 text-purple-300 border-purple-800"
		};
		if (!ad.paid || ad.paid === "no") return {
			status: "Waiting for payment",
			label: "Waiting for payment",
			badgeClass: "bg-amber-950 text-amber-300 border-amber-700 animate-pulse"
		};
		if (!ad.isActive) return {
			status: "Paused",
			label: "Paused",
			badgeClass: "bg-slate-800 text-slate-400 border-slate-750"
		};
		if (isSponsorAdRunning(ad)) return {
			status: "Running",
			label: "Running",
			badgeClass: "bg-emerald-950 text-emerald-300 border-emerald-700"
		};
		return {
			status: "Draft",
			label: "Draft",
			badgeClass: "bg-blue-950 text-blue-300 border-blue-700"
		};
	};
	const fetchUserSummary = async () => {
		setLoadingUserSummary(true);
		try {
			const summary = await loadAdminUserLiabilitySummary();
			setUserSummary(summary);
			if (summary.source === "firestore") setRealDau(summary.activeTodayUsers);
		} finally {
			setLoadingUserSummary(false);
		}
	};
	const loadOwnerOperationsData = async () => {
		setLoadingOwnerOps(true);
		try {
			const owner = currentUserEmail || "joyearnlearner@gmail.com";
			const [tickets, safetyReps, appeals, cmpList, ledgerRes, adReps, taskRes, deletionRes, modRes] = await Promise.all([
				fetchOwnerSupportTickets(owner),
				fetchOwnerUserSafetyReports(owner),
				fetchContentAppealsForOwner(),
				fetchAllCampaignsForOwner(owner),
				fetchLedgerEntriesForOwner(owner),
				fetchModerationReportsForOwner(owner),
				fetchOwnerTaskOverview().catch(() => ({
					ok: false,
					stats: void 0,
					campaigns: [],
					submissions: [],
					fraudAlerts: [],
					auditLogs: []
				})),
				fetchOwnerDeletionRequests().catch(() => ({
					ok: false,
					requests: []
				})),
				apiFetch("/api/v1/admin/moderation", { requireAuth: true }).catch(() => ({
					ok: false,
					status: 500,
					data: null
				}))
			]);
			setOwnerSupportTickets(tickets);
			setOwnerUserReports(safetyReps);
			setOwnerAppeals(appeals);
			setOwnerSponsorCampaigns(cmpList);
			setOwnerSponsorCashUsd(ledgerRes.summary.verifiedCashTotalUsd);
			setOwnerAdReports(adReps);
			if (taskRes.ok) {
				setOwnerTaskStats(taskRes.stats || null);
				setOwnerTaskCampaigns(taskRes.campaigns || []);
				setOwnerTaskSubmissions(taskRes.submissions || []);
				setOwnerTaskFraudAlerts(taskRes.fraudAlerts || []);
				setOwnerTaskAuditLogs(taskRes.auditLogs || []);
			}
			if (deletionRes.ok) setOwnerDeletionRequests(deletionRes.requests || []);
			if (modRes.ok && modRes.data?.flaggedCreators) setOwnerFlaggedCreators(modRes.data.flaggedCreators);
		} finally {
			setLoadingOwnerOps(false);
		}
	};
	(0, import_react.useEffect)(() => {
		if (isOpen) {
			fetchWithdrawals();
			fetchRevenues();
			fetchSponsorAds();
			fetchEnquiries();
			fetchLaunchDate();
			fetchAdminVideos();
			fetchAdminVlogs();
			fetchUserSummary();
			loadOwnerOperationsData();
		}
	}, [isOpen]);
	const handleSaveNetRevenue = async (e) => {
		if (e) e.preventDefault();
		const rev = parseFloat(netRevenueInput);
		if (isNaN(rev) || rev < 0) {
			setRevenueSaveNotice("Please enter a valid positive revenue amount in USD.");
			return;
		}
		try {
			setSavingRevenue(true);
			soundService.playClick();
			await saveMonthlyNetRevenue(selectedMonth, rev, currentUserEmail || "joyearnlearner@gmail.com");
			setAllRevenues((prev) => ({
				...prev,
				[selectedMonth]: rev
			}));
			setRevenueSaveNotice(`✓ Saved $${rev.toFixed(2)} USD net revenue for ${selectedMonth}! Users' pool updated.`);
			setPoolRefusalError(null);
			soundService.playFanfare();
			setTimeout(() => setRevenueSaveNotice(null), 3500);
		} catch (err) {
			setRevenueSaveNotice(err.message || "Error saving revenue");
		} finally {
			setSavingRevenue(false);
		}
	};
	const handleCopyEnquiryField = (text, key) => {
		soundService.playClick();
		if (navigator.clipboard) {
			navigator.clipboard.writeText(text);
			setCopiedEnquiryKey(key);
			setTimeout(() => setCopiedEnquiryKey(null), 2500);
		}
	};
	const handleMarkEnquiryContacted = async (id) => {
		soundService.playClick();
		setContactingId(id);
		try {
			await markSponsorEnquiryContacted(id);
			setEnquiries((prev) => prev.map((e) => e.id === id ? {
				...e,
				status: "contacted"
			} : e));
			soundService.playFanfare();
		} finally {
			setContactingId(null);
		}
	};
	const handleCopyAccountDetails = (text, id) => {
		soundService.playClick();
		if (navigator.clipboard) {
			navigator.clipboard.writeText(text);
			setCopiedId(id);
			setTimeout(() => setCopiedId(null), 2500);
		}
	};
	const handleUpdateStatus = async (requestId, newStatus) => {
		soundService.playClick();
		setPoolRefusalError(null);
		const targetReq = requests.find((r) => r.id === requestId);
		if (!targetReq) return;
		if (newStatus === "Paid") {
			const validation = validatePayoutFromPool(targetReq, requests, allRevenues);
			if (!validation.allowed) {
				setPoolRefusalError(validation.errorMessage || "Cannot mark as Paid: insufficient users pool balance.");
				return;
			}
		}
		setProcessingId(requestId);
		const note = adminNoteInput[requestId] || (newStatus === "Paid" ? "Payment processed" : "Declined per terms");
		await updateWithdrawalStatus(requestId, newStatus, note);
		soundService.playFanfare();
		setProcessingId(null);
		await fetchWithdrawals();
		await fetchRevenues();
	};
	const handleSaveSponsorAd = async (e) => {
		e.preventDefault();
		setAdFormError(null);
		if (!adForm.sponsorName.trim()) {
			setAdFormError("Please provide a Sponsor Name.");
			return;
		}
		if (!adForm.title.trim()) {
			setAdFormError("Please provide an Ad Title.");
			return;
		}
		if (!adForm.shortText.trim()) {
			setAdFormError("Please provide short ad descriptive text.");
			return;
		}
		if (!adForm.destinationLink.startsWith("https://")) {
			setAdFormError("Destination link MUST start with https:// for safety compliance.");
			return;
		}
		try {
			soundService.playClick();
			if (editingAdId) await updateSponsorAd(editingAdId, adForm);
			else await createSponsorAd(adForm);
			soundService.playFanfare();
			setShowAddAdForm(false);
			setEditingAdId(null);
			setAdForm({
				sponsorName: "",
				imageUrl: "",
				title: "",
				shortText: "",
				destinationLink: "https://",
				package: "Starter",
				packageImpressions: 2e3,
				packageMinDays: 7,
				languageTarget: "both",
				paid: "yes",
				amountPaid: 5,
				startDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
				endDate: "2026-12-31",
				isActive: true
			});
			await fetchSponsorAds();
		} catch (err) {
			setAdFormError(err.message || "Error saving sponsor ad");
		}
	};
	const handleToggleAdStatus = async (ad) => {
		soundService.playClick();
		await updateSponsorAd(ad.id, { isActive: !ad.isActive });
		await fetchSponsorAds();
	};
	const handleDeleteAd = async (id) => {
		if (confirmDeleteAdId !== id) {
			soundService.playClick();
			setConfirmDeleteAdId(id);
			return;
		}
		setConfirmDeleteAdId(null);
		soundService.playClick();
		await deleteSponsorAd(id);
		await fetchSponsorAds();
	};
	const handleEditAd = (ad) => {
		soundService.playClick();
		setEditingAdId(ad.id);
		const pkg = ad.package ? getSponsorPackageByName(ad.package) : void 0;
		setAdForm({
			sponsorName: ad.sponsorName || "",
			imageUrl: ad.imageUrl || "",
			title: ad.title || "",
			shortText: ad.shortText || "",
			destinationLink: ad.destinationLink || "https://",
			package: ad.package || "Starter",
			packageImpressions: ad.packageImpressions || pkg?.impressions || 2e3,
			packageMinDays: ad.packageMinDays !== void 0 ? ad.packageMinDays : pkg?.minDays || 7,
			languageTarget: ad.languageTarget || "both",
			paid: ad.paid || "yes",
			amountPaid: ad.amountPaid !== void 0 ? ad.amountPaid : pkg?.priceUsd || 5,
			startDate: ad.startDate || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
			endDate: ad.endDate || "2026-12-31",
			isActive: ad.isActive ?? true
		});
		setShowAddAdForm(true);
	};
	const handleCopySponsorReport = (ad) => {
		soundService.playClick();
		const pkg = ad.package ? getSponsorPackageByName(ad.package) : void 0;
		const purchased = ad.packageImpressions || pkg?.impressions || 2e3;
		const delivered = ad.impressions || 0;
		const minDays = ad.packageMinDays !== void 0 ? ad.packageMinDays : pkg?.minDays || 7;
		const startMs = ad.startDate ? new Date(ad.startDate).getTime() : Date.now();
		const elapsedDays = Math.max(0, Math.floor((Date.now() - startMs) / 864e5));
		const percentDelivered = purchased > 0 ? Math.round(delivered / purchased * 100) : 0;
		const isCompleted = delivered >= purchased && elapsedDays >= minDays;
		const ctr = ad.impressions && ad.impressions > 0 ? ((ad.clicks || 0) / ad.impressions * 100).toFixed(2) : "0.00";
		const reportText = [
			`📊 SPONSOR AD CAMPAIGN PERFORMANCE REPORT`,
			`Sponsor: ${ad.sponsorName}`,
			`Title: ${ad.title}`,
			`Package: ${ad.package || "Starter"} ($${ad.amountPaid ?? pkg?.priceUsd ?? 5} USD)`,
			`Paid Status: ${ad.paid === "yes" ? "Yes (Paid in full)" : "No (Payment pending)"}`,
			`Language Target: ${ad.languageTarget || "both (English & Urdu)"}`,
			`Destination: ${ad.destinationLink}`,
			`Campaign Window: ${ad.startDate || "N/A"} to ${ad.endDate || "N/A"} (Minimum ${minDays} days)`,
			`Active Elapsed Days: ${elapsedDays} days`,
			`Purchased Impressions: ${purchased.toLocaleString()}`,
			`Delivered Impressions: ${delivered.toLocaleString()} (${percentDelivered}% delivered)`,
			`Remaining Impressions: ${Math.max(0, purchased - delivered).toLocaleString()}`,
			`Total Clicks: ${(ad.clicks || 0).toLocaleString()}`,
			`Click-Through Rate (CTR): ${ctr}%`,
			`Campaign Status: ${isCompleted ? "Delivered & Completed (Auto-stopped)" : ad.isActive && ad.paid === "yes" ? "Active & Running" : "Paused / Unpaid"}`,
			`Points Awarded to Users: 0 (Strict policy: no points for tapping sponsor ads)`,
			`Generated by JoyEarn Admin System on ${(/* @__PURE__ */ new Date()).toLocaleDateString()}`
		].join("\n");
		if (navigator.clipboard) {
			navigator.clipboard.writeText(reportText);
			setCopiedReport(true);
			setTimeout(() => setCopiedReport(false), 2500);
		}
	};
	const handleSaveLaunchDate = async () => {
		setLaunchDateError(null);
		setLaunchDateSavedSuccess(false);
		if (!/^\d{4}-\d{2}-\d{2}$/.test(launchDate.trim())) {
			setLaunchDateError("Date must follow YYYY-MM-DD format (e.g. 2026-10-07).");
			return;
		}
		try {
			setSavingLaunchDate(true);
			soundService.playClick();
			await updateLaunchDateInFirestore(launchDate.trim(), currentUserEmail || "joyearnlearner@gmail.com");
			soundService.playFanfare();
			setLaunchDateSavedSuccess(true);
			setTimeout(() => setLaunchDateSavedSuccess(false), 3e3);
		} catch (err) {
			setLaunchDateError(err.message || "Error updating launch date in Firestore");
		} finally {
			setSavingLaunchDate(false);
		}
	};
	const adminVideoCategories = (0, import_react.useMemo)(() => {
		const set = /* @__PURE__ */ new Set();
		set.add("All");
		adminVideos.forEach((v) => {
			if (v.category) set.add(v.category.trim());
		});
		return Array.from(set);
	}, [adminVideos]);
	const filteredAdminVideos = (0, import_react.useMemo)(() => {
		if (adminVideoFilter === "All") return adminVideos;
		return adminVideos.filter((v) => v.category === adminVideoFilter);
	}, [adminVideos, adminVideoFilter]);
	const financialOverview = (0, import_react.useMemo)(() => {
		const manualLoggedRevenueUsd = Object.values(allRevenues).reduce((sum, val) => sum + (typeof val === "number" && Number.isFinite(val) ? Math.max(0, val) : 0), 0);
		const totalTodayImps = (todayImpressions.banner || 0) + (todayImpressions.native || 0) + (todayImpressions.interstitial || 0) + (todayImpressions.rewarded || 0) + (todayImpressions.rewarded_interstitial || 0) + (todayImpressions.app_open || 0);
		const estimatedTodayAdUsd = Number((totalTodayImps * estimatedEcpm / 1e3).toFixed(4));
		const pendingStatuses = /* @__PURE__ */ new Set([
			"Pending",
			"Submitted",
			"Under review",
			"Verified"
		]);
		let pendingWithdrawalsUsd = 0;
		let paidWithdrawalsUsd = 0;
		for (const req of requests) {
			const amt = typeof req.cashAmount === "number" && Number.isFinite(req.cashAmount) ? Math.max(0, req.cashAmount) : 0;
			if (req.status === "Paid") paidWithdrawalsUsd += amt;
			else if (pendingStatuses.has(req.status)) pendingWithdrawalsUsd += amt;
		}
		const unconvertedEligibleUsd = Number(((userSummary?.totalEligiblePoints || 0) / 1e4).toFixed(2));
		const convertedUsersUsd = Number(Math.max(userSummary?.totalConvertedUsd || 0, userSummary?.totalApprovedUsd || 0).toFixed(2));
		const totalOutstandingLiabilityUsd = Number((unconvertedEligibleUsd + convertedUsersUsd + pendingWithdrawalsUsd).toFixed(2));
		const netBusinessPositionUsd = Number((manualLoggedRevenueUsd - paidWithdrawalsUsd - pendingWithdrawalsUsd - convertedUsersUsd - monthlyOperatingCostUsd).toFixed(2));
		return {
			admobConfirmedPayoutUsd: 0,
			manualLoggedRevenueUsd: Number(manualLoggedRevenueUsd.toFixed(2)),
			estimatedTodayAdUsd,
			totalTodayImps,
			unconvertedEligibleUsd,
			convertedUsersUsd,
			pendingWithdrawalsUsd: Number(pendingWithdrawalsUsd.toFixed(2)),
			paidWithdrawalsUsd: Number(paidWithdrawalsUsd.toFixed(2)),
			totalOutstandingLiabilityUsd,
			netBusinessPositionUsd
		};
	}, [
		allRevenues,
		todayImpressions,
		estimatedEcpm,
		requests,
		userSummary,
		monthlyOperatingCostUsd
	]);
	if (!isOpen || !isAdmin) return null;
	const monthlyMetrics = computeMonthlyPoolMetrics(selectedMonth, requests, allRevenues);
	const filteredRequests = requests.filter((r) => {
		if (filter === "All") return true;
		return r.status === filter;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-70 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 animate-in fade-in duration-200",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-slate-900 border-2 border-amber-500 rounded-3xl w-full max-w-xl max-h-[94vh] flex flex-col text-white shadow-2xl overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 bg-slate-800 border-b border-slate-700 flex items-center justify-between shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center text-xl",
							children: "🛡️"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-black text-sm text-white",
								children: "Admin Management Portal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] bg-red-600 text-white font-black px-2 py-0.2 rounded-full uppercase",
								children: "Confidential"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[10px] text-slate-400 font-mono",
							children: [
								"Admin: ",
								ADMIN_EMAIL,
								" ",
								isAdmin ? "✓ Authorized" : "⚠️ Guest Mode"
							]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						className: "w-8 h-8 rounded-full bg-slate-700 hover:bg-slate-600 flex items-center justify-center text-slate-300 hover:text-white font-bold tap-bounce",
						title: "Close Admin Panel",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-3 py-2 border-b border-slate-800 bg-slate-950/90 shrink-0 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-[11px] font-black",
						children: [
							{
								id: "overview",
								label: "1. Overview",
								defaultTab: "owner_overview"
							},
							{
								id: "advertising",
								label: "2. Advertising",
								defaultTab: "revenue_target"
							},
							{
								id: "sponsors",
								label: "3. Sponsors",
								defaultTab: "ad_sponsor_command"
							},
							{
								id: "moderation",
								label: "4. Moderation",
								defaultTab: "vlogs"
							},
							{
								id: "app_management",
								label: "5. App Mgmt",
								defaultTab: "support_tickets"
							},
							{
								id: "financial",
								label: "6. Financial",
								defaultTab: "withdrawals"
							}
						].map((sec) => {
							const active = ownerTopSection === sec.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setOwnerTopSection(sec.id);
									setActiveAdminTab(sec.defaultTab);
									if (sec.defaultTab === "vlogs") fetchAdminVlogs();
									if (sec.defaultTab === "support_tickets" || sec.id === "overview" || sec.id === "moderation") loadOwnerOperationsData();
								},
								className: `py-2 px-2 rounded-xl text-center transition-all border ${active ? "bg-amber-500 text-slate-950 border-amber-400 shadow-sm" : "bg-slate-800/80 text-slate-300 border-slate-700/80 hover:bg-slate-800"}`,
								children: sec.label
							}, sec.id);
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex overflow-x-auto gap-1.5 text-[11px] font-bold whitespace-nowrap scrollbar-none pb-0.5",
						children: [
							ownerTopSection === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveAdminTab("owner_overview"),
								className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "owner_overview" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
								children: "Live Owner Command KPIs"
							}),
							ownerTopSection === "advertising" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveAdminTab("revenue_target"),
								className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "revenue_target" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
								children: "📊 AdMob & Frequency Caps"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActiveAdminTab("ad_sponsor_command"),
								className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "ad_sponsor_command" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
								children: "👑 Mediation, Telemetry & Controls"
							})] }),
							ownerTopSection === "sponsors" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("ad_sponsor_command"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "ad_sponsor_command" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: [
										"👑 Brands & Direct Campaigns (",
										ownerSponsorCampaigns.length,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										loadOwnerOperationsData();
										setActiveAdminTab("task_marketplace");
									},
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "task_marketplace" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: [
										"🎯 Task Marketplace (",
										ownerTaskCampaigns.length,
										" ·",
										" ",
										ownerTaskSubmissions.filter((s) => s.state === "PENDING_VERIFICATION").length,
										" pending)"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("packages"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "packages" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: "📦 Sponsor Packages"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("sponsor_requests"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "sponsor_requests" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: "📩 Sponsor Requests"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("sponsor_ads"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "sponsor_ads" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: [
										"📣 Legacy Sponsors (",
										sponsorAds.length,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("enquiries"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "enquiries" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: [
										"✉️ Enquiries (",
										enquiries.length,
										")"
									]
								})
							] }),
							ownerTopSection === "moderation" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										fetchAdminVlogs();
										setActiveAdminTab("vlogs");
									},
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "vlogs" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: [
										"📹 Vlogs Review (",
										pendingVlogs.length,
										" pending / ",
										reportedVlogs.length,
										" reported)"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										loadOwnerOperationsData();
										setActiveAdminTab("safety_moderation");
									},
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "safety_moderation" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: [
										"🛡️ Safety Reports & Appeals (",
										ownerUserReports.filter((r) => r.status === "pending_review").length + ownerAppeals.filter((a) => a.status === "pending").length + ownerAdReports.filter((r) => r.status === "pending_review").length,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										loadEntertainmentCmsData();
										setActiveAdminTab("entertainment_cms");
									},
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "entertainment_cms" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: "🎭 Entertainment CMS & Badges"
								})
							] }),
							ownerTopSection === "app_management" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										loadOwnerOperationsData();
										setActiveAdminTab("support_tickets");
									},
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "support_tickets" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: [
										"🎫 Support Tickets (",
										ownerSupportTickets.filter((t) => t.status === "open").length,
										" open)"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("app_settings"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "app_settings" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: "⚙️ App Settings"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("features"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "features" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: "🎛️ Feature Switches"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("app_updates"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "app_updates" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: "🚀 App Updates"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("points_settings"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "points_settings" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: "⭐ Points"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("wallet_settings"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "wallet_settings" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: "💳 Wallet"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("users"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "users" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: "👥 Users"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("videos"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "videos" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: [
										"🎬 Videos (",
										adminVideos.length,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("learn"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "learn" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: "📚 Learn"
								})
							] }),
							ownerTopSection === "financial" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("withdrawals"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "withdrawals" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: [
										"💵 Withdrawals Queue (",
										requests.length,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("revenue_target"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "revenue_target" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: "📈 Business P&L & Net Position"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setActiveAdminTab("ad_sponsor_command"),
									className: `px-3 py-1.5 rounded-lg border ${activeAdminTab === "ad_sponsor_command" ? "bg-indigo-600 text-white border-indigo-500" : "bg-slate-800 text-slate-300 border-slate-700"}`,
									children: "📒 7-Ledger Accounting"
								})
							] })
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border-b border-slate-800 shrink-0 space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 text-amber-400 shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[11px] font-black text-slate-300 uppercase",
										children: "Active Month:"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "month",
										value: selectedMonth,
										onChange: (e) => {
											soundService.playClick();
											setSelectedMonth(e.target.value);
										},
										className: "bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono font-bold text-amber-300 focus:outline-hidden focus:border-amber-500"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setSelectedMonth((/* @__PURE__ */ new Date()).toISOString().slice(0, 7));
										},
										className: "text-[10px] px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md font-bold tap-bounce",
										children: "Current"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: handleSaveNetRevenue,
								className: "flex items-center gap-1.5 flex-1 sm:justify-end",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-slate-300 font-bold whitespace-nowrap",
										children: "Net Revenue:"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative flex items-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute left-2 text-xs text-slate-400 font-mono",
											children: "$"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											step: "0.01",
											min: "0",
											value: netRevenueInput,
											onChange: (e) => setNetRevenueInput(e.target.value),
											placeholder: "0.00",
											className: "w-24 pl-5 pr-2 py-1 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono font-bold text-white focus:outline-hidden focus:border-amber-500"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "submit",
										disabled: savingRevenue,
										className: "px-2.5 py-1 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs rounded-lg flex items-center gap-1 tap-bounce shadow-xs transition-all",
										title: "Save Net Revenue for this month",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: savingRevenue ? "Saving..." : "Set" })]
									})
								]
							})]
						}),
						revenueSaveNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[10.5px] font-bold text-amber-300 bg-amber-950/40 border border-amber-600/40 px-2.5 py-1 rounded-lg",
							children: revenueSaveNotice
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-800/90 p-2 rounded-xl border border-slate-700/80",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9.5px] text-slate-400 uppercase font-black block",
											children: "Funds Received"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
											className: "text-white text-xs block font-mono",
											children: ["$", monthlyMetrics.fundsReceived.toFixed(2)]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-slate-500",
											children: "Entered by admin"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-800/90 p-2 rounded-xl border border-slate-700/80",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9.5px] text-purple-300 uppercase font-black block",
											children: "Owner Share"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
											className: "text-purple-400 text-xs block font-mono",
											children: ["$", monthlyMetrics.ownerShare.toFixed(2)]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-slate-500",
											children: "Platform operations"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-800/90 p-2 rounded-xl border border-slate-700/80",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9.5px] text-cyan-300 uppercase font-black block",
											children: "Disbursable Pool"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
											className: "text-cyan-400 text-xs block font-mono",
											children: ["$", monthlyMetrics.usersPool.toFixed(2)]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-slate-500",
											children: "Monthly allocation"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-800/90 p-2 rounded-xl border border-slate-700/80",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9.5px] text-blue-300 uppercase font-black block",
											children: "Carried Over"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
											className: "text-blue-400 text-xs block font-mono",
											children: ["$", monthlyMetrics.carriedOver.toFixed(2)]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-slate-500",
											children: "From prior months"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-800/90 p-2 rounded-xl border border-cyan-700/60 bg-cyan-950/20",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9.5px] text-cyan-300 uppercase font-black block",
											children: "Total Avail Pool"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
											className: "text-cyan-300 text-xs block font-mono",
											children: ["$", monthlyMetrics.totalAvailablePool.toFixed(2)]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-slate-400",
											children: "Pool + Carried"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-800/90 p-2 rounded-xl border border-slate-700/80",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9.5px] text-emerald-400 uppercase font-black block",
											children: "Total Paid"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
											className: "text-emerald-400 text-xs block font-mono",
											children: ["$", monthlyMetrics.totalPaid.toFixed(2)]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-slate-500",
											children: "From users pool"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-slate-800/90 p-2 rounded-xl border border-slate-700/80",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9.5px] text-amber-300 uppercase font-black block",
											children: "Total Pending"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
											className: "text-amber-400 text-xs block font-mono",
											children: ["$", monthlyMetrics.totalPending.toFixed(2)]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-slate-500",
											children: "Awaiting review"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `p-2 rounded-xl border ${monthlyMetrics.remainingPool > 0 ? "bg-emerald-950/30 border-emerald-500/60" : "bg-rose-950/40 border-rose-500/80"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9.5px] uppercase font-black block text-slate-300",
											children: "Remaining Pool"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
											className: `text-xs block font-mono ${monthlyMetrics.remainingPool > 0 ? "text-emerald-400" : "text-rose-400"}`,
											children: ["$", monthlyMetrics.remainingPool.toFixed(2)]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[9px] text-slate-400",
											children: monthlyMetrics.remainingPool > 0 ? "Solvent" : "Exhausted"
										})
									]
								})
							]
						})
					]
				}),
				poolRefusalError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-red-950/90 border-b border-red-500 flex items-start gap-2.5 text-xs text-red-200 shrink-0 animate-in fade-in",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-5 h-5 text-red-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-white font-black",
								children: "PAYOUT REFUSED: INSUFFICIENT USERS' POOL"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setPoolRefusalError(null),
								className: "text-red-400 hover:text-white text-xs font-bold px-1.5 py-0.5 rounded-md hover:bg-red-900 tap-bounce",
								children: "✕ Dismiss"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] leading-relaxed",
							children: poolRefusalError
						})]
					})]
				}),
				activeAdminTab === "app_settings" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminAppSettingsPanel, {})
				}),
				activeAdminTab === "points_settings" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPointsSettingsPanel, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPointsResetPanel, { ownerEmail: currentUserEmail })]
				}),
				activeAdminTab === "wallet_settings" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminWalletSettingsPanel, {})
				}),
				activeAdminTab === "features" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminFeatureSwitchesPanel, {})
				}),
				activeAdminTab === "packages" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSponsorPackagesPanel, {})
				}),
				activeAdminTab === "sponsor_requests" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSponsorRequestsPanel, {})
				}),
				activeAdminTab === "users" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminUsersManagerPanel, {})
				}),
				activeAdminTab === "learn" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminLearnManagerPanel, {})
				}),
				activeAdminTab === "withdrawals" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between p-3 bg-slate-850 border-b border-slate-800 text-xs shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-1.5",
							children: [
								"Pending",
								"Paid",
								"Rejected",
								"All"
							].map((tab) => {
								const count = requests.filter((r) => tab === "All" ? true : r.status === tab).length;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => setFilter(tab),
									className: `px-3 py-1.5 rounded-xl font-bold transition-all text-[11px] tap-bounce ${filter === tab ? "bg-amber-500 text-slate-950 font-black shadow-sm" : "bg-slate-800 text-slate-400 hover:text-slate-200"}`,
									children: [
										tab,
										" (",
										count,
										")"
									]
								}, tab);
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: fetchWithdrawals,
							disabled: loadingWithdrawals,
							className: "p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white tap-bounce",
							title: "Refresh withdrawal requests",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-4 h-4 ${loadingWithdrawals ? "animate-spin text-amber-400" : ""}` })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex-1 overflow-y-auto p-4 space-y-3",
						children: [loadingWithdrawals ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center py-12 text-slate-400 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-6 h-6 animate-spin mx-auto text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs",
								children: "Loading withdrawal records from Firestore..."
							})]
						}) : filteredRequests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center py-12 text-slate-500 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-8 h-8 text-slate-600 mx-auto" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-bold",
								children: [
									"No ",
									filter,
									" requests found."
								]
							})]
						}) : filteredRequests.map((req) => {
							const feeDetails = calculatePayoutFee(req.cashAmount || (req.points || 0) / 1e4);
							const exceedsAvailablePool = req.status === "Pending" && feeDetails.gross > monthlyMetrics.remainingPool;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-800/90 border border-slate-700 rounded-2xl p-3.5 space-y-3 shadow-md",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-black text-xs text-white",
												children: req.userName || req.accountName || "Learner"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `text-[9px] font-black px-2 py-0.5 rounded-full uppercase ${req.status === "Paid" ? "bg-emerald-950 text-emerald-400 border border-emerald-700" : req.status === "Rejected" ? "bg-rose-950 text-rose-400 border border-rose-700" : "bg-amber-950 text-amber-400 border border-amber-700"}`,
												children: req.status
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10px] text-slate-400 font-mono mt-0.5",
											children: [
												req.userEmail || "No email provided",
												" • ",
												new Date(req.createdAt).toLocaleDateString()
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs font-black text-amber-400 block font-mono",
												children: [req.points.toLocaleString(), " Pts"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[10px] space-y-0.5 mt-0.5 font-mono",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-slate-300",
														children: ["Gross: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
															className: "text-white",
															children: ["$", feeDetails.gross.toFixed(2)]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-amber-400",
														children: [
															"Fee (",
															2,
															"%): ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["-$", feeDetails.feeAmount.toFixed(2)] })
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "text-emerald-400 font-bold border-t border-slate-700/60 pt-0.5",
														children: ["Net: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
															"$",
															feeDetails.netAmount.toFixed(2),
															" USD"
														] })]
													})
												]
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-slate-900/90 p-3 rounded-xl border border-slate-750 text-xs space-y-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between items-center text-[11px]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-slate-400",
													children: "Payment Method:"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-white px-2 py-0.5 rounded-md bg-slate-800 font-mono",
													children: req.paymentMethod || "Easypaisa"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between items-center text-[11px] bg-slate-950/70 p-2 rounded-lg border border-slate-800",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0 pr-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-slate-400 block text-[9.5px]",
														children: "Account Details / Number:"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-amber-300 font-mono font-bold select-all break-all text-xs",
														children: req.accountDetails || "N/A"
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleCopyAccountDetails(req.accountDetails || "", req.id),
													className: "shrink-0 px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-black rounded-lg flex items-center gap-1 shadow-2xs tap-bounce transition-all",
													title: "Copy account details to clipboard",
													children: copiedId === req.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3 text-slate-950" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copied!" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3 text-slate-950" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy" })] })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-between text-[11px]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-slate-400",
													children: "Account Holder Title:"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-white",
													children: req.accountName || "N/A"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[9.5px] text-slate-400 italic",
												children: [
													"ℹ️ Transfer fee of ",
													2,
													"% ($",
													feeDetails.feeAmount.toFixed(2),
													") is deducted from user payout (never from owner share)."
												]
											}),
											req.adminNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[10px] text-slate-400 pt-1 border-t border-slate-800",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Admin Note:" }),
													" ",
													req.adminNote
												]
											})
										]
									}),
									exceedsAvailablePool && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-2.5 bg-rose-950/60 border border-rose-500/70 rounded-xl text-[10.5px] text-rose-200 flex items-start gap-1.5 font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-rose-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"Payout Refused by Rule: Gross $",
											feeDetails.gross.toFixed(2),
											" USD exceeds the remaining users' pool ($$",
											monthlyMetrics.remainingPool.toFixed(2),
											" USD). You must enter higher net revenue above to pay this user."
										] })]
									}),
									req.status === "Pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-1 border-t border-slate-700/60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											placeholder: "Optional admin note / transaction reference...",
											value: adminNoteInput[req.id] || "",
											onChange: (e) => setAdminNoteInput({
												...adminNoteInput,
												[req.id]: e.target.value
											}),
											className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-amber-500"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => handleUpdateStatus(req.id, "Paid"),
												disabled: processingId === req.id || exceedsAvailablePool,
												className: "py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black rounded-xl text-xs tap-bounce flex items-center justify-center gap-1.5 shadow-sm",
												title: exceedsAvailablePool ? "Refused: Insufficient users pool balance" : "Mark as Paid",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: processingId === req.id ? "Processing..." : "Mark as Paid ✓" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												onClick: () => handleUpdateStatus(req.id, "Rejected"),
												disabled: processingId === req.id,
												className: "py-2 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-xl text-xs tap-bounce flex items-center justify-center gap-1.5 shadow-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: processingId === req.id ? "Refunding..." : "Reject & Refund Points" })]
											})]
										})]
									})
								]
							}, req.id);
						}), hasMoreWithdrawals && !loadingWithdrawals && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pt-2 pb-1 text-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: handleLoadMoreWithdrawals,
								disabled: loadingMoreWithdrawals,
								className: "w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-amber-400 font-black rounded-xl text-xs tap-bounce border border-slate-700 flex items-center justify-center gap-2 shadow-sm",
								children: loadingMoreWithdrawals ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5 animate-spin text-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading more requests..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Load more requests (50) ↓" })
							})
						})]
					})]
				}),
				activeAdminTab === "sponsor_ads" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-amber-950/60 border border-amber-500/80 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-amber-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-amber-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-amber-300 font-black block",
									children: "Sponsor Rules Reminder:"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] leading-relaxed text-amber-100/90",
									children: [
										"Gambling, adult, scam, loan, fake-earning, and misleading ads are strictly prohibited. Only HTTPS links (",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "bg-amber-900/60 px-1 rounded text-amber-200",
											children: "https://"
										}),
										") are allowed. Zero points are awarded to users for tapping sponsor ads."
									]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-black text-sm text-white",
								children: "Direct Sponsor Ads Campaign"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => {
									soundService.playClick();
									setShowAddAdForm(!showAddAdForm);
									if (showAddAdForm) setEditingAdId(null);
								},
								className: "px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 tap-bounce",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showAddAdForm ? "Close Form" : "Add Sponsor Ad" })]
							})]
						}),
						showAddAdForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSaveSponsorAd,
							className: "bg-slate-800/95 border-2 border-amber-500/70 rounded-2xl p-4 space-y-3 text-xs shadow-xl animate-in fade-in",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between border-b border-slate-700 pb-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
										className: "font-black text-amber-300",
										children: editingAdId ? "Edit Sponsor Ad" : "Create New Sponsor Ad"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-slate-400",
										children: "All fields saved in Firestore"
									})]
								}),
								adFormError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-2 bg-red-950 text-red-300 rounded-lg text-[11px] font-bold border border-red-700",
									children: adFormError
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[10.5px] text-slate-400 font-bold block mb-1",
										children: "Sponsor Name *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										placeholder: "e.g. EcoRoots Organic Gardening",
										value: adForm.sponsorName,
										onChange: (e) => setAdForm({
											...adForm,
											sponsorName: e.target.value
										}),
										className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-hidden focus:border-amber-500 text-xs",
										required: true
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[10.5px] text-slate-400 font-bold block mb-1",
										children: "Ad Headline / Title *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										placeholder: "e.g. Discover Beginner Herb Growing Kits",
										value: adForm.title,
										onChange: (e) => setAdForm({
											...adForm,
											title: e.target.value
										}),
										className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-hidden focus:border-amber-500 text-xs",
										required: true
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-[10.5px] text-slate-400 font-bold block mb-1",
									children: "Short Description Text *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									rows: 2,
									placeholder: "Short 1-2 sentence description shown on cards and quiz banners...",
									value: adForm.shortText,
									onChange: (e) => setAdForm({
										...adForm,
										shortText: e.target.value
									}),
									className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-hidden focus:border-amber-500 text-xs",
									required: true
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[10.5px] text-slate-400 font-bold block mb-1",
										children: "Destination Link (HTTPS only) *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "url",
										placeholder: "https://example.com/clean-link",
										value: adForm.destinationLink,
										onChange: (e) => setAdForm({
											...adForm,
											destinationLink: e.target.value
										}),
										className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-hidden focus:border-amber-500 text-xs font-mono",
										required: true
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[10.5px] text-slate-400 font-bold block mb-1",
										children: "Image URL (Optional)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "url",
										placeholder: "https://example.com/sponsor-banner.jpg",
										value: adForm.imageUrl,
										onChange: (e) => setAdForm({
											...adForm,
											imageUrl: e.target.value
										}),
										className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-hidden focus:border-amber-500 text-xs font-mono"
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[10.5px] text-slate-400 font-bold block mb-1",
										children: "Sponsor Package (Purchased Tier) *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: adForm.package,
										onChange: (e) => {
											const pkgName = e.target.value;
											const pkg = getSponsorPackageByName(pkgName);
											setAdForm({
												...adForm,
												package: pkgName,
												packageImpressions: pkg?.impressions || 2e3,
												packageMinDays: pkg?.minDays || 7,
												amountPaid: pkg?.priceUsd || 5
											});
										},
										className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-hidden focus:border-amber-500 text-xs font-bold",
										children: SPONSOR_PACKAGES.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: p.name,
											children: [
												p.name,
												" — $",
												p.priceUsd,
												" USD (",
												p.impressions.toLocaleString(),
												" Impr., Min ",
												p.minDays,
												"d)"
											]
										}, p.id))
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[10.5px] text-slate-400 font-bold block mb-1",
										children: "Language Target *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: adForm.languageTarget,
										onChange: (e) => setAdForm({
											...adForm,
											languageTarget: e.target.value
										}),
										className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-hidden focus:border-amber-500 text-xs font-bold",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "both",
												children: "Both (English & Urdu)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "English",
												children: "English"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Urdu",
												children: "Urdu"
											})
										]
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[10.5px] text-slate-400 font-bold block mb-1",
										children: "Paid Status (Runs only when Yes) *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: adForm.paid,
										onChange: (e) => setAdForm({
											...adForm,
											paid: e.target.value
										}),
										className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-hidden focus:border-amber-500 text-xs font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "yes",
											children: "Yes (Payment received in full)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "no",
											children: "No (Payment pending / unpaid)"
										})]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-[10.5px] text-slate-400 font-bold block mb-1",
										children: "Amount Paid in Dollars ($ USD) *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 0,
										step: "1",
										value: adForm.amountPaid,
										onChange: (e) => setAdForm({
											...adForm,
											amountPaid: parseFloat(e.target.value) || 0
										}),
										className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-hidden focus:border-amber-500 text-xs font-mono font-bold",
										placeholder: "e.g. 5",
										required: true
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-3 gap-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[10.5px] text-slate-400 font-bold block mb-1",
											children: "Start Date"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "date",
											value: adForm.startDate,
											onChange: (e) => setAdForm({
												...adForm,
												startDate: e.target.value
											}),
											className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-[10.5px] text-slate-400 font-bold block mb-1",
											children: "End Date"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "date",
											value: adForm.endDate,
											onChange: (e) => setAdForm({
												...adForm,
												endDate: e.target.value
											}),
											className: "w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col justify-end",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[10.5px] text-slate-400 font-bold block mb-1",
												children: "Active Status"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setAdForm({
													...adForm,
													isActive: !adForm.isActive
												}),
												className: `py-1.5 px-3 rounded-xl font-black text-xs transition-all ${adForm.isActive ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-400"}`,
												children: adForm.isActive ? "Active (Live)" : "Paused"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 pt-2 border-t border-slate-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "submit",
										className: "flex-1 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs tap-bounce flex items-center justify-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: editingAdId ? "Update Ad" : "Save & Publish Ad" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											setShowAddAdForm(false);
											setEditingAdId(null);
										},
										className: "px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold rounded-xl text-xs tap-bounce",
										children: "Cancel"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-800/90 border border-slate-700 rounded-2xl p-3.5 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
									className: "font-black text-xs text-white",
									children: "Sponsor Ads Campaign Analytics Report"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] text-slate-400",
									children: "Live impression and click counts tracked daily in Firestore"
								})] }), copiedReport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-black text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-700",
									children: "Report Copied to Clipboard! ✓"
								})]
							}), sponsorAds.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 text-center py-4",
								children: "No sponsor ads configured yet."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
									className: "w-full text-left text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
										className: "border-b border-slate-700 text-[10px] uppercase text-slate-400",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "pb-2 font-bold",
												children: "Sponsor & Package"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "pb-2 font-bold",
												children: "Delivered / Purchased"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "pb-2 font-bold",
												children: "Clicks"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "pb-2 font-bold",
												children: "CTR (Delivered / Purchased)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "pb-2 font-bold",
												children: "Campaign Status"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
												className: "pb-2 font-bold text-right",
												children: "Actions"
											})
										]
									}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
										className: "divide-y divide-slate-700/60",
										children: sponsorAds.map((ad) => {
											const pkg = ad.package ? getSponsorPackageByName(ad.package) : void 0;
											const purchased = ad.packageImpressions || pkg?.impressions || 2e3;
											const delivered = ad.impressions || 0;
											const clicks = ad.clicks || 0;
											const minDays = ad.packageMinDays !== void 0 ? ad.packageMinDays : pkg?.minDays || 7;
											const startMs = ad.startDate ? new Date(ad.startDate).getTime() : ad.createdAt ? new Date(ad.createdAt).getTime() : Date.now();
											const elapsedDays = Math.max(0, Math.floor((Date.now() - startMs) / 864e5));
											const percentDelivered = purchased > 0 ? Math.round(delivered / purchased * 100) : 0;
											const ctrDelivered = delivered > 0 ? (clicks / delivered * 100).toFixed(1) : "0.0";
											const ctrPurchased = purchased > 0 ? (clicks / purchased * 100).toFixed(2) : "0.00";
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
												className: "hover:bg-slate-750/50",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
														className: "py-2.5 pr-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-black text-white block truncate max-w-[150px]",
															children: ad.sponsorName
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center gap-1.5 mt-0.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[9.5px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold",
																children: ad.package || "Starter"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: `text-[9px] px-1.5 py-0.2 rounded font-bold ${ad.paid === "yes" ? "bg-emerald-950 text-emerald-400 border border-emerald-800" : "bg-rose-950 text-rose-400 border border-rose-800"}`,
																children: [
																	"$",
																	ad.amountPaid ?? pkg?.priceUsd ?? 5,
																	" • ",
																	ad.paid === "yes" ? "Paid" : "Unpaid"
																]
															})]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
														className: "py-2.5 font-mono",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-cyan-300 font-bold",
																children: delivered.toLocaleString()
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "text-slate-400 text-[10.5px]",
																children: [
																	" ",
																	"/ ",
																	purchased.toLocaleString()
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "text-[9.5px] text-slate-500 block",
																children: [
																	"(",
																	percentDelivered,
																	"% delivered • ",
																	elapsedDays,
																	"/",
																	minDays,
																	"d)"
																]
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "py-2.5 font-mono text-emerald-400 font-bold",
														children: clicks.toLocaleString()
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
														className: "py-2.5 font-mono text-xs",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-bold text-amber-300",
															children: [ctrDelivered, "%"]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[10px] text-slate-400 block font-normal",
															children: [
																"vs Purchased: ",
																ctrPurchased,
																"%"
															]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "py-2.5",
														children: (() => {
															const badge = getSponsorAdStatusBadge(ad);
															return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => handleToggleAdStatus(ad),
																className: `text-[9.5px] font-black px-2.5 py-0.5 rounded-full uppercase border cursor-pointer tap-bounce block text-center max-w-[130px] ${badge.badgeClass}`,
																title: "Status: Draft, Waiting for payment, Running, Finished, Paused (Click to toggle)",
																children: badge.label
															});
														})()
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
														className: "py-2.5 text-right space-x-1 whitespace-nowrap",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => {
																	soundService.playClick();
																	setPreviewAd(ad);
																	setPreviewPlacement("home");
																},
																className: "p-1 bg-sky-950 hover:bg-sky-900 border border-sky-800 rounded text-sky-300 hover:text-white",
																title: "Preview ad in Home, Video list & Quiz placements",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3 h-3" })
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => handleCopySponsorReport(ad),
																className: "p-1 bg-slate-700 hover:bg-slate-600 rounded text-slate-300 hover:text-white",
																title: "Copy Sponsor Report",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3" })
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => handleEditAd(ad),
																className: "p-1 bg-slate-700 hover:bg-slate-600 rounded text-slate-300 hover:text-white",
																title: "Edit Ad",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3 h-3" })
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																type: "button",
																onClick: () => handleDeleteAd(ad.id),
																className: `p-1 rounded text-[10px] font-bold ${confirmDeleteAdId === ad.id ? "bg-red-600 text-white px-1.5" : "bg-red-950/80 hover:bg-red-900 text-red-300 hover:text-white"}`,
																title: confirmDeleteAdId === ad.id ? "Click again to delete ad" : "Delete Ad",
																children: confirmDeleteAdId === ad.id ? "Confirm?" : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3" })
															})
														]
													})
												]
											}, ad.id);
										})
									})]
								})
							})]
						})
					]
				}),
				activeAdminTab === "enquiries" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-800/90 border border-slate-700 rounded-2xl p-4 space-y-3.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 border-b border-slate-700 pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-lg",
									children: "📢"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "font-black text-sm text-white",
									children: "Sponsor Enquiries"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-400",
									children: [
										"Inbound sponsor partnership requests (",
										enquiries.length,
										" total) • Newest first"
									]
								})] })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: fetchEnquiries,
								disabled: loadingEnquiries,
								className: "px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs font-bold text-slate-200 flex items-center gap-1.5 tap-bounce",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${loadingEnquiries ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Refresh" })]
							})]
						}), loadingEnquiries ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-12 text-center text-slate-400 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-6 h-6 animate-spin mx-auto mb-2 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading sponsor enquiries..." })]
						}) : enquiries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-12 text-center text-slate-400 text-xs bg-slate-900/50 rounded-2xl border border-slate-800 p-6 space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inbox, { className: "w-8 h-8 mx-auto text-slate-600 mb-2" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-black text-slate-300",
									children: "No sponsor enquiries yet"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-slate-500",
									children: "When prospective sponsors submit an enquiry through the \"Advertise with us\" section, their details will appear here."
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: enquiries.map((enquiry) => {
								const isContacted = enquiry.status === "contacted";
								const isContacting = contactingId === enquiry.id;
								const dateFormatted = enquiry.createdAt?.toMillis ? new Date(enquiry.createdAt.toMillis()).toLocaleString() : enquiry.createdAt ? new Date(enquiry.createdAt).toLocaleString() : "Recently submitted";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `p-3.5 rounded-2xl border transition-all space-y-2.5 ${isContacted ? "bg-slate-900/70 border-slate-800 opacity-90" : "bg-slate-900 border-amber-500/40 ring-1 ring-amber-500/20"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 flex-wrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `px-2 py-0.5 rounded-full text-[10px] font-black ${isContacted ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse"}`,
													children: isContacted ? "Contacted ✓" : "New Enquiry"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-slate-400 font-mono",
													children: dateFormatted
												})]
											}), !isContacted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleMarkEnquiryContacted(enquiry.id),
												disabled: isContacting,
												className: "px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-[10px] font-black flex items-center gap-1 shadow-xs tap-bounce",
												children: isContacting ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3 h-3 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Saving..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mark as Contacted" })] })
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] text-emerald-400 font-bold flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Contacted" })]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h5", {
												className: "font-black text-sm text-white flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building, { className: "w-3.5 h-3.5 text-amber-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: enquiry.businessName })]
											}), enquiry.websiteLink && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
												href: enquiry.websiteLink,
												target: "_blank",
												rel: "noopener noreferrer",
												className: "text-xs text-sky-400 hover:underline flex items-center gap-1 font-mono break-all",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3 h-3 shrink-0" }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: enquiry.websiteLink }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-2.5 h-2.5 shrink-0" })
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between p-2 rounded-xl bg-slate-800/80 border border-slate-700",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-3.5 h-3.5 text-slate-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs text-slate-200 font-mono truncate",
														title: enquiry.email,
														children: enquiry.email
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleCopyEnquiryField(enquiry.email, `${enquiry.id}-email`),
													className: "ml-2 px-2 py-1 bg-slate-700 hover:bg-slate-600 text-[10px] font-black rounded-lg text-slate-200 flex items-center gap-1 shrink-0 tap-bounce",
													title: "Copy Email",
													children: copiedEnquiryKey === `${enquiry.id}-email` ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-emerald-400",
														children: "Copied!"
													})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy Email" })] })
												})]
											}), enquiry.phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between p-2 rounded-xl bg-slate-800/80 border border-slate-700",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5 min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3.5 h-3.5 text-slate-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-xs text-slate-200 font-mono truncate",
														title: enquiry.phone,
														children: enquiry.phone
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleCopyEnquiryField(enquiry.phone, `${enquiry.id}-phone`),
													className: "ml-2 px-2 py-1 bg-slate-700 hover:bg-slate-600 text-[10px] font-black rounded-lg text-slate-200 flex items-center gap-1 shrink-0 tap-bounce",
													title: "Copy Phone",
													children: copiedEnquiryKey === `${enquiry.id}-phone` ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-emerald-400",
														children: "Copied!"
													})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy Phone" })] })
												})]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center p-2 rounded-xl bg-slate-800/40 border border-slate-800 text-[11px] text-slate-500 italic",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-3.5 h-3.5 mr-1.5 opacity-50 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No phone provided" })]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-2.5 rounded-xl bg-slate-800/60 border border-slate-750 text-xs text-slate-200 space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] font-black text-slate-400 uppercase tracking-wider block",
												children: [
													"Enquiry Message (",
													enquiry.message?.length || 0,
													"/1000)"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "whitespace-pre-wrap leading-relaxed font-sans text-slate-300",
												children: enquiry.message
											})]
										})
									]
								}, enquiry.id);
							})
						})]
					})
				}),
				activeAdminTab === "videos" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-800/90 border border-slate-700 rounded-2xl p-4 space-y-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 border-b border-slate-700 pb-3 flex-wrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-9 h-9 rounded-xl bg-pink-500/20 text-pink-400 flex items-center justify-center text-lg",
										children: "🎬"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-black text-sm text-white",
										children: "Curated Learning Videos"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-slate-400",
										children: [
											"Firestore collection ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "videos" }),
											" (",
											adminVideos.length,
											" custom videos)"
										]
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setShowSingleVideoForm(!showSingleVideoForm);
											setEditingVideoId(null);
											setSingleVideoTitle("");
											setSingleVideoLink("");
										},
										className: "px-3 py-1.5 bg-pink-600 hover:bg-pink-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 tap-bounce shadow-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showSingleVideoForm ? "Close Form" : "Add Video" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: fetchAdminVideos,
										disabled: loadingAdminVideos,
										className: "px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded-xl text-xs font-bold text-slate-200 flex items-center gap-1.5 tap-bounce",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${loadingAdminVideos ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Refresh" })]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-900/90 border border-slate-750 p-3.5 rounded-2xl space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center justify-between",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h5", {
											className: "font-black text-xs text-white uppercase tracking-wider flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Bulk Add Videos" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-pink-400 bg-pink-950/60 border border-pink-700 px-2 py-0.2 rounded-full font-mono",
												children: "category | title | YouTube link"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-400 mt-0.5",
											children: "Paste many lines below. Video ID and thumbnail will be automatically extracted from any YouTube URL format."
										})] })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										rows: 4,
										value: bulkVideoText,
										onChange: (e) => setBulkVideoText(e.target.value),
										placeholder: `Science | Solar System & Space Exploration | https://www.youtube.com/watch?v=libKVRa01L8\nArts | 3D Origami Cube Craft | https://youtu.be/cScuMgYHKeM\nCooking | How to Grow Home Organic Mint | https://www.youtube.com/watch?v=B0DrWAUsNSc\nNature | Rainforest Ecosystems Documentary | https://www.youtube.com/watch?v=3vijLre760w`,
										className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-white placeholder-slate-600 focus:outline-hidden focus:border-pink-500 resize-none leading-relaxed"
									}),
									bulkSaveNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-2.5 rounded-xl bg-slate-800 border border-pink-500/50 text-xs font-bold text-pink-300",
										children: bulkSaveNotice
									}),
									parsedBulkResults.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-1 border-t border-slate-800",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-bold text-slate-300",
												children: [
													"Live Preview (",
													parsedBulkResults.filter((r) => r.isValid).length,
													" valid / ",
													parsedBulkResults.length,
													" total)"
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: handleSaveBulkVideos,
												disabled: savingBulkVideos || parsedBulkResults.filter((r) => r.isValid).length === 0,
												className: "px-3.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow-md tap-bounce",
												children: savingBulkVideos ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Saving to Cloud..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Save Valid Videos to Cloud (",
													parsedBulkResults.filter((r) => r.isValid).length,
													")"
												] })] })
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "overflow-x-auto max-h-48 rounded-xl border border-slate-700/80 bg-slate-950/60 scrollbar-thin",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
												className: "w-full text-left text-xs",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
													className: "bg-slate-900 text-slate-400 font-bold border-b border-slate-800 text-[10px] uppercase",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
															className: "p-2",
															children: "Line"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
															className: "p-2",
															children: "Status"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
															className: "p-2",
															children: "Category"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
															className: "p-2",
															children: "Title"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
															className: "p-2",
															children: "Video ID"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
															className: "p-2",
															children: "Thumb"
														})
													] })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
													className: "divide-y divide-slate-850 font-mono text-[11px]",
													children: parsedBulkResults.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
														className: item.isValid ? "hover:bg-slate-900/50" : "bg-red-950/20 text-red-300",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
																className: "p-2 font-bold text-slate-400",
																children: ["#", item.lineIndex]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-2",
																children: item.isValid ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "inline-flex items-center gap-1 text-emerald-400 font-bold font-sans text-xs",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Valid" })]
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "inline-flex items-center gap-1 text-red-400 font-bold font-sans text-[10px]",
																	title: item.error,
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "w-3.5 h-3.5 text-red-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "truncate max-w-[120px]",
																		children: item.error
																	})]
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-2 font-sans text-slate-200",
																children: item.category
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-2 font-sans text-white max-w-[160px] truncate",
																title: item.title,
																children: item.title
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-2 text-cyan-300",
																children: item.videoId || "—"
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
																className: "p-2",
																children: item.videoId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
																	src: item.thumbnail,
																	alt: "",
																	className: "w-10 h-6 object-cover rounded border border-slate-700"
																}) : "—"
															})
														]
													}, item.lineIndex))
												})]
											})
										})]
									})
								]
							}),
							showSingleVideoForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: handleSaveSingleVideo,
								className: "bg-slate-900 p-4 rounded-2xl border border-pink-500/40 space-y-3 animate-in fade-in",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between border-b border-slate-800 pb-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
											className: "font-black text-xs text-white uppercase tracking-wider",
											children: editingVideoId ? "Edit Video" : "Add Single Video"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setShowSingleVideoForm(false),
											className: "text-slate-400 hover:text-white text-xs font-bold",
											children: "Cancel"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "font-bold text-slate-300 block mb-1 text-[11px]",
											children: "Category *"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											required: true,
											value: singleVideoCategory,
											onChange: (e) => setSingleVideoCategory(e.target.value),
											placeholder: "Science, Arts, Cooking, Nature...",
											className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-hidden focus:border-pink-500 text-xs"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "font-bold text-slate-300 block mb-1 text-[11px]",
											children: "Display Order (1 = top)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: "1",
											value: singleVideoOrder,
											onChange: (e) => setSingleVideoOrder(parseInt(e.target.value, 10) || 1),
											className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono font-medium focus:outline-hidden focus:border-pink-500 text-xs"
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-bold text-slate-300 block mb-1 text-[11px]",
										children: "Video Title *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										value: singleVideoTitle,
										onChange: (e) => setSingleVideoTitle(e.target.value),
										placeholder: "e.g. Solar System & Planetary Science 101",
										className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-hidden focus:border-pink-500 text-xs"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-bold text-slate-300 block mb-1 text-[11px]",
										children: "YouTube Link or 11-char Video ID *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										value: singleVideoLink,
										onChange: (e) => setSingleVideoLink(e.target.value),
										placeholder: "https://www.youtube.com/watch?v=libKVRa01L8 or libKVRa01L8",
										className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono text-xs focus:outline-hidden focus:border-pink-500"
									})] }),
									singleVideoNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-2.5 rounded-xl bg-rose-950/80 border border-rose-700 text-rose-200 text-xs font-bold",
										children: singleVideoNotice
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "submit",
										className: "w-full py-2 bg-pink-600 hover:bg-pink-500 text-white font-black text-xs rounded-xl shadow-md tap-bounce flex items-center justify-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: editingVideoId ? "Update Video" : "Save Video to Firestore" })]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 flex-wrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full",
										children: adminVideoCategories.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												soundService.playClick();
												setAdminVideoFilter(cat);
											},
											className: `px-2.5 py-1 rounded-xl text-xs font-bold tap-bounce transition-all ${adminVideoFilter === cat ? "bg-pink-600 text-white font-black shadow-xs" : "bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-750"}`,
											children: cat
										}, cat))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] text-slate-400 font-mono",
										children: [filteredAdminVideos.length, " videos"]
									})]
								}), loadingAdminVideos ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-10 text-center text-slate-400 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-6 h-6 animate-spin mx-auto mb-2 text-pink-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading Firestore videos..." })]
								}) : filteredAdminVideos.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-8 text-center bg-slate-900/60 rounded-2xl border border-slate-800 space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-8 h-8 mx-auto text-slate-600" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-bold text-slate-300 text-xs",
											children: "No custom Firestore videos yet"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500 max-w-sm mx-auto",
											children: "Use the bulk paste tool above to add multiple educational videos in one click!"
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-2.5",
									children: filteredAdminVideos.map((video, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `p-3 rounded-2xl border flex items-center gap-3 transition-all ${video.approved !== false ? "bg-slate-900 border-slate-800" : "bg-slate-900/60 border-slate-850 opacity-60"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "w-16 h-10 rounded-lg overflow-hidden bg-slate-950 shrink-0 border border-slate-800 relative",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: video.thumbnail,
													alt: "",
													className: "w-full h-full object-cover",
													loading: "lazy"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex-1 min-w-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-1.5",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[9px] font-black uppercase px-1.5 py-0.2 rounded-md bg-pink-950 text-pink-300 border border-pink-800",
																children: video.category
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "text-[10px] text-slate-400 font-mono",
																children: ["#", video.order ?? idx + 1]
															}),
															video.approved === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[9px] font-black uppercase px-1.5 py-0.2 rounded-md bg-slate-800 text-slate-400",
																children: "Hidden"
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
														className: "font-bold text-xs text-white truncate mt-0.5",
														children: video.title
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[10px] text-slate-500 font-mono",
														children: ["ID: ", video.videoId]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-col gap-1 shrink-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: idx === 0,
													onClick: () => handleMoveVideoOrder(idx, "up"),
													className: "p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300",
													title: "Move Up",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "w-3 h-3" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													disabled: idx === filteredAdminVideos.length - 1,
													onClick: () => handleMoveVideoOrder(idx, "down"),
													className: "p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300",
													title: "Move Down",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "w-3 h-3" })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1 shrink-0",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => handleToggleVideoApproved(video),
														className: `px-2 py-1 rounded-lg text-[10px] font-black tap-bounce border ${video.approved !== false ? "bg-emerald-950 text-emerald-300 border-emerald-800" : "bg-slate-800 text-slate-400 border-slate-700"}`,
														title: "Toggle Approved / Hidden",
														children: video.approved !== false ? "Show" : "Hide"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => {
															soundService.playClick();
															setEditingVideoId(video.id);
															setSingleVideoCategory(video.category);
															setSingleVideoTitle(video.title);
															setSingleVideoLink(video.videoId);
															setSingleVideoOrder(video.order || idx + 1);
															setShowSingleVideoForm(true);
														},
														className: "p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white",
														title: "Edit Video",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PenLine, { className: "w-3 h-3" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => handleDeleteVideo(video.id),
														className: `p-1.5 rounded-lg text-[10px] font-bold ${confirmDeleteVideoId === video.id ? "bg-red-600 text-white px-2" : "bg-red-950/80 hover:bg-red-900 text-red-300 hover:text-white"}`,
														title: confirmDeleteVideoId === video.id ? "Click again to delete video" : "Delete Video",
														children: confirmDeleteVideoId === video.id ? "Confirm?" : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3 h-3" })
													})
												]
											})
										]
									}, video.id))
								})]
							})
						]
					})
				}),
				activeAdminTab === "rotation" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-800/90 border border-slate-700 rounded-2xl p-4 space-y-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-lg",
									children: "📅"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "font-black text-sm text-white",
									children: "Curriculum Rotation Start Date"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-400",
									children: [
										"Reads and writes to Firestore document ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "config/rotation" }),
										"."
									]
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-slate-900/90 rounded-xl border border-slate-800 text-xs space-y-2 leading-relaxed text-slate-300",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "How Rotation Works:" }), " All quizzes (950+ question bank) and videos (195 verified items) rotate daily at local midnight starting from this launch date. The schedule will never wrap around before Day 190."] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-400",
									children: [
										"If this document does not exist when any user first opens the app, it automatically initializes with that day's date once. Only authorized admin (",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "joyearnlearner@gmail.com" }),
										") can edit this value."
									]
								})]
							}),
							launchDateError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "p-2.5 bg-red-950 border border-red-700 text-red-300 rounded-xl text-xs font-bold",
								children: launchDateError
							}),
							launchDateSavedSuccess && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-2.5 bg-emerald-950 border border-emerald-700 text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Launch date successfully updated in Firestore config/rotation! ✓" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "text-xs font-black text-white block",
									children: "Set Launch Date (YYYY-MM-DD)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "date",
										value: launchDate,
										onChange: (e) => setLaunchDate(e.target.value),
										className: "flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono text-sm focus:outline-hidden focus:border-amber-500"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: handleSaveLaunchDate,
										disabled: savingLaunchDate,
										className: "px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 tap-bounce shadow-md",
										children: savingLaunchDate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Saving..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Launch Date" })] })
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[10px] text-slate-500 flex justify-between items-center pt-2 border-t border-slate-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Current Configured Date: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-indigo-400 font-mono",
									children: launchDate || "Loading..."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: fetchLaunchDate,
									className: "text-slate-400 hover:text-white flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reload" })]
								})]
							})
						]
					})
				}),
				activeAdminTab === "vlogs" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 border-b border-slate-800 pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setVlogSubTab("pending");
									},
									className: `px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${vlogSubTab === "pending" ? "bg-amber-500 text-slate-950 font-black" : "bg-slate-800 text-slate-400 hover:text-white"}`,
									children: [
										"Pending Approvals (",
										pendingVlogs.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setVlogSubTab("reported");
									},
									className: `px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${vlogSubTab === "reported" ? "bg-rose-600 text-white font-black" : "bg-slate-800 text-slate-400 hover:text-white"}`,
									children: [
										"Reported Vlogs (",
										reportedVlogs.length,
										")"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: fetchAdminVlogs,
								disabled: loadingVlogs,
								className: "px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${loadingVlogs ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Refresh" })]
							})]
						}),
						vlogActionNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 bg-emerald-950/90 border border-emerald-600 text-emerald-300 text-xs font-bold rounded-xl flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: vlogActionNotice }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setVlogActionNotice(null),
								className: "text-emerald-400 hover:text-white text-xs font-bold ml-2",
								children: "✕"
							})]
						}),
						vlogSubTab === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-slate-400",
								children: "Review community-submitted YouTube vlogs. Only approved vlogs appear in the public feed."
							}), pendingVlogs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-10 h-10 text-emerald-400 mx-auto opacity-70" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-bold text-slate-300 text-sm",
										children: "No Pending Vlogs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "All submissions have been reviewed."
									})
								]
							}) : pendingVlogs.map((vlog) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-850 border border-slate-700 rounded-2xl p-3.5 space-y-3 shadow-md",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col sm:flex-row gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: vlog.thumbnail || `https://i.ytimg.com/vi/${vlog.videoId}/hqdefault.jpg`,
										alt: vlog.title,
										className: "w-full sm:w-40 h-24 object-cover rounded-xl bg-slate-900 shrink-0 border border-slate-700",
										onError: (e) => {
											e.target.style.display = "none";
										}
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 flex-wrap",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-300 text-[10px] font-black uppercase",
													children: vlog.category
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10px] text-slate-400 font-mono",
													children: [
														"Type: ",
														vlog.videoType === "upload" ? "Native Upload" : vlog.videoType === "recorded" ? "Recorded Live" : "YouTube",
														" ",
														vlog.videoId ? `(ID: ${vlog.videoId})` : ""
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
												className: "font-black text-sm text-white leading-snug",
												children: vlog.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-300 line-clamp-2",
												children: vlog.description
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] text-slate-400 pt-1",
												children: [
													"Creator: ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
														className: "text-slate-200",
														children: vlog.creatorName
													}),
													" • Submitted: ",
													new Date(vlog.createdAt).toLocaleDateString()
												]
											}),
											vlog.videoId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
												href: `https://www.youtube.com/watch?v=${vlog.videoId}`,
												target: "_blank",
												rel: "noopener noreferrer",
												className: "inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 font-bold pt-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open on YouTube" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "inline-flex items-center gap-1 text-[11px] text-pink-400 font-bold pt-1",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Native Video File (",
													vlog.duration || "Short",
													")"
												] })
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "pt-2 border-t border-slate-800 space-y-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col sm:flex-row gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											placeholder: "Rejection reason (required if rejecting)...",
											value: rejectReasonInput[vlog.id] || "",
											onChange: (e) => setRejectReasonInput((prev) => ({
												...prev,
												[vlog.id]: e.target.value
											})),
											className: "flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-amber-500"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-2 shrink-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: async () => {
														soundService.playClick();
														await approveVlog(vlog.id);
														setVlogActionNotice(`✓ Approved vlog "${vlog.title}"!`);
														await fetchAdminVlogs();
													},
													className: "px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl tap-bounce shadow-sm flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Approve" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: async () => {
														const reason = rejectReasonInput[vlog.id]?.trim();
														if (!reason) {
															soundService.playWrong();
															setVlogActionNotice("Please enter a rejection reason in the field above first.");
															return;
														}
														soundService.playClick();
														await rejectVlog(vlog.id, reason);
														setVlogActionNotice(`✕ Rejected vlog with reason: ${reason}`);
														await fetchAdminVlogs();
													},
													className: "px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl tap-bounce shadow-sm",
													children: "Reject"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: async () => {
														if (confirmDeleteVlogId !== vlog.id) {
															soundService.playClick();
															setConfirmDeleteVlogId(vlog.id);
															return;
														}
														setConfirmDeleteVlogId(null);
														soundService.playClick();
														await deleteVlog(vlog.id);
														setVlogActionNotice(`Deleted vlog "${vlog.title}".`);
														await fetchAdminVlogs();
													},
													className: `px-3 py-1.5 font-bold text-xs rounded-xl tap-bounce ${confirmDeleteVlogId === vlog.id ? "bg-rose-600 text-white" : "bg-rose-900/60 hover:bg-rose-800 text-rose-200"}`,
													children: confirmDeleteVlogId === vlog.id ? "Confirm Delete" : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
												})
											]
										})]
									})
								})]
							}, vlog.id))]
						}),
						vlogSubTab === "reported" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-rose-950/70 border border-rose-800 rounded-xl text-xs text-rose-200 flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-4 h-4 text-rose-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Auto-Hide Policy Active:" }), " Any community vlog with 3 or more reports is automatically hidden from public feed playback. You can block abusive creators or dismiss reports below."] })]
							}), reportedVlogs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-10 h-10 text-emerald-400 mx-auto opacity-70" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-bold text-slate-300 text-sm",
										children: "No Reported Vlogs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500",
										children: "Community reports are clean."
									})
								]
							}) : reportedVlogs.map((vlog) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-850 border border-slate-700 rounded-2xl p-3.5 space-y-3 shadow-md",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col sm:flex-row gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: vlog.thumbnail || `https://i.ytimg.com/vi/${vlog.videoId}/hqdefault.jpg`,
										alt: vlog.title,
										className: "w-full sm:w-40 h-24 object-cover rounded-xl bg-slate-900 shrink-0 border border-slate-700"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 flex-wrap",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-black uppercase flex items-center gap-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "⚠️" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
															vlog.reportCount,
															" ",
															vlog.reportCount === 1 ? "Report" : "Reports"
														] })]
													}),
													vlog.reportCount >= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-black uppercase",
														children: "Auto-Hidden From Feed"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[10px] text-slate-400 font-mono",
														children: ["Category: ", vlog.category]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
												className: "font-black text-sm text-white",
												children: vlog.title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-slate-300 line-clamp-2",
												children: vlog.description
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-[11px] text-slate-400 pt-1",
												children: [
													"Creator: ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
														className: "text-slate-200",
														children: vlog.creatorName
													}),
													" (UID: ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
														className: "text-[10px] font-mono text-slate-300",
														children: vlog.uid
													}),
													")"
												]
											}),
											vlog.videoId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
												href: `https://www.youtube.com/watch?v=${vlog.videoId}`,
												target: "_blank",
												rel: "noopener noreferrer",
												className: "inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 font-bold pt-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open on YouTube" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "inline-flex items-center gap-1 text-[11px] text-pink-400 font-bold pt-1",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Native Video File (",
													vlog.duration || "Short",
													")"
												] })
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-2 border-t border-slate-800 flex flex-wrap gap-2 justify-end",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: async () => {
												if (confirmBlockCreatorUid !== vlog.uid) {
													soundService.playClick();
													setConfirmBlockCreatorUid(vlog.uid);
													return;
												}
												setConfirmBlockCreatorUid(null);
												soundService.playClick();
												await blockCreatorGlobally(vlog.uid);
												setVlogActionNotice(`Blocked creator "${vlog.creatorName}" globally.`);
												await fetchAdminVlogs();
											},
											className: "px-3 py-1.5 bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs rounded-xl tap-bounce shadow-sm flex items-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ban, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: confirmBlockCreatorUid === vlog.uid ? "Confirm Block?" : "Block Creator" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: async () => {
												soundService.playClick();
												await approveVlog(vlog.id);
												setVlogActionNotice(`Cleared reports and re-approved vlog "${vlog.title}".`);
												await fetchAdminVlogs();
											},
											className: "px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl tap-bounce",
											children: "Dismiss Reports"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: async () => {
												if (confirmDeleteVlogId !== vlog.id) {
													soundService.playClick();
													setConfirmDeleteVlogId(vlog.id);
													return;
												}
												setConfirmDeleteVlogId(null);
												soundService.playClick();
												await deleteVlog(vlog.id);
												setVlogActionNotice(`Deleted vlog "${vlog.title}".`);
												await fetchAdminVlogs();
											},
											className: `px-3 py-1.5 font-bold text-xs rounded-xl tap-bounce ${confirmDeleteVlogId === vlog.id ? "bg-rose-600 text-white" : "bg-slate-800 hover:bg-slate-700 text-slate-300"}`,
											children: confirmDeleteVlogId === vlog.id ? "Confirm Delete?" : "Delete Vlog"
										})
									]
								})]
							}, vlog.id))]
						})
					]
				}),
				activeAdminTab === "entertainment_cms" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "font-black text-sm text-white flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-4 h-4 text-pink-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "JoyEarn Entertainment & Funny World CMS" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: "Publish comedy videos across all 15 categories, toggle Featured/Trending, verify creators & post announcements."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void loadEntertainmentCmsData(),
								disabled: cmsLoading,
								className: "px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold flex items-center gap-1.5 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${cmsLoading ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Refresh" })]
							})]
						}),
						cmsNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 rounded-xl bg-pink-950/80 border border-pink-500/40 text-pink-200 text-xs font-bold flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: cmsNotice }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setCmsNotice(null),
								className: "text-xs ml-2",
								children: "✕"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: async (e) => {
								e.preventDefault();
								if (!cmsTitle.trim() || !cmsMediaUrl.trim()) {
									setCmsNotice("Enter a video title and playable MP4/WebM or YouTube URL.");
									return;
								}
								setCmsPublishing(true);
								try {
									const ytId = cmsMediaUrl.includes("youtube.com") || cmsMediaUrl.includes("youtu.be") ? extractYouTubeId(cmsMediaUrl.trim()) || void 0 : void 0;
									const res = await submitVlog({
										uid: "joyearn_official",
										creatorName: "JoyEarn Entertainment Official",
										creatorPhotoURL: "/icon.svg",
										title: cmsTitle.trim(),
										description: `${cmsEntCategory} • Featured Entertainment Clip`,
										category: mapEntertainmentCategoryToVlogCategory(cmsEntCategory),
										entertainmentCategory: cmsEntCategory,
										videoType: ytId ? "youtube" : "upload",
										videoUrl: ytId ? void 0 : cmsMediaUrl.trim(),
										videoId: ytId,
										visibility: "public",
										isShort: true
									});
									if (res.success && res.vlog) {
										await adminUpdateEntertainmentVlog(res.vlog.id, {
											isFeatured: cmsFeatured,
											isTrending: cmsTrending,
											entertainmentCategory: cmsEntCategory
										});
										setCmsTitle("");
										setCmsMediaUrl("");
										setCmsNotice(`Published "${res.vlog.title}" to ${cmsEntCategory}!`);
										await loadEntertainmentCmsData();
									} else setCmsNotice(res.error || "Failed to publish video.");
								} finally {
									setCmsPublishing(false);
								}
							},
							className: "bg-slate-800/80 border border-slate-700 rounded-2xl p-3.5 space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
									className: "text-xs font-black text-pink-300 uppercase",
									children: "Publish Funny / Entertainment Clip (15 Categories)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: cmsTitle,
										onChange: (e) => setCmsTitle(e.target.value),
										placeholder: "Clip title (e.g. Desi Tea Time Comedy)",
										className: "bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										value: cmsEntCategory,
										onChange: (e) => setCmsEntCategory(e.target.value),
										className: "bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white",
										children: FUNNY_ENTERTAINMENT_CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: c,
											children: ["🎭 ", c]
										}, c))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "url",
									value: cmsMediaUrl,
									onChange: (e) => setCmsMediaUrl(e.target.value),
									placeholder: "Direct HTTPS MP4/WebM or YouTube URL...",
									className: "w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-1.5 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: cmsFeatured,
												onChange: (e) => setCmsFeatured(e.target.checked)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-amber-300",
												children: "Featured"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-1.5 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: cmsTrending,
												onChange: (e) => setCmsTrending(e.target.checked)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-bold text-pink-300",
												children: "Trending"
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										disabled: cmsPublishing,
										className: "px-4 py-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs font-black disabled:opacity-50",
										children: cmsPublishing ? "Publishing..." : "Publish to Feed"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-800/80 border border-slate-700 rounded-2xl p-3 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h5", {
										className: "text-xs font-black text-sky-300 flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Verify Creator Account" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: verifyUidInput,
										onChange: (e) => setVerifyUidInput(e.target.value),
										placeholder: "Creator UID...",
										className: "w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white font-mono"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-xs flex items-center gap-1.5 text-slate-300",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: verifyCreatorFlag,
												onChange: (e) => setVerifyCreatorFlag(e.target.checked)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Verified Badge" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: async () => {
												if (!verifyUidInput.trim()) return;
												const ok = await adminToggleCreatorVerification(verifyUidInput.trim(), verifyCreatorFlag);
												setCmsNotice(ok ? `Creator ${verifyUidInput.trim()} ${verifyCreatorFlag ? "verified" : "unverified"}.` : "Creator verification requires live backend auth.");
											},
											className: "px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-black",
											children: "Apply"
										})]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-800/80 border border-slate-700 rounded-2xl p-3 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h5", {
										className: "text-xs font-black text-purple-300 flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Platform Announcement" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: announcementTitle,
										onChange: (e) => setAnnouncementTitle(e.target.value),
										placeholder: "Headline...",
										className: "w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: announcementBody,
											onChange: (e) => setAnnouncementBody(e.target.value),
											placeholder: "Announcement text...",
											className: "flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: async () => {
												if (!announcementTitle.trim() || !announcementBody.trim()) return;
												if ((await adminPublishAnnouncement({
													title: announcementTitle.trim(),
													message: announcementBody.trim()
												})).ok) {
													setAnnouncementTitle("");
													setAnnouncementBody("");
													setCmsNotice("Live announcement published to Home feed!");
													await loadEntertainmentCmsData();
												}
											},
											className: "px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black shrink-0",
											children: "Post"
										})]
									})
								]
							})]
						}),
						announcements.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-800/60 border border-slate-700 rounded-2xl p-3 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h5", {
								className: "text-xs font-black text-white",
								children: [
									"Live Announcements (",
									announcements.length,
									")"
								]
							}), announcements.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 text-xs bg-slate-900 p-2 rounded-xl border border-slate-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
											className: "text-pink-300",
											children: [a.title, ":"]
										}),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-300",
											children: a.message
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: async () => {
										await apiFetch(`/api/v1/admin/announcements/${encodeURIComponent(a.id)}`, {
											method: "DELETE",
											requireAuth: true
										});
										await loadEntertainmentCmsData();
									},
									className: "text-rose-400 hover:text-rose-300 p-1",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
								})]
							}, a.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h5", {
								className: "text-xs font-black text-white flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-4 h-4 text-pink-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Manage Live Entertainment Videos (",
									cmsVideos.length,
									")"
								] })]
							}), cmsVideos.slice(0, 25).map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-slate-900 border border-slate-800 rounded-2xl p-2.5 flex items-center justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-black text-white truncate",
										children: v.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] text-slate-400 truncate",
										children: [
											v.entertainmentCategory || v.category,
											" • ",
											v.creatorName,
											" • ",
											v.viewCount || 0,
											" views"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 shrink-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: async () => {
												await adminUpdateEntertainmentVlog(v.id, { isFeatured: !v.isFeatured });
												setCmsVideos((prev) => prev.map((item) => item.id === v.id ? {
													...item,
													isFeatured: !item.isFeatured
												} : item));
											},
											className: `px-2 py-1 rounded-lg text-[10px] font-black border ${v.isFeatured ? "bg-amber-500/20 border-amber-400 text-amber-300" : "bg-slate-800 border-slate-700 text-slate-400"}`,
											children: "★ Featured"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: async () => {
												await adminUpdateEntertainmentVlog(v.id, { isTrending: !v.isTrending });
												setCmsVideos((prev) => prev.map((item) => item.id === v.id ? {
													...item,
													isTrending: !item.isTrending
												} : item));
											},
											className: `px-2 py-1 rounded-lg text-[10px] font-black border ${v.isTrending ? "bg-pink-500/20 border-pink-400 text-pink-300" : "bg-slate-800 border-slate-700 text-slate-400"}`,
											children: "🔥 Trending"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: async () => {
												await adminUpdateEntertainmentVlog(v.id, { visibility: v.visibility === "private" ? "public" : "private" });
												setCmsVideos((prev) => prev.map((item) => item.id === v.id ? {
													...item,
													visibility: item.visibility === "private" ? "public" : "private"
												} : item));
											},
											className: "px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 border border-slate-700 text-slate-200",
											children: v.visibility === "private" ? "Hidden" : "Public"
										})
									]
								})]
							}, v.id))]
						}),
						(moderationQueue.reports && moderationQueue.reports.length > 0 || moderationQueue.appeals && moderationQueue.appeals.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-900 border border-slate-800 rounded-2xl p-3 space-y-1.5 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h5", {
								className: "font-black text-amber-300",
								children: [
									"Safety Queue: ",
									moderationQueue.reports?.length || 0,
									" reports • ",
									moderationQueue.appeals?.length || 0,
									" appeals"
								]
							}), moderationQueue.appeals?.slice(0, 5).map((ap) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-slate-300",
								children: [
									"Appeal on ",
									ap.vlogId,
									": ",
									ap.reason,
									" (",
									ap.status,
									")"
								]
							}, ap.id))]
						})
					]
				}),
				activeAdminTab === "revenue_target" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-800/95 border border-emerald-500/40 rounded-2xl p-4 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-5 h-5" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "font-black text-sm text-white",
											children: "Real Business Revenue, User Liabilities & Net P&L"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-slate-400",
											children: [
												"Live Firestore user balances & withdrawals vs logged revenue (",
												userSummary?.source === "firestore" ? "Firestore Live" : "Offline / Cached",
												")."
											]
										})] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void fetchUserSummary(),
										disabled: loadingUserSummary,
										className: "px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${loadingUserSummary ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sync" })]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-slate-800",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] uppercase font-bold text-slate-400 block",
													children: "Total Registered Users"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-lg font-black text-white font-mono mt-0.5",
													children: (userSummary?.totalUsers ?? 0).toLocaleString()
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-slate-500",
													children: "Firestore users (up to 500)"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-slate-800",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] uppercase font-bold text-indigo-400 block",
													children: "Real Active Today (DAU)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-lg font-black text-indigo-300 font-mono mt-0.5",
													children: (userSummary?.activeTodayUsers ?? 0).toLocaleString()
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-slate-500",
													children: "Active on local/UTC today"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-slate-800",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] uppercase font-bold text-emerald-400 block",
													children: "New Today"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-lg font-black text-emerald-300 font-mono mt-0.5",
													children: (userSummary?.newTodayUsers ?? 0).toLocaleString()
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-slate-500",
													children: "Created & active today"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-slate-800",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] uppercase font-bold text-sky-400 block",
													children: "Returning Today"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-lg font-black text-sky-300 font-mono mt-0.5",
													children: (userSummary?.returningTodayUsers ?? 0).toLocaleString()
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-slate-500",
													children: "Prior accounts active today"
												})
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 sm:grid-cols-3 gap-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-slate-800",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] uppercase font-bold text-slate-400 block",
													children: "AdMob Reporting Confirmed"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-base font-black text-slate-200 font-mono mt-0.5",
													children: ["$", financialOverview.admobConfirmedPayoutUsd.toFixed(2)]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-amber-400",
													children: "API not linked (check AdMob Console)"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-emerald-500/30",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] uppercase font-bold text-emerald-400 block",
													children: "Logged Monthly Net Rev"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-base font-black text-emerald-300 font-mono mt-0.5",
													children: ["$", financialOverview.manualLoggedRevenueUsd.toFixed(2)]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-slate-500",
													children: "Admin-entered pool revenues"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-amber-500/30",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] uppercase font-bold text-amber-400 block",
													children: "Est. Device Ad Value Today"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-base font-black text-amber-300 font-mono mt-0.5",
													children: ["$", financialOverview.estimatedTodayAdUsd.toFixed(4)]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10px] text-slate-500",
													children: [
														"ESTIMATE ONLY (",
														financialOverview.totalTodayImps,
														" imps @ $",
														estimatedEcpm.toFixed(2),
														")"
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-rose-500/30",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] uppercase font-bold text-rose-400 block",
													children: "Unconverted Eligible Liability"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-base font-black text-rose-300 font-mono mt-0.5",
													children: ["$", financialOverview.unconvertedEligibleUsd.toFixed(2)]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10px] text-slate-500",
													children: [(userSummary?.totalEligiblePoints ?? 0).toLocaleString(), " pts @ 10k = $1"]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-rose-500/30",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] uppercase font-bold text-rose-400 block",
													children: "User USD Balances + Pending"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-base font-black text-rose-300 font-mono mt-0.5",
													children: ["$", (financialOverview.convertedUsersUsd + financialOverview.pendingWithdrawalsUsd).toFixed(2)]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10px] text-slate-500",
													children: [
														"Bal $",
														financialOverview.convertedUsersUsd.toFixed(2),
														" + Pend $",
														financialOverview.pendingWithdrawalsUsd.toFixed(2)
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-slate-700",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] uppercase font-bold text-slate-400 block",
													children: "Paid Withdrawals / JoyPts"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-base font-black text-white font-mono mt-0.5",
													children: ["$", financialOverview.paidWithdrawalsUsd.toFixed(2)]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10px] text-slate-500",
													children: [(userSummary?.totalUserPoints ?? 0).toLocaleString(), " total JoyPts"]
												})
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "text-[11px] font-bold text-slate-400 uppercase block",
												children: "Monthly Operating / Hosting Costs ($ USD)"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "number",
												min: "0",
												step: "1",
												value: monthlyOperatingCostUsd,
												onChange: (e) => {
													const val = Math.max(0, parseFloat(e.target.value) || 0);
													setMonthlyOperatingCostUsd(val);
													try {
														localStorage.setItem("joyearn_admin_operating_costs_usd", String(val));
													} catch {}
												},
												className: "w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono text-xs focus:outline-hidden focus:border-emerald-500"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-500",
												children: "Firebase / domain / payout fees (stored locally)"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `p-3 rounded-xl border ${financialOverview.netBusinessPositionUsd >= 0 ? "bg-emerald-950/50 border-emerald-500/40" : "bg-rose-950/50 border-rose-500/40"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] font-bold uppercase text-slate-300 block",
												children: "Net Available Business Position"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: `text-xl font-black font-mono mt-0.5 ${financialOverview.netBusinessPositionUsd >= 0 ? "text-emerald-300" : "text-rose-300"}`,
												children: [
													financialOverview.netBusinessPositionUsd >= 0 ? "" : "-",
													"$",
													Math.abs(financialOverview.netBusinessPositionUsd).toFixed(2),
													" USD"
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] text-slate-400",
												children: [
													"Logged Rev − Paid − Pending − User USD Bal − Costs (excludes unconverted pts $",
													financialOverview.unconvertedEligibleUsd.toFixed(2),
													")"
												]
											})
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminAdMobAnalyticsPanel, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-800/90 border border-slate-700 rounded-2xl p-4 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-lg",
										children: "🎯"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-black text-sm text-white",
										children: "Ad Revenue Target & DAU Calculator"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-400",
										children: "Calculate required Daily Active Users (DAU) and manage dynamic ad frequency capping."
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-[11px] font-bold text-slate-400 uppercase block",
													children: "Daily Revenue Target ($ USD)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													min: "1",
													value: dailyRevTarget,
													onChange: (e) => setDailyRevTarget(Math.max(1, parseFloat(e.target.value) || 0)),
													className: "w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono font-bold text-sm focus:outline-hidden focus:border-amber-500"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10px] text-slate-500",
													children: [
														"Monthly target: $",
														(dailyRevTarget * 30).toLocaleString(),
														" USD"
													]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-[11px] font-bold text-slate-400 uppercase block",
													children: "Estimated eCPM ($ USD)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													step: "0.10",
													min: "0.10",
													value: estimatedEcpm,
													onChange: (e) => setEstimatedEcpm(Math.max(.1, parseFloat(e.target.value) || 0)),
													className: "w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono font-bold text-sm focus:outline-hidden focus:border-amber-500"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-slate-500",
													children: "Avg earnings per 1,000 impressions"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-slate-900/90 p-3 rounded-xl border border-slate-800 space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-[11px] font-bold text-slate-400 uppercase block",
													children: "Ads Per User / Day"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													min: "1",
													max: "50",
													value: adsPerUser,
													onChange: (e) => setAdsPerUser(Math.max(1, parseInt(e.target.value, 10) || 1)),
													className: "w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono font-bold text-sm focus:outline-hidden focus:border-amber-500"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-slate-500",
													children: "Banners + Native + Interstitial"
												})
											]
										})
									]
								}),
								(() => {
									const dailyRevPerUser = adsPerUser * estimatedEcpm / 1e3;
									const revPer100Users = dailyRevPerUser * 100;
									const requiredDau = Math.ceil(dailyRevTarget / (dailyRevPerUser || .001));
									const currentEstDaily = realDau * dailyRevPerUser;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-3 pt-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-center",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] uppercase font-bold text-amber-400 block",
															children: "Required DAU"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "text-lg font-black text-amber-300 font-mono mt-0.5",
															children: requiredDau.toLocaleString()
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] text-slate-400",
															children: "Users/Day"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] uppercase font-bold text-emerald-400 block",
															children: "Rev / User / Day"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-lg font-black text-emerald-300 font-mono mt-0.5",
															children: ["$", dailyRevPerUser.toFixed(4)]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] text-slate-400",
															children: "USD"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-3 bg-sky-500/10 border border-sky-500/30 rounded-xl text-center",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] uppercase font-bold text-sky-400 block",
															children: "Rev / 100 Users"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-lg font-black text-sky-300 font-mono mt-0.5",
															children: ["$", revPer100Users.toFixed(3)]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] text-slate-400",
															children: "USD / 100 users"
														})
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-center",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[10px] uppercase font-bold text-indigo-400 block",
															children: "Current Real DAU"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
															className: "text-lg font-black text-indigo-300 font-mono mt-0.5",
															children: realDau.toLocaleString()
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "text-[10px] text-slate-400",
															children: [
																"Est. $",
																currentEstDaily.toFixed(2),
																"/day"
															]
														})
													]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 border border-amber-500/40 rounded-xl text-center space-y-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-amber-400 text-xs font-black uppercase tracking-wider",
												children: "Estimate only, not a promise."
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-slate-400 leading-relaxed",
												children: "Actual ad revenue depends entirely on live Google AdMob bidding, CPM fluctuations by region, fill rates, user engagement, and seasonal demand. JoyEarn provides virtual JoyPoints with no fixed dollar guarantee."
											})]
										})]
									});
								})()
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-800/90 border border-slate-700 rounded-2xl p-4 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { className: "w-4 h-4 text-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-black text-sm text-white",
										children: "Today's Impressions by Ad Format"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setTodayImpressions(adMobManager.getTodayImpressions()),
									className: "text-xs text-slate-400 hover:text-white flex items-center gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Refresh" })]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 bg-slate-900 rounded-xl border border-slate-800 text-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] uppercase font-bold text-slate-400 block",
												children: "Banner"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-black text-white font-mono mt-0.5",
												children: todayImpressions.banner
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-500",
												children: "Adaptive banner"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 bg-slate-900 rounded-xl border border-slate-800 text-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] uppercase font-bold text-slate-400 block",
												children: "Native"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-black text-white font-mono mt-0.5",
												children: todayImpressions.native
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-500",
												children: "In feed cards"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 bg-slate-900 rounded-xl border border-slate-800 text-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] uppercase font-bold text-slate-400 block",
												children: "Interstitial"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-black text-amber-400 font-mono mt-0.5",
												children: todayImpressions.interstitial
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-500",
												children: "Natural breaks"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 bg-slate-900 rounded-xl border border-slate-800 text-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] uppercase font-bold text-slate-400 block",
												children: "Rewarded"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-black text-emerald-400 font-mono mt-0.5",
												children: todayImpressions.rewarded
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-500",
												children: "In-app perks"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 bg-slate-900 rounded-xl border border-slate-800 text-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] uppercase font-bold text-slate-400 block",
												children: "Rew. Interstitial"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-black text-pink-400 font-mono mt-0.5",
												children: todayImpressions.rewarded_interstitial || 0
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-500",
												children: "Transition perks"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 bg-slate-900 rounded-xl border border-slate-800 text-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] uppercase font-bold text-slate-400 block",
												children: "App Open"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-black text-sky-400 font-mono mt-0.5",
												children: todayImpressions.app_open || 0
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-500",
												children: "Foreground launch"
											})
										]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-800/90 border border-slate-700 rounded-2xl p-4 space-y-3.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersVertical, { className: "w-4 h-4 text-indigo-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-black text-sm text-white",
										children: "Dynamic Ad Configuration"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-400",
										children: "Adjust ad rules on the fly without rebuilding or redeploying the app."
									})] })]
								}),
								configSaveNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 bg-emerald-950 border border-emerald-600 text-emerald-300 text-xs font-bold rounded-xl flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: configSaveNotice })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-black text-white block",
												children: "AdMob Ads Enabled"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-400",
												children: "Master switch for Google AdMob units"
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setDynamicConfig((prev) => ({
													...prev,
													adsEnabled: !prev.adsEnabled
												})),
												className: `px-3 py-1.5 rounded-xl text-xs font-black tap-bounce transition-all ${dynamicConfig.adsEnabled ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-400"}`,
												children: dynamicConfig.adsEnabled ? "ENABLED" : "DISABLED"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-black text-white block",
												children: "Ad After Feature"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[10px] text-slate-400",
												children: "Show interstitial on return to Home"
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setDynamicConfig((prev) => ({
													...prev,
													adAfterFeature: !prev.adAfterFeature
												})),
												className: `px-3 py-1.5 rounded-xl text-xs font-black tap-bounce transition-all ${dynamicConfig.adAfterFeature ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-400"}`,
												children: dynamicConfig.adAfterFeature ? "ENABLED" : "DISABLED"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-black text-white block",
													children: "Interstitial Cooldown (Seconds)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													min: "15",
													max: "600",
													value: dynamicConfig.interstitialCooldownSeconds,
													onChange: (e) => setDynamicConfig((prev) => ({
														...prev,
														interstitialCooldownSeconds: Math.max(15, parseInt(e.target.value, 10) || 45)
													})),
													className: "w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono text-xs focus:outline-hidden focus:border-amber-500"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-slate-400",
													children: "Default: 45 seconds"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-black text-white block",
													children: "Max Interstitial Ads Per Day"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													min: "1",
													max: "100",
													value: dynamicConfig.maxFullscreenAdsPerDay,
													onChange: (e) => setDynamicConfig((prev) => ({
														...prev,
														maxFullscreenAdsPerDay: Math.max(1, parseInt(e.target.value, 10) || 30)
													})),
													className: "w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono text-xs focus:outline-hidden focus:border-amber-500"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-slate-400",
													children: "Default: 30 ads/day"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1 sm:col-span-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
													className: "text-xs font-black text-white block",
													children: "Native Ad Frequency (Every N Items in Feed)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "number",
													min: "2",
													max: "20",
													value: dynamicConfig.nativeAdEveryNItems,
													onChange: (e) => setDynamicConfig((prev) => ({
														...prev,
														nativeAdEveryNItems: Math.max(2, parseInt(e.target.value, 10) || 4)
													})),
													className: "w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-mono text-xs focus:outline-hidden focus:border-amber-500"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[10px] text-slate-400",
													children: "Insert native sponsor card every N items (Default: 4)"
												})
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "pt-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setSavingDynamicConfig(true);
											adMobManager.updateConfig(dynamicConfig);
											setTimeout(() => {
												setSavingDynamicConfig(false);
												setConfigSaveNotice("✓ Ad configuration saved dynamically! Takes effect immediately.");
												setTimeout(() => setConfigSaveNotice(null), 5e3);
											}, 300);
										},
										disabled: savingDynamicConfig,
										className: "w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-xl text-xs tap-bounce shadow-md flex items-center justify-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save Ad Configuration" })]
									})
								})
							]
						})
					]
				}),
				activeAdminTab === "owner_overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-black text-sm text-white",
								children: "1. Owner Command Overview"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: "Live Firestore & operational counters — zero fabricated metrics"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									loadOwnerOperationsData();
									fetchUserSummary();
									fetchAdminVlogs();
									fetchWithdrawals();
								},
								disabled: loadingOwnerOps,
								className: "px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${loadingOwnerOps ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Refresh KPIs" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 sm:grid-cols-3 gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-2xl bg-slate-800/90 border border-slate-700",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-slate-400 uppercase font-black",
											children: "Users Loaded"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-lg font-black text-white mt-0.5 tabular-nums",
											children: userSummary?.totalUsers ?? 0
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[10px] text-emerald-400",
											children: ["Active today: ", realDau]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-2xl bg-slate-800/90 border border-slate-700",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-slate-400 uppercase font-black",
											children: "Curriculum & Vlogs"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-lg font-black text-white mt-0.5 tabular-nums",
											children: adminVideos.length + pendingVlogs.length
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[10px] text-amber-300",
											children: [
												pendingVlogs.length,
												" pending · ",
												reportedVlogs.length,
												" reported"
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-2xl bg-slate-800/90 border border-slate-700",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-slate-400 uppercase font-black",
											children: "Active Sponsor Ads"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-lg font-black text-indigo-300 mt-0.5 tabular-nums",
											children: ownerSponsorCampaigns.filter((c) => c.status === "active" && c.ownerEnabled).length
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[10px] text-slate-400",
											children: [ownerSponsorCampaigns.filter((c) => c.status === "pending_approval").length, " pending approval"]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-2xl bg-slate-800/90 border border-emerald-700/60",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-emerald-300 uppercase font-black",
											children: "Verified Sponsor Cash"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-lg font-black text-emerald-400 mt-0.5 tabular-nums",
											children: ["$", ownerSponsorCashUsd.toFixed(2)]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-slate-400",
											children: "Manual verified cash only"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-2xl bg-slate-800/90 border border-amber-700/60",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-amber-300 uppercase font-black",
											children: "Pending Withdrawals"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-lg font-black text-amber-400 mt-0.5 tabular-nums",
											children: ["$", financialOverview.pendingWithdrawalsUsd.toFixed(2)]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[10px] text-slate-400",
											children: [requests.filter((r) => r.status === "Pending" || r.status === "Submitted").length, " requests"]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-2xl bg-slate-800/90 border border-rose-700/60",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-rose-300 uppercase font-black",
											children: "Open Tickets & Safety"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-lg font-black text-rose-400 mt-0.5 tabular-nums",
											children: ownerSupportTickets.filter((t) => t.status === "open").length + ownerUserReports.filter((r) => r.status === "pending_review").length + ownerAppeals.filter((a) => a.status === "pending").length + ownerAdReports.filter((r) => r.status === "pending_review").length + ownerDeletionRequests.filter((d) => d.status === "pending").length
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[10px] text-slate-400",
											children: [
												"Tickets + safety + ",
												ownerDeletionRequests.filter((d) => d.status === "pending").length,
												" delete reqs"
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-3 rounded-2xl bg-slate-800/90 border border-teal-700/60 sm:col-span-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-teal-300 uppercase font-black",
											children: "Verified Partner Task Marketplace"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-slate-300 mt-0.5",
											children: [
												ownerTaskStats?.verifiedCompletions ?? 0,
												" verified completions · Collected Cash:",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
													className: "text-emerald-300",
													children: ["$", (ownerTaskStats?.collectedTaskCashUsd ?? 0).toFixed(2)]
												}),
												" ",
												"· Unpaid Invoices:",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
													className: "text-amber-300",
													children: ["$", (ownerTaskStats?.unpaidTaskInvoicesUsd ?? 0).toFixed(2)]
												}),
												" ",
												"· Fraud Alerts:",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-rose-300",
													children: ownerTaskStats?.fraudAlertsCount ?? 0
												})
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setOwnerTopSection("sponsors");
												setActiveAdminTab("task_marketplace");
											},
											className: "px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-[11px] font-black",
											children: "Manage Tasks →"
										})]
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setOwnerTopSection("sponsors");
										setActiveAdminTab("ad_sponsor_command");
									},
									className: "p-3 rounded-2xl bg-indigo-950/60 border border-indigo-700/60 text-left hover:bg-indigo-900/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-xs text-indigo-200",
										children: "3. Sponsor Management →"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-400 mt-0.5",
										children: "Add/Edit Advertisers, Create Direct CPM/CPC/Fixed Campaigns, Upload Media"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setOwnerTopSection("moderation");
										setActiveAdminTab("safety_moderation");
									},
									className: "p-3 rounded-2xl bg-rose-950/50 border border-rose-700/60 text-left hover:bg-rose-900/40",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-xs text-rose-200",
										children: "4. Content & Safety Moderation →"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-400 mt-0.5",
										children: "Review reported Reels, user safety reports, ad reports, and creator appeals"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setOwnerTopSection("app_management");
										setActiveAdminTab("support_tickets");
									},
									className: "p-3 rounded-2xl bg-amber-950/50 border border-amber-700/60 text-left hover:bg-amber-900/40",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-xs text-amber-200",
										children: "5. App Management & Support Tickets →"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-400 mt-0.5",
										children: "Resolve user bug/support tickets, manage app switches, points, videos & updates"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setOwnerTopSection("financial");
										setActiveAdminTab("withdrawals");
									},
									className: "p-3 rounded-2xl bg-emerald-950/50 border border-emerald-700/60 text-left hover:bg-emerald-900/40",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-black text-xs text-emerald-200",
										children: "6. Financial Overview & 7-Ledger →"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[11px] text-slate-400 mt-0.5",
										children: "Process payouts, track operating costs, verify sponsor cash & Net Position"
									})]
								})
							]
						})
					]
				}),
				activeAdminTab === "support_tickets" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "font-black text-sm text-white",
							children: "User Support & Technical Issue Tickets"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-slate-400",
							children: "Submitted from Settings H • Reply or resolve tickets without editing Firestore manually"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void loadOwnerOperationsData(),
							className: "px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-bold",
							children: "Refresh"
						})]
					}), ownerSupportTickets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-6 rounded-2xl border border-dashed border-slate-700 text-center text-xs text-slate-400",
						children: "No user support tickets submitted yet."
					}) : ownerSupportTickets.map((tkt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3.5 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-black text-white",
									children: tkt.subject
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ml-2 px-2 py-0.5 rounded-full bg-slate-700 text-[10px] uppercase font-bold",
									children: [
										tkt.category,
										" · ",
										tkt.status
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] text-slate-400",
									children: [
										tkt.userEmail || tkt.uid,
										" · ",
										tkt.appVersion || ""
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-300 leading-relaxed",
								children: tkt.description
							}),
							tkt.ownerReply && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-2 rounded-xl bg-indigo-950/60 border border-indigo-700/50 text-[11px] text-indigo-200",
								children: ["Owner Reply: ", tkt.ownerReply]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-1.5 pt-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: ticketReplyDrafts[tkt.id] ?? tkt.ownerReply ?? "",
										onChange: (e) => setTicketReplyDrafts((prev) => ({
											...prev,
											[tkt.id]: e.target.value
										})),
										placeholder: "Write owner response / resolution note...",
										className: "flex-1 min-w-[180px] px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void updateSupportTicketForOwner(currentUserEmail || "joyearnlearner@gmail.com", tkt.id, "in_review", ticketReplyDrafts[tkt.id]).then(() => loadOwnerOperationsData()),
										className: "px-2.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-black text-[11px]",
										children: "In Progress"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void updateSupportTicketForOwner(currentUserEmail || "joyearnlearner@gmail.com", tkt.id, "resolved", ticketReplyDrafts[tkt.id]).then(() => loadOwnerOperationsData()),
										className: "px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-black text-[11px]",
										children: "Resolve"
									})
								]
							})
						]
					}, tkt.id))]
				}),
				activeAdminTab === "safety_moderation" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-black text-sm text-white",
								children: "Safety Reports, Content Appeals & Reported Ads"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void loadOwnerOperationsData(),
								className: "px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-bold",
								children: "Refresh"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] font-black uppercase tracking-wider text-rose-300",
								children: [
									"User / Video / Comment Safety Reports (",
									ownerUserReports.length,
									")"
								]
							}), ownerUserReports.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-slate-400",
								children: "No safety reports logged."
							}) : ownerUserReports.map((rep) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-2xl bg-slate-800/90 border border-slate-700 flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-white",
									children: [
										"[",
										rep.targetType.toUpperCase(),
										"] ",
										rep.targetName || rep.targetId,
										" ·",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-amber-300",
											children: rep.reason
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-slate-400",
									children: [
										"Status: ",
										rep.status,
										" · Reporter: ",
										rep.reporterUid,
										" ",
										rep.details ? `· ${rep.details}` : ""
									]
								})] }), rep.status === "pending_review" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void resolveOwnerUserSafetyReport(currentUserEmail || "joyearnlearner@gmail.com", rep.id, "resolved_action_taken").then(() => loadOwnerOperationsData()),
										className: "px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-[11px]",
										children: "Mark Action Taken"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void resolveOwnerUserSafetyReport(currentUserEmail || "joyearnlearner@gmail.com", rep.id, "dismissed").then(() => loadOwnerOperationsData()),
										className: "px-2.5 py-1 rounded-lg bg-slate-700 text-slate-200 font-bold text-[11px]",
										children: "Dismiss"
									})]
								})]
							}, rep.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 pt-2 border-t border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] font-black uppercase tracking-wider text-amber-300",
								children: [
									"Reported Advertisements (",
									ownerAdReports.length,
									")"
								]
							}), ownerAdReports.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-slate-400",
								children: "No advertisement reports."
							}) : ownerAdReports.map((rep) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-2xl bg-slate-800/90 border border-slate-700 flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-white",
									children: [
										rep.advertiserName,
										" · ",
										rep.reason,
										" (",
										rep.status,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-slate-400",
									children: rep.details || "No details"
								})] }), rep.status === "pending_review" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void resolveModerationReportForOwner(currentUserEmail || "joyearnlearner@gmail.com", rep.id, "campaign_paused", rep.campaignId).then(() => loadOwnerOperationsData()),
										className: "px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-[11px]",
										children: "Pause Ad"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void resolveModerationReportForOwner(currentUserEmail || "joyearnlearner@gmail.com", rep.id, "resolved_kept").then(() => loadOwnerOperationsData()),
										className: "px-2.5 py-1 rounded-lg bg-slate-700 text-slate-200 font-bold text-[11px]",
										children: "Keep Active"
									})]
								})]
							}, rep.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 pt-2 border-t border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] font-black uppercase tracking-wider text-indigo-300",
								children: [
									"Creator Content Appeals (",
									ownerAppeals.length,
									")"
								]
							}), ownerAppeals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-slate-400",
								children: "No creator appeals pending."
							}) : ownerAppeals.map((apl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-2xl bg-slate-800/90 border border-slate-700 flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-white",
									children: [
										"Vlog ",
										apl.vlogId,
										" · ",
										apl.status
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] text-slate-400",
									children: apl.reason
								})] }), apl.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void resolveContentAppealForOwner(apl.id, "approved", apl.vlogId).then(() => loadOwnerOperationsData()),
										className: "px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px]",
										children: "Approve Appeal"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void resolveContentAppealForOwner(apl.id, "denied", apl.vlogId).then(() => loadOwnerOperationsData()),
										className: "px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-[11px]",
										children: "Reject"
									})]
								})]
							}, apl.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 pt-2 border-t border-slate-800",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-2.5 rounded-xl bg-amber-950/60 border border-amber-700/60 text-amber-200 text-[11px]",
									children: "Automated keyword filtering assists moderation and is not 100% accurate. Human review is required for final moderation decisions."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] font-black uppercase tracking-wider text-orange-300",
									children: [
										"Repeat-Offender Flagged Creators (",
										ownerFlaggedCreators.length,
										")"
									]
								}),
								ownerFlaggedCreators.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-slate-400",
									children: "No repeat-offender flags recorded."
								}) : ownerFlaggedCreators.map((creator) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 rounded-xl bg-slate-800/90 border border-slate-700 flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-bold text-white",
										children: creator.uid
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "ml-2 px-2 py-0.5 rounded-md bg-rose-950 text-rose-300 font-bold text-[10px]",
										children: [creator.flagCount, " flags"]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void blockCreatorGlobally(creator.uid).then(() => loadOwnerOperationsData()),
										className: "px-2.5 py-1 rounded-lg bg-rose-700 text-white font-bold text-[11px]",
										children: "Block Creator"
									})]
								}, creator.uid))
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 pt-2 border-t border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] font-black uppercase tracking-wider text-sky-300",
								children: [
									"Public Account Deletion Requests (",
									ownerDeletionRequests.length,
									")"
								]
							}), ownerDeletionRequests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-slate-400",
								children: "No web deletion requests queued."
							}) : ownerDeletionRequests.map((reqItem) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-2xl bg-slate-800/90 border border-slate-700 flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-white",
									children: [
										reqItem.email,
										" · ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sky-300",
											children: reqItem.status
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-slate-400",
									children: [
										"Reason: ",
										reqItem.reason || "Not provided",
										" · Submitted:",
										" ",
										new Date(reqItem.createdAt).toLocaleString()
									]
								})] }), (reqItem.status === "pending" || reqItem.status === "in_progress") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void updateOwnerDeletionRequest(reqItem.id, "completed", "Verified and erased per JoyEarn /delete-account policy.").then(() => loadOwnerOperationsData()),
										className: "px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px]",
										children: "Mark Completed"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void updateOwnerDeletionRequest(reqItem.id, "rejected", "Unable to match email ownership; ask user to use Settings -> Delete Account.").then(() => loadOwnerOperationsData()),
										className: "px-2.5 py-1 rounded-lg bg-slate-700 text-slate-200 font-bold text-[11px]",
										children: "Reject"
									})]
								})]
							}, reqItem.id))]
						})
					]
				}),
				activeAdminTab === "ad_sponsor_command" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto p-3.5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnerSponsorDashboardPanel, {
						ownerEmail: currentUserEmail || "joyearnlearner@gmail.com",
						emailVerified: isAdmin
					})
				}),
				activeAdminTab === "task_marketplace" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto p-4 space-y-4 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-black text-sm text-white",
								children: "Partner & Sponsored Task Marketplace Control"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: "Only verified task completions award JoyPoints. Never fabricate cash as collected before manual verification."
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void loadOwnerOperationsData(),
								className: "px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${loadingOwnerOps ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Refresh" })]
							})]
						}),
						ownerTaskNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-600/60 text-emerald-200 font-bold flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ownerTaskNotice }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setOwnerTaskNotice(null),
								className: "ml-2",
								children: "✕"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-slate-800/90 border border-slate-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-400 uppercase font-black",
										children: "Verified Completions"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-black text-emerald-300 tabular-nums",
										children: ownerTaskStats?.verifiedCompletions ?? 0
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-slate-800/90 border border-emerald-700/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-emerald-300 uppercase font-black",
										children: "Collected Cash"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-lg font-black text-emerald-400 tabular-nums",
										children: ["$", (ownerTaskStats?.collectedTaskCashUsd ?? 0).toFixed(2)]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-slate-800/90 border border-amber-700/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-amber-300 uppercase font-black",
										children: "Unpaid Invoices"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-lg font-black text-amber-400 tabular-nums",
										children: ["$", (ownerTaskStats?.unpaidTaskInvoicesUsd ?? 0).toFixed(2)]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3 rounded-xl bg-slate-800/90 border border-rose-700/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-rose-300 uppercase font-black",
										children: "Anti-Fraud Alerts"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-lg font-black text-rose-400 tabular-nums",
										children: ownerTaskStats?.fraudAlertsCount ?? ownerTaskFraudAlerts.length
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: async (e) => {
								e.preventDefault();
								setSavingTaskCampaign(true);
								setOwnerTaskNotice(null);
								const countries = newTaskForm.countryEligibility.split(",").map((c) => c.trim().toUpperCase()).filter(Boolean);
								const res = await createOwnerTaskCampaign({
									advertiserName: newTaskForm.advertiserName,
									title: newTaskForm.title,
									description: newTaskForm.description,
									instructions: newTaskForm.instructions || newTaskForm.description,
									taskType: newTaskForm.taskType,
									destinationUrl: newTaskForm.destinationUrl,
									verificationMethod: newTaskForm.verificationMethod,
									rewardJoyPoints: Number(newTaskForm.rewardJoyPoints) || 100,
									budgetUsd: Number(newTaskForm.budgetUsd) || 10,
									maxCompletions: Number(newTaskForm.maxCompletions) || 50,
									countryEligibility: countries.length > 0 ? countries : ["ALL"],
									startDate: newTaskForm.startDate,
									endDate: newTaskForm.endDate,
									paymentStatus: newTaskForm.paymentStatus,
									invoicePaidUsd: Number(newTaskForm.invoicePaidUsd) || 0
								});
								setSavingTaskCampaign(false);
								if (res.ok) {
									setOwnerTaskNotice(`Created task campaign "${res.campaign?.title}".`);
									setNewTaskForm((prev) => ({
										...prev,
										advertiserName: "",
										title: "",
										description: "",
										instructions: ""
									}));
									await loadOwnerOperationsData();
								} else setOwnerTaskNotice(res.error || "Could not create task campaign.");
							},
							className: "p-3.5 rounded-2xl bg-slate-800/90 border border-slate-700 space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-black text-white text-xs",
									children: "Create Partner / Sponsored Task Campaign"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											required: true,
											placeholder: "Sponsor / Partner Name",
											value: newTaskForm.advertiserName,
											onChange: (e) => setNewTaskForm((p) => ({
												...p,
												advertiserName: e.target.value
											})),
											className: "px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											required: true,
											placeholder: "Task Title",
											value: newTaskForm.title,
											onChange: (e) => setNewTaskForm((p) => ({
												...p,
												title: e.target.value
											})),
											className: "px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "url",
											placeholder: "https://partner-destination...",
											value: newTaskForm.destinationUrl,
											onChange: (e) => setNewTaskForm((p) => ({
												...p,
												destinationUrl: e.target.value
											})),
											className: "px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white sm:col-span-2"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											rows: 2,
											required: true,
											placeholder: "Clear step-by-step completion instructions (no ad click encouragement)...",
											value: newTaskForm.description,
											onChange: (e) => setNewTaskForm((p) => ({
												...p,
												description: e.target.value
											})),
											className: "px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white sm:col-span-2"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: newTaskForm.taskType,
											onChange: (e) => setNewTaskForm((p) => ({
												...p,
												taskType: e.target.value
											})),
											className: "px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "sponsored_action",
													children: "Sponsored Partner Action"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "educational",
													children: "Educational Partner Quiz"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "survey",
													children: "Partner Survey / Feedback"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "affiliate_action",
													children: "Affiliate / Partner Signup"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: newTaskForm.verificationMethod,
											onChange: (e) => setNewTaskForm((p) => ({
												...p,
												verificationMethod: e.target.value
											})),
											className: "px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "owner_manual",
													children: "Manual Owner Verification"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "hmac_callback",
													children: "Signed Partner Webhook Callback (HMAC)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "survey_callback",
													children: "Survey Provider Callback"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "education_quiz",
													children: "Educational Quiz Verification"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: 1,
											placeholder: "Reward JoyPoints",
											value: newTaskForm.rewardJoyPoints,
											onChange: (e) => setNewTaskForm((p) => ({
												...p,
												rewardJoyPoints: Number(e.target.value)
											})),
											className: "px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: 1,
											step: "0.5",
											placeholder: "Campaign Budget USD",
											value: newTaskForm.budgetUsd,
											onChange: (e) => setNewTaskForm((p) => ({
												...p,
												budgetUsd: Number(e.target.value)
											})),
											className: "px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: 1,
											placeholder: "Max Completions",
											value: newTaskForm.maxCompletions,
											onChange: (e) => setNewTaskForm((p) => ({
												...p,
												maxCompletions: Number(e.target.value)
											})),
											className: "px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											placeholder: "Countries (e.g. ALL or US,PK,GB)",
											value: newTaskForm.countryEligibility,
											onChange: (e) => setNewTaskForm((p) => ({
												...p,
												countryEligibility: e.target.value
											})),
											className: "px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: savingTaskCampaign,
									className: "px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs",
									children: savingTaskCampaign ? "Publishing..." : "Create Task Campaign"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] font-black uppercase tracking-wider text-amber-300",
								children: [
									"Pending Task Verifications (",
									ownerTaskSubmissions.filter((s) => s.state === "PENDING_VERIFICATION").length,
									")"
								]
							}), ownerTaskSubmissions.filter((s) => s.state === "PENDING_VERIFICATION").length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-slate-400",
								children: "No task submissions awaiting manual verification."
							}) : ownerTaskSubmissions.filter((s) => s.state === "PENDING_VERIFICATION").map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-2xl bg-slate-800/90 border border-slate-700 flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-white",
									children: [
										sub.userEmail || sub.uid,
										" · Task ",
										sub.taskId
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-slate-300",
									children: ["Proof: ", sub.proofNote || "N/A"]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void reviewOwnerTaskSubmission(sub.id, "approve").then((res) => {
											setOwnerTaskNotice(res.ok ? "Submission approved and credited." : res.error || null);
											loadOwnerOperationsData();
										}),
										className: "px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px]",
										children: "Approve & Credit"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void reviewOwnerTaskSubmission(sub.id, "reject", "Proof could not be verified").then((res) => {
											setOwnerTaskNotice(res.ok ? "Submission rejected." : res.error || null);
											loadOwnerOperationsData();
										}),
										className: "px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-[11px]",
										children: "Reject"
									})]
								})]
							}, sub.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 pt-2 border-t border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[11px] font-black uppercase tracking-wider text-indigo-300",
								children: [
									"Task Campaigns (",
									ownerTaskCampaigns.length,
									")"
								]
							}), ownerTaskCampaigns.map((cmp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-2xl bg-slate-800/90 border border-slate-700 flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "font-bold text-white",
									children: [
										cmp.title,
										" (",
										cmp.advertiserName,
										") ·",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sky-300 uppercase",
											children: cmp.status
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-slate-400",
									children: [
										cmp.rewardJoyPoints,
										" JoyPts · ",
										cmp.completedCount,
										"/",
										cmp.maxCompletions,
										" completed · Budget $",
										cmp.spentUsd.toFixed(2),
										"/$",
										cmp.budgetUsd.toFixed(2),
										" · Payment: ",
										cmp.paymentStatus
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => void updateOwnerTaskCampaign(cmp.id, { status: cmp.status === "active" ? "paused" : "active" }).then(() => loadOwnerOperationsData()),
											className: "px-2.5 py-1 rounded-lg bg-slate-700 text-white font-bold text-[11px]",
											children: cmp.status === "active" ? "Pause" : "Activate"
										}),
										cmp.status !== "suspended" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => void updateOwnerTaskCampaign(cmp.id, { status: "suspended" }).then(() => loadOwnerOperationsData()),
											className: "px-2.5 py-1 rounded-lg bg-rose-700 text-white font-bold text-[11px]",
											children: "Suspend"
										}),
										cmp.paymentStatus !== "manually_verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => void updateOwnerTaskCampaign(cmp.id, {
												paymentStatus: "manually_verified",
												invoicePaidUsd: cmp.budgetUsd
											}).then(() => loadOwnerOperationsData()),
											className: "px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px]",
											children: [
												"Verify Payment ($",
												cmp.budgetUsd,
												")"
											]
										})
									]
								})]
							}, cmp.id))]
						}),
						(ownerTaskFraudAlerts.length > 0 || ownerTaskAuditLogs.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-2xl bg-slate-900 border border-rose-900/50 space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] font-black text-rose-300 uppercase",
									children: [
										"Recent Fraud Alerts (",
										ownerTaskFraudAlerts.length,
										")"
									]
								}), ownerTaskFraudAlerts.slice(0, 5).map((al) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-slate-300 border-b border-slate-800 pb-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
											"[",
											al.severity,
											"]"
										] }),
										" ",
										al.reason
									]
								}, al.id))]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] font-black text-slate-300 uppercase",
									children: [
										"Recent Audit Logs (",
										ownerTaskAuditLogs.length,
										")"
									]
								}), ownerTaskAuditLogs.slice(0, 5).map((lg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] text-slate-400 border-b border-slate-800 pb-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-200 font-semibold",
											children: lg.action
										}),
										" · ",
										lg.actor
									]
								}, lg.id))]
							})]
						})
					]
				}),
				activeAdminTab === "app_updates" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto p-3.5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminAppUpdatePanel, { adminEmail: currentUserEmail || "joyearnlearner@gmail.com" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-slate-800 text-center border-t border-slate-700 text-[10px] text-slate-400 flex items-center justify-between shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						"Google Firestore Collections: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "withdrawals" }),
						", ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "sponsor_ads" }),
						", ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "videos" }),
						", ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: "config" })
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-bold text-amber-400",
						children: "Security Rules Enforced 🔒"
					})]
				})
			]
		}), previewAd && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-80 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-slate-900 border-2 border-sky-500 rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-white",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3.5 bg-slate-800 border-b border-slate-700 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-4 h-4 text-sky-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "font-black text-xs sm:text-sm text-white",
								children: ["Placement Preview: ", previewAd.sponsorName]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPreviewAd(null),
							className: "w-7 h-7 rounded-full bg-slate-700 hover:bg-slate-600 flex items-center justify-center text-slate-300",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex bg-slate-850 border-b border-slate-700 text-[11px] font-bold",
						children: [
							{
								id: "home",
								label: "Home Feed"
							},
							{
								id: "video_list",
								label: "Video List"
							},
							{
								id: "quiz",
								label: "Quiz Interstitial"
							}
						].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								setPreviewPlacement(tab.id);
							},
							className: `flex-1 py-2 text-center border-b-2 transition-all ${previewPlacement === tab.id ? "border-sky-400 text-sky-400 font-black bg-slate-800/80" : "border-transparent text-slate-400 hover:text-white"}`,
							children: tab.label
						}, tab.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 overflow-y-auto space-y-4 bg-slate-950",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-2xl bg-slate-900 border border-slate-800 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] text-slate-400 font-black uppercase tracking-wider block",
								children: ["Live Placement: ", previewPlacement === "quiz" ? "Compact Question Interstitial" : previewPlacement === "video_list" ? "Video List Feed" : "Home Main Feed"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SponsorAdCard, {
								ad: previewAd,
								variant: previewPlacement === "quiz" ? "compact" : "card"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Package:" }),
									" ",
									previewAd.package || "Custom",
									" ($",
									previewAd.amountPaid || 0,
									" USD)"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Destination:" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "text-sky-300",
										children: previewAd.destinationLink
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Tracking:" }), " Taps award 0 points. Impressions and clicks are recorded in Firestore."] })
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-3 bg-slate-850 border-t border-slate-800 text-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPreviewAd(null),
							className: "w-full py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-xl tap-bounce shadow-xs",
							children: "Close Preview"
						})
					})
				]
			})
		})]
	});
};
export { ADMIN_EMAIL, AdminWithdrawalModal };
