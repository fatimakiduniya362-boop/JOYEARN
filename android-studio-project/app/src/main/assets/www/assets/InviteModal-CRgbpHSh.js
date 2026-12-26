import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { K as ShieldAlert, Pn as CircleCheckBig, Sn as Copy, St as MessageCircle, Zt as Gift, g as UserPlus, q as Share2, r as X, tt as RefreshCw, yt as MessageSquare } from "./vendor-ui-JvhZ-o4O.js";
import { c as buildReferralShareMessage, d as buildWhatsAppShareUrl, f as ensureUserReferralCodeRegistered, h as reconcileAndCreditPendingReferrals, l as buildReferralUrl, m as loadUserReferrals, p as getReferralCodeForUser, u as buildSmsShareUrl } from "./index-C-t0lOK-.js";
// src/components/InviteModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var InviteModal = ({ currentUser, onReferralPointsCredited, onClose, seniorMode }) => {
	const [copiedLink, setCopiedLink] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [verifiedReferrals, setVerifiedReferrals] = (0, import_react.useState)([]);
	const [statusNotice, setStatusNotice] = (0, import_react.useState)(null);
	const isSignedIn = Boolean(currentUser?.uid && currentUser.uid !== "guest" && currentUser.uid !== "local");
	const referralCode = getReferralCodeForUser(currentUser?.uid);
	const referralUrl = buildReferralUrl(referralCode);
	const refreshReferrals = async () => {
		if (!isSignedIn || !currentUser) return;
		setLoading(true);
		try {
			await ensureUserReferralCodeRegistered(currentUser);
			const creditResult = await reconcileAndCreditPendingReferrals(currentUser);
			if (creditResult.newlyCreditedPoints > 0 && onReferralPointsCredited) {
				onReferralPointsCredited(creditResult.newlyCreditedPoints, creditResult.creditedRecords);
				setStatusNotice(`+${creditResult.newlyCreditedPoints} permanent JoyPoints credited for ${creditResult.newlyCreditedCount} verified referral${creditResult.newlyCreditedCount > 1 ? "s" : ""}!`);
			}
			const list = await loadUserReferrals(currentUser.uid);
			setVerifiedReferrals(list);
		} finally {
			setLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		refreshReferrals();
	}, [currentUser?.uid]);
	const totalSuccessfulInvites = verifiedReferrals.length;
	const totalReferralPointsEarned = verifiedReferrals.reduce((sum, r) => sum + (r.creditedToReferrer ? r.rewardPoints : 50), 0);
	const handleCopyLink = async () => {
		try {
			await navigator.clipboard.writeText(referralUrl);
			setCopiedLink(true);
			setTimeout(() => setCopiedLink(false), 2200);
		} catch {
			setStatusNotice("Copy your referral link manually from the box above.");
		}
	};
	const handleNativeShare = async () => {
		const text = buildReferralShareMessage(referralUrl, referralCode, seniorMode);
		if (typeof navigator !== "undefined" && navigator.share) try {
			await navigator.share({
				title: "Join JoyEarn & Earn Permanent JoyPoints",
				text,
				url: referralUrl
			});
			return;
		} catch {}
		await handleCopyLink();
	};
	const whatsappHref = buildWhatsAppShareUrl(referralUrl, referralCode, seniorMode);
	const smsHref = buildSmsShareUrl(referralUrl, referralCode, seniorMode);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-[28px] w-full max-w-md max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-pink-200",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-gradient-to-r from-[#d9006c] via-[#ec0078] to-[#f43f8e] p-4 text-white flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "w-5 h-5 text-white" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: `font-extrabold leading-tight ${seniorMode ? "text-xl" : "text-lg"}`,
						children: seniorMode ? "دوست کو مدعو کریں" : "Invite Friend"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-semibold text-pink-100",
						children: seniorMode ? `ہر تصدیق شدہ دوست پر +50 مستقل پوائنٹس` : `+50 permanent JoyPoints per verified friend`
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close Invite Friend modal",
					className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white tap-bounce",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto p-4 space-y-4",
				children: [
					statusNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-4 h-4 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: statusNotice })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#fdf2f8] border border-pink-100 rounded-2xl p-3 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-bold text-slate-600 block",
								children: seniorMode ? "کامیاب دعوتیں" : "Successful Invites"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-2xl font-black text-[#ec0078] tabular-nums mt-0.5 block",
								children: totalSuccessfulInvites
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#fdf2f8] border border-pink-100 rounded-2xl p-3 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-bold text-slate-600 block",
								children: seniorMode ? "ریفرل پوائنٹس" : "Referral Points Earned"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-2xl font-black text-[#ec0078] tabular-nums mt-0.5 block",
								children: [
									"+",
									totalReferralPointsEarned,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-extrabold",
										children: "Pts"
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-gradient-to-br from-[#fff5fa] via-white to-[#fdf2f8] p-4 rounded-3xl border border-pink-200 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-10 h-10 rounded-2xl bg-gradient-to-br from-[#ff1b8d] to-[#d9006c] text-white flex items-center justify-center shadow-xs shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gift, { className: "w-5 h-5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-extrabold text-slate-900 text-sm",
								children: seniorMode ? `ہر نئے دوست پر +50 پوائنٹس کمائیں` : `Earn +50 Points Per Verified Friend`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-600 leading-snug",
								children: seniorMode ? "جب نیا دوست آپ کے لنک سے رجسٹر ہو کر اکاؤنٹ کی تصدیق کرے گا تو 50 پوائنٹس خودکار شامل ہو جائیں گے۔" : "Points are credited automatically to your permanent balance once your friend registers through your link and verifies their account."
							})] })]
						}), !isSignedIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-900 font-semibold",
							children: [
								"Sign in with your verified account to activate your personal referral link and earn +",
								50,
								" permanent JoyPoints per invite."
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-[11px] font-bold text-slate-600 px-0.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Your Unique Referral Link" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-[#ec0078]",
										children: referralCode
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 bg-white p-2 rounded-2xl border border-pink-200 shadow-2xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										readOnly: true,
										value: referralUrl,
										"aria-label": "Your unique referral link",
										className: "flex-1 min-w-0 bg-transparent text-xs font-mono text-slate-700 px-1.5 focus:outline-none truncate"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: handleCopyLink,
										className: "px-3 py-1.5 bg-pink-100 hover:bg-pink-200 text-[#be0060] rounded-xl text-xs font-extrabold flex items-center gap-1 shrink-0 tap-bounce",
										children: [copiedLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "w-3.5 h-3.5 text-emerald-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedLink ? "Copied!" : "Copy" })]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleNativeShare,
								className: "w-full py-2.5 bg-gradient-to-r from-[#ff1b8d] to-[#d9006c] hover:brightness-105 text-white font-extrabold rounded-full shadow-md shadow-pink-200/80 tap-bounce text-xs flex items-center justify-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "ریفرل لنک شیئر کریں" : "Share Referral Link" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: whatsappHref,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "py-2 px-3 rounded-2xl bg-[#e7f8ee] hover:bg-[#d5f3e1] border border-emerald-200 text-emerald-800 text-xs font-extrabold flex items-center justify-center gap-1.5 tap-bounce",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-4 h-4 text-emerald-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "WhatsApp" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: smsHref,
									className: "py-2 px-3 rounded-2xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-extrabold flex items-center justify-center gap-1.5 tap-bounce",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "w-4 h-4 text-sky-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "SMS" })]
								})]
							})
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-rose-50/80 border border-rose-200 rounded-2xl p-3 text-xs text-rose-900 space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "font-extrabold flex items-center gap-1.5 text-rose-950",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-4 h-4 text-rose-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Fair Play & Permanent Points Protection" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] leading-relaxed text-rose-800",
							children: [
								"Duplicate accounts, self-referrals, fake signups, and repeated rewards are automatically blocked. Verified referral rewards (+",
								50,
								" Pts) are permanent, recorded in your transaction history, never reset daily, and are completely separate from ads."
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between px-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
								className: "font-extrabold text-xs text-slate-800",
								children: [
									"Verified Invited Friends (",
									totalSuccessfulInvites,
									")"
								]
							}), isSignedIn && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: refreshReferrals,
								disabled: loading,
								className: "text-[11px] font-bold text-[#ec0078] hover:text-[#be0060] flex items-center gap-1 tap-bounce",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3 h-3 ${loading ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: loading ? "Checking..." : "Refresh" })]
							})]
						}), verifiedReferrals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center text-xs text-slate-500",
							children: [
								"No verified invites yet. Share your link via WhatsApp, SMS, or any app to earn +",
								50,
								" permanent JoyPoints per verified friend."
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: verifiedReferrals.map((ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white border border-pink-100 p-3 rounded-2xl shadow-2xs flex items-center justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-bold text-slate-900 truncate",
										children: ref.referredName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] text-slate-400",
										children: ["Verified • ", new Date(ref.createdAt).toLocaleDateString()]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 shrink-0",
									children: [
										"+",
										ref.rewardPoints,
										" Pts Credited"
									]
								})]
							}, ref.id))
						})]
					})
				]
			})]
		})
	});
};
export { InviteModal };
