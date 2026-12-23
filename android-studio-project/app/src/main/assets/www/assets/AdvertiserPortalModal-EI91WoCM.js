import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { En as Clock, G as ShieldCheck, I as Sparkles, In as CircleAlert, It as Layers, Nn as CircleCheck, Vt as Image, Y as Send, Zn as Building2, cn as ExternalLink, jn as CirclePlus, nn as Film, on as Eye, r as X, v as Upload, wt as Megaphone } from "./vendor-ui-JvhZ-o4O.js";
import { a as SPONSOR_AD_CATEGORIES, c as containsProhibitedAdContent, o as calculateCampaignContractedAmountUsd, y as validateSponsorDestinationUrl } from "./adPlatformValidation-DvapXSNp.js";
import { Bt as uploadSponsorCreativeMedia, Dt as fetchMyAdvertiserAccount, Nt as registerOrUpdateAdvertiser, Ot as fetchMyCampaigns, Pt as requestCampaignEditOrCancel, zt as submitDirectCampaign } from "./index-jklvJBEf.js";
// src/components/AdvertiserPortalModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var SPONSOR_PACKAGES = [
	{
		name: "Starter Reach",
		budgetUsd: 25,
		targetImpressions: 5e3,
		desc: "5,000 impressions across Feed & Stories"
	},
	{
		name: "Growth Reels",
		budgetUsd: 75,
		targetImpressions: 18e3,
		desc: "18,000 vertical Reels + Native impressions"
	},
	{
		name: "Pro Brand Spotlight",
		budgetUsd: 150,
		targetImpressions: 4e4,
		desc: "40,000 full multi-placement impressions"
	},
	{
		name: "Enterprise Campaign",
		budgetUsd: 300,
		targetImpressions: 9e4,
		desc: "90,000 impressions + priority Reels & Stories"
	}
];
var PLACEMENT_OPTIONS = [
	{
		id: "reels_sponsored",
		label: "Sponsored Reels (9:16)",
		hint: "Full-screen vertical feed between Reels"
	},
	{
		id: "feed_native",
		label: "Home & Watch Native",
		hint: "Clean native card inside Watch & Home feeds"
	},
	{
		id: "stories_sponsored",
		label: "Featured Brand Stories",
		hint: "Circular story bar + fullscreen story card"
	},
	{
		id: "banner",
		label: "Display Banner Slot",
		hint: "Non-intrusive banner placements"
	}
];
var AdvertiserPortalModal = ({ isOpen, onClose, userUid, userEmail, userName }) => {
	const [activeTab, setActiveTab] = (0, import_react.useState)("create");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [uploadingMedia, setUploadingMedia] = (0, import_react.useState)(false);
	const [uploadingLogo, setUploadingLogo] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [successMsg, setSuccessMsg] = (0, import_react.useState)(null);
	const [account, setAccount] = (0, import_react.useState)(null);
	const [companyName, setCompanyName] = (0, import_react.useState)("");
	const [contactName, setContactName] = (0, import_react.useState)(userName || "");
	const [email, setEmail] = (0, import_react.useState)(userEmail || "");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [websiteUrl, setWebsiteUrl] = (0, import_react.useState)("https://");
	const [logoUrl, setLogoUrl] = (0, import_react.useState)("/icon.svg");
	const [country, setCountry] = (0, import_react.useState)("PK");
	const [preferredLanguage, setPreferredLanguage] = (0, import_react.useState)("both");
	const [category, setCategory] = (0, import_react.useState)("Education & Apps");
	const [description, setDescription] = (0, import_react.useState)("");
	const [headline, setHeadline] = (0, import_react.useState)("");
	const [caption, setCaption] = (0, import_react.useState)("");
	const [ctaLabel, setCtaLabel] = (0, import_react.useState)("Learn More");
	const [destinationUrl, setDestinationUrl] = (0, import_react.useState)("https://");
	const [creativeType, setCreativeType] = (0, import_react.useState)("image");
	const [creativeUrl, setCreativeUrl] = (0, import_react.useState)("");
	const [placements, setPlacements] = (0, import_react.useState)(["reels_sponsored", "feed_native"]);
	const [targetCountriesText, setTargetCountriesText] = (0, import_react.useState)("ALL");
	const [targetLanguage, setTargetLanguage] = (0, import_react.useState)("both");
	const targetAudience = "Families, Students & Learners";
	const [adCategory, setAdCategory] = (0, import_react.useState)(SPONSOR_AD_CATEGORIES[0]);
	const [pricingModel, setPricingModel] = (0, import_react.useState)("fixed");
	const [selectedPackageIdx, setSelectedPackageIdx] = (0, import_react.useState)(1);
	const [dailyCap, setDailyCap] = (0, import_react.useState)(4);
	const [startDate, setStartDate] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [endDate, setEndDate] = (0, import_react.useState)(() => {
		const d = /* @__PURE__ */ new Date();
		d.setDate(d.getDate() + 30);
		return d.toISOString().slice(0, 10);
	});
	const [myCampaigns, setMyCampaigns] = (0, import_react.useState)([]);
	const [requestingCampaignId, setRequestingCampaignId] = (0, import_react.useState)(null);
	const [editNote, setEditNote] = (0, import_react.useState)("");
	const [cancelReason, setCancelReason] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		let cancelled = false;
		const load = async () => {
			setLoading(true);
			try {
				const [acc, cmps] = await Promise.all([fetchMyAdvertiserAccount(userUid), fetchMyCampaigns(userUid)]);
				if (cancelled) return;
				if (acc) {
					setAccount(acc);
					setCompanyName(acc.companyName || "");
					setContactName(acc.contactName || userName || "");
					setEmail(acc.email || userEmail || "");
					setPhone(acc.phone || "");
					setWebsiteUrl(acc.websiteUrl || "https://");
					setLogoUrl(acc.logoUrl || "/icon.svg");
					setCountry(acc.country || "PK");
					setPreferredLanguage(acc.preferredLanguage || "both");
					setCategory(acc.category || "Education & Apps");
					setDescription(acc.description || "");
				}
				setMyCampaigns(cmps);
			} finally {
				if (!cancelled) setLoading(false);
			}
		};
		load();
		return () => {
			cancelled = true;
		};
	}, [
		isOpen,
		userUid,
		userEmail,
		userName
	]);
	if (!isOpen) return null;
	const isGuest = !userUid || userUid === "guest";
	const pkg = SPONSOR_PACKAGES[selectedPackageIdx] || SPONSOR_PACKAGES[0];
	const handleUploadLogo = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setErrorMsg(null);
		setUploadingLogo(true);
		try {
			const res = await uploadSponsorCreativeMedia(userUid, file);
			if (res.ok && res.url) setLogoUrl(res.url);
			else setErrorMsg(res.error || "Logo upload failed.");
		} finally {
			setUploadingLogo(false);
		}
	};
	const handleUploadCreative = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setErrorMsg(null);
		setUploadingMedia(true);
		try {
			const res = await uploadSponsorCreativeMedia(userUid, file);
			if (res.ok && res.url) {
				setCreativeUrl(res.url);
				if (res.mediaType) setCreativeType(res.mediaType);
			} else setErrorMsg(res.error || "Creative upload failed.");
		} finally {
			setUploadingMedia(false);
		}
	};
	const handleSaveProfile = async (e) => {
		e.preventDefault();
		setErrorMsg(null);
		setSuccessMsg(null);
		if (isGuest) {
			setErrorMsg("Please sign in with your Google / JoyEarn account before registering an advertiser profile.");
			return;
		}
		setLoading(true);
		try {
			const res = await registerOrUpdateAdvertiser({
				uid: userUid,
				companyName,
				contactName,
				email,
				phone,
				websiteUrl,
				logoUrl,
				country,
				preferredLanguage,
				category,
				description
			});
			if (!res.ok || !res.account) {
				setErrorMsg(res.error || "Could not save company profile.");
				return;
			}
			setAccount(res.account);
			setSuccessMsg("Company profile saved and queued for JoyEarn Owner verification.");
		} finally {
			setLoading(false);
		}
	};
	const togglePlacement = (p) => {
		setPlacements((prev) => prev.includes(p) ? prev.length > 1 ? prev.filter((x) => x !== p) : prev : [...prev, p]);
	};
	const handleSubmitCampaign = async (e) => {
		e.preventDefault();
		setErrorMsg(null);
		setSuccessMsg(null);
		if (isGuest) {
			setErrorMsg("Please sign in first to submit a direct sponsorship campaign.");
			return;
		}
		const effectiveCompany = (companyName || account?.companyName || "").trim();
		if (!effectiveCompany) {
			setErrorMsg("Please enter your Company / Brand Name.");
			return;
		}
		const urlCheck = validateSponsorDestinationUrl(destinationUrl);
		if (!urlCheck.valid) {
			setErrorMsg(urlCheck.error || "Invalid https:// destination URL.");
			return;
		}
		const policyCheck = containsProhibitedAdContent(`${headline} ${caption} ${effectiveCompany} ${targetAudience}`);
		if (policyCheck.blocked) {
			setErrorMsg(`Policy violation (${policyCheck.matchedKeyword}). JoyEarn prohibits gambling, adult, and scam ads.`);
			return;
		}
		setLoading(true);
		try {
			if (!account && effectiveCompany) {
				const profRes = await registerOrUpdateAdvertiser({
					uid: userUid,
					companyName: effectiveCompany,
					contactName: contactName || userName || effectiveCompany,
					email: email || userEmail || "sponsor@example.com",
					websiteUrl: urlCheck.normalizedUrl,
					logoUrl,
					country,
					preferredLanguage,
					category
				});
				if (profRes.account) setAccount(profRes.account);
			}
			const countries = targetCountriesText.split(",").map((c) => c.trim().toUpperCase()).filter(Boolean);
			const res = await submitDirectCampaign({
				advertiserUid: userUid,
				advertiserName: contactName || account?.contactName || effectiveCompany,
				companyName: effectiveCompany,
				brandLogoUrl: logoUrl || "/icon.svg",
				headline,
				caption,
				ctaLabel,
				destinationUrl: urlCheck.normalizedUrl,
				creativeType,
				creativeUrl: creativeUrl || "/icon.svg",
				posterImageUrl: logoUrl || "/icon.svg",
				placements,
				targetCountries: countries.length > 0 ? countries : ["ALL"],
				targetLanguage,
				targetAudience,
				adCategory,
				pricingModel,
				unitRateUsd: pricingModel === "fixed" ? pkg.budgetUsd : pricingModel === "cpm" ? Number((pkg.budgetUsd / Math.max(1, pkg.targetImpressions) * 1e3).toFixed(2)) : Number((pkg.budgetUsd / Math.max(1, pkg.targetImpressions * .02)).toFixed(2)),
				packageName: pkg.name,
				proposedBudgetUsd: pricingModel === "fixed" ? pkg.budgetUsd : calculateCampaignContractedAmountUsd({
					pricingModel,
					unitRateUsd: pricingModel === "cpm" ? pkg.budgetUsd / Math.max(1, pkg.targetImpressions) * 1e3 : pkg.budgetUsd / Math.max(1, pkg.targetImpressions * .02),
					targetImpressions: pkg.targetImpressions
				}),
				targetImpressions: pkg.targetImpressions,
				dailyImpressionCap: dailyCap,
				startDate,
				endDate
			});
			if (!res.ok || !res.campaign) {
				setErrorMsg(res.error || "Failed to submit campaign.");
				return;
			}
			setMyCampaigns((prev) => [res.campaign, ...prev]);
			setHeadline("");
			setCaption("");
			setCreativeUrl("");
			setSuccessMsg("Campaign submitted! Status is Pending Approval until JoyEarn Owner reviews, invoices, and enables it.");
			setActiveTab("campaigns");
		} finally {
			setLoading(false);
		}
	};
	const handleRequestEditCancel = async (campaignId) => {
		if (!editNote.trim() && !cancelReason.trim()) return;
		setLoading(true);
		try {
			await requestCampaignEditOrCancel({
				campaignId,
				advertiserUid: userUid,
				editRequestNote: editNote.trim() || void 0,
				cancellationRequested: Boolean(cancelReason.trim()),
				cancellationReason: cancelReason.trim() || void 0
			});
			const updated = await fetchMyCampaigns(userUid);
			setMyCampaigns(updated);
			setRequestingCampaignId(null);
			setEditNote("");
			setCancelReason("");
			setSuccessMsg("Request sent to JoyEarn Owner for review.");
		} finally {
			setLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[110] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-5xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between gap-3 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { className: "w-5 h-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-base sm:text-lg font-extrabold tracking-tight truncate",
								children: "JoyEarn Brand & Advertiser Portal"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-300 truncate",
								children: "Self-serve Sponsored Reels, Stories & Feed Native Campaigns · Owner-Verified Only"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close Advertiser Portal",
						className: "p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 pt-3 pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto shrink-0 bg-slate-50 dark:bg-slate-950/60",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("create"),
							className: `px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${activeTab === "create" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlus, { className: "w-3.5 h-3.5" }), " Create Campaign"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("profile"),
							className: `px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${activeTab === "profile" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "w-3.5 h-3.5" }),
								" Company Profile",
								account?.status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-1 px-1.5 py-0.5 rounded bg-black/20 text-[10px] uppercase",
									children: account.status.replace("_", " ")
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setActiveTab("campaigns"),
							className: `px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${activeTab === "campaigns" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-3.5 h-3.5" }),
								" My Campaigns (",
								myCampaigns.length,
								")"
							]
						})
					]
				}),
				(errorMsg || successMsg) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 pt-3 shrink-0",
					children: [errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs font-semibold flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMsg })]
					}), successMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: successMsg })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-5 overflow-y-auto flex-1",
					children: [
						activeTab === "profile" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSaveProfile,
							className: "max-w-2xl space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-800 dark:text-indigo-200 flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Company accounts are verified by JoyEarn Owner (`joyearnlearner@gmail.com`). Never enter prohibited categories (gambling, adult, or fake-earning claims)." })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "Company / Brand Name *"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											required: true,
											value: companyName,
											onChange: (e) => setCompanyName(e.target.value),
											placeholder: "e.g. BrightLearn Academy",
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "Contact Name *"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											required: true,
											value: contactName,
											onChange: (e) => setContactName(e.target.value),
											placeholder: "Full Name",
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "Business Email *"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											required: true,
											type: "email",
											value: email,
											onChange: (e) => setEmail(e.target.value),
											placeholder: "ads@company.com",
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "Website URL (HTTPS Only) *"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											required: true,
											type: "url",
											value: websiteUrl,
											onChange: (e) => setWebsiteUrl(e.target.value),
											placeholder: "https://yourcompany.com",
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "Country"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: country,
											onChange: (e) => setCountry(e.target.value.toUpperCase()),
											placeholder: "PK",
											maxLength: 8,
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "Business Category"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: category,
											onChange: (e) => setCategory(e.target.value),
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Education & Apps",
													children: "Education & Apps"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Family & Lifestyle",
													children: "Family & Lifestyle"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Food & Cooking",
													children: "Food & Cooking"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "E-Commerce & Retail",
													children: "E-Commerce & Retail"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Health & Wellness",
													children: "Health & Wellness"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Technology & Tools",
													children: "Technology & Tools"
												})
											]
										})] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
									children: "Brand Logo (Upload <= 5MB or HTTPS URL)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: logoUrl || "/icon.svg",
											alt: "Brand logo preview",
											className: "w-12 h-12 rounded-xl object-cover border border-slate-300 dark:border-slate-700 bg-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: logoUrl,
											onChange: (e) => setLogoUrl(e.target.value),
											placeholder: "https://... or upload logo",
											className: "flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3.5 h-3.5" }),
												uploadingLogo ? "Uploading..." : "Upload Logo",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													type: "file",
													accept: "image/png,image/jpeg,image/webp",
													className: "hidden",
													onChange: handleUploadLogo
												})
											]
										})
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
									children: "Company Description"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									rows: 2,
									value: description,
									onChange: (e) => setDescription(e.target.value),
									placeholder: "Briefly describe your product or service...",
									className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: loading,
									className: "px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-md disabled:opacity-50",
									children: loading ? "Saving..." : "Save Company Profile"
								})
							]
						}),
						activeTab === "create" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: handleSubmitCampaign,
								className: "lg:col-span-7 space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "Company / Brand Name *"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											required: true,
											value: companyName,
											onChange: (e) => setCompanyName(e.target.value),
											placeholder: "e.g. EduSpark Kids",
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "Destination URL (https:// only) *"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											required: true,
											type: "url",
											value: destinationUrl,
											onChange: (e) => setDestinationUrl(e.target.value),
											placeholder: "https://example.com/offer",
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
										children: "Ad Headline *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										required: true,
										maxLength: 120,
										value: headline,
										onChange: (e) => setHeadline(e.target.value),
										placeholder: "e.g. Learn Coding & Math in 10 Minutes a Day",
										className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
										children: "Sponsor Caption *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										required: true,
										rows: 2,
										maxLength: 500,
										value: caption,
										onChange: (e) => setCaption(e.target.value),
										placeholder: "Family-safe description of your brand, app, or offer...",
										className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-bold text-slate-800 dark:text-slate-200",
												children: "Creative Media (9:16 Video <= 50MB or Image <= 5MB)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setCreativeType("image"),
													className: `px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${creativeType === "image" ? "bg-indigo-600 text-white" : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "w-3 h-3" }), " Image"]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setCreativeType("video"),
													className: `px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${creativeType === "video" ? "bg-indigo-600 text-white" : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "w-3 h-3" }), " Video Reel"]
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: creativeUrl,
												onChange: (e) => setCreativeUrl(e.target.value),
												placeholder: "Upload file or paste https:// media URL...",
												className: "flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 shadow-sm",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3.5 h-3.5" }),
													uploadingMedia ? "Uploading..." : "Upload Media",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "file",
														accept: "image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime",
														className: "hidden",
														onChange: handleUploadCreative
													})
												]
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5",
										children: "Select Placements"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
										children: PLACEMENT_OPTIONS.map((opt) => {
											const active = placements.includes(opt.id);
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => togglePlacement(opt.id),
												className: `p-2.5 rounded-xl border text-left transition-all ${active ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-100" : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"}`,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-xs font-bold flex items-center justify-between",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: opt.label }), active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-indigo-600" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] opacity-80 mt-0.5",
													children: opt.hint
												})]
											}, opt.id);
										})
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
												children: "CTA Button"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: ctaLabel,
												onChange: (e) => setCtaLabel(e.target.value),
												className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white",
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
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
												children: "Countries (ALL or PK,US)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: targetCountriesText,
												onChange: (e) => setTargetCountriesText(e.target.value),
												className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
											})] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
												children: "Language"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												value: targetLanguage,
												onChange: (e) => setTargetLanguage(e.target.value),
												className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "both",
														children: "English & Urdu"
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
											})] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "Ad Category"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: adCategory,
											onChange: (e) => setAdCategory(e.target.value),
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white",
											children: SPONSOR_AD_CATEGORIES.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: cat,
												children: cat
											}, cat))
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "Pricing Model"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: pricingModel,
											onChange: (e) => setPricingModel(e.target.value),
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "fixed",
													children: "Fixed Campaign Package"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "cpm",
													children: "CPM (Per 1,000 Impressions)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "cpc",
													children: "CPC (Per Verified Click)"
												})
											]
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "Sponsor Package"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: selectedPackageIdx,
											onChange: (e) => setSelectedPackageIdx(Number(e.target.value)),
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white",
											children: SPONSOR_PACKAGES.map((p, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: idx,
												children: [
													p.name,
													" — $",
													p.budgetUsd,
													" USD (",
													p.targetImpressions.toLocaleString(),
													" imps)"
												]
											}, p.name))
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "Daily User Cap"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: 1,
											max: 10,
											value: dailyCap,
											onChange: (e) => setDailyCap(Number(e.target.value) || 4),
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "Start Date"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "date",
											value: startDate,
											onChange: (e) => setStartDate(e.target.value),
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1",
											children: "End Date"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "date",
											value: endDate,
											onChange: (e) => setEndDate(e.target.value),
											className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-white"
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-200",
										children: [
											"Submissions ALWAYS start as ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Pending Approval" }),
											" and never auto-publish. JoyEarn Owner verifies creative safety and manual invoice payment before enabling delivery."
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "submit",
										disabled: loading || uploadingMedia,
										className: "w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-105 text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 disabled:opacity-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-4 h-4" }), loading ? "Submitting Campaign..." : `Submit Campaign for Approval ($${pkg.budgetUsd} USD)`]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "lg:col-span-5 flex flex-col items-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }), " Live 9:16 Sponsored Reel Preview"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "w-full max-w-[290px] aspect-[9/16] rounded-3xl bg-slate-950 border-4 border-slate-800 overflow-hidden relative shadow-2xl flex flex-col justify-between p-4",
									children: [
										creativeUrl ? creativeType === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
											src: creativeUrl,
											muted: true,
											loop: true,
											autoPlay: true,
											playsInline: true,
											className: "absolute inset-0 w-full h-full object-cover opacity-80"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: creativeUrl,
											alt: "Creative preview",
											className: "absolute inset-0 w-full h-full object-cover opacity-80"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-amber-950 opacity-90" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "relative z-10 flex items-center justify-between",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3 h-3" }), " Sponsored · Ad"]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative z-10 space-y-2.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: logoUrl || "/icon.svg",
													alt: "Logo",
													className: "w-8 h-8 rounded-full bg-white object-cover border border-amber-400"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs font-bold text-white truncate",
													children: companyName || "Your Brand Name"
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-3 rounded-2xl bg-slate-900/90 border border-white/15",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-xs font-bold text-white line-clamp-2",
														children: headline || "Your Sponsored Headline Appears Here"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "text-[11px] text-slate-300 mt-1 line-clamp-2",
														children: caption || "Clear family-friendly sponsor message with verified https:// link."
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "mt-2.5 w-full py-2 rounded-xl bg-amber-400 text-slate-950 text-[11px] font-extrabold text-center flex items-center justify-center gap-1",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ctaLabel }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
													})
												]
											})]
										})
									]
								})]
							})]
						}),
						activeTab === "campaigns" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: myCampaigns.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-center py-12 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { className: "w-8 h-8 text-slate-400 mx-auto mb-2" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-slate-700 dark:text-slate-200",
										children: "No direct sponsor campaigns yet"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 mt-1",
										children: "Create your first campaign to reach JoyEarn Reels, Stories, and Watch feeds."
									})
								]
							}) : myCampaigns.map((cmp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 flex-wrap",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
													className: "text-sm font-extrabold text-slate-900 dark:text-white",
													children: cmp.headline
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: `px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${cmp.status === "active" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : cmp.status === "rejected" ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300" : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"}`,
													children: cmp.status.replace("_", " ")
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-[10px] font-semibold text-slate-700 dark:text-slate-300",
													children: ["Payment: ", cmp.paymentStatus.replace("_", " ")]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-slate-500 mt-1",
											children: [
												cmp.packageName,
												" · $",
												cmp.proposedBudgetUsd,
												" USD · Placements: ",
												cmp.placements.join(", ")
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setRequestingCampaignId((prev) => prev === cmp.id ? null : cmp.id),
											className: "px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200",
											children: "Request Edit / Cancel"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-2 sm:grid-cols-5 gap-2 text-center",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] text-slate-500",
													children: "Impressions"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-sm font-extrabold text-slate-900 dark:text-white",
													children: cmp.verifiedImpressions.toLocaleString()
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] text-slate-500",
													children: "Clicks"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-sm font-extrabold text-slate-900 dark:text-white",
													children: cmp.verifiedClicks.toLocaleString()
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] text-slate-500",
													children: "CTR"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-sm font-extrabold text-indigo-600 dark:text-indigo-400",
													children: cmp.verifiedImpressions > 0 ? `${(cmp.verifiedClicks / cmp.verifiedImpressions * 100).toFixed(2)}%` : "0%"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] text-slate-500",
													children: "Video Views"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-sm font-extrabold text-slate-900 dark:text-white",
													children: cmp.videoStarts.toLocaleString()
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] text-slate-500",
													children: "Completions"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-sm font-extrabold text-emerald-600 dark:text-emerald-400",
													children: cmp.videoCompletions.toLocaleString()
												})]
											})
										]
									}),
									cmp.rejectionReason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-xs text-rose-600 dark:text-rose-300 font-semibold",
										children: ["Owner Note: ", cmp.rejectionReason]
									}),
									cmp.status === "pending_approval" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3.5 h-3.5" }), " Awaiting JoyEarn Owner review and payment confirmation."]
									}),
									requestingCampaignId === cmp.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: editNote,
												onChange: (e) => setEditNote(e.target.value),
												placeholder: "Requested edit note (optional)...",
												className: "w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: cancelReason,
												onChange: (e) => setCancelReason(e.target.value),
												placeholder: "Reason if requesting cancellation (optional)...",
												className: "w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleRequestEditCancel(cmp.id),
												className: "px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold",
												children: "Submit Request to Owner"
											})
										]
									})
								]
							}, cmp.id))
						})
					]
				})
			]
		})
	});
};
export { AdvertiserPortalModal };
