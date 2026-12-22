import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { I as Sparkles, Nn as CircleCheck, Xt as Globe, Y as Send, Yn as Calendar, cn as ExternalLink, p as Users, r as X } from "./vendor-ui-JvhZ-o4O.js";
import { a as loadActiveSponsorAds, d as recordAdImpression, m as submitSponsorRequest, u as recordAdClick } from "./sponsorAdsService-xEGVVbyB.js";
import { O as appSettingsService, nn as soundService, tn as useHaptics } from "./index-BC1qT_OT.js";
// src/components/SponsorSection.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var SponsorSection = ({ seniorMode = false, onOpenAdvertiseModal, onOpenAdvertiserPortal, isStandalonePage = false, onBackToHome }) => {
	const { light, success, warning } = useHaptics();
	const [ads, setAds] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [appSettings, setAppSettings] = (0, import_react.useState)(() => appSettingsService.getSettings());
	const [showBuyModal, setShowBuyModal] = (0, import_react.useState)(false);
	const [selectedPackage, setSelectedPackage] = (0, import_react.useState)(null);
	const [senderName, setSenderName] = (0, import_react.useState)("");
	const [businessName, setBusinessName] = (0, import_react.useState)("");
	const [contactInfo, setContactInfo] = (0, import_react.useState)("");
	const [adTitle, setAdTitle] = (0, import_react.useState)("");
	const [adLink, setAdLink] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [submitSuccess, setSubmitSuccess] = (0, import_react.useState)(false);
	const [formError, setFormError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const unsub = appSettingsService.subscribe((settings) => {
			setAppSettings(settings);
		});
		let active = true;
		loadActiveSponsorAds().then((activeAds) => {
			if (active) {
				setAds(activeAds);
				activeAds.forEach((ad) => recordAdImpression(ad.id));
			}
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
			unsub();
		};
	}, []);
	const handleOpenAd = (ad) => {
		soundService.playClick();
		light();
		recordAdClick(ad.id);
		const link = ad.destinationLink || ad.targetUrl;
		if (link) window.open(link, "_blank", "noopener,noreferrer");
	};
	const handleOpenBuyPackage = (pkg) => {
		soundService.playClick();
		setSelectedPackage(pkg);
		setFormError(null);
		setShowBuyModal(true);
	};
	const handleSubmitBuyRequest = async (e) => {
		e.preventDefault();
		setFormError(null);
		if (!senderName.trim() || !businessName.trim() || !contactInfo.trim() || !adTitle.trim() || !adLink.trim()) {
			warning();
			setFormError("Please fill out all required fields.");
			return;
		}
		if (!adLink.trim().startsWith("https://") && !adLink.trim().startsWith("http://")) {
			warning();
			setFormError("Ad link must start with https:// or http://");
			return;
		}
		const currentPkg = selectedPackage || packages[0];
		setSubmitting(true);
		try {
			await submitSponsorRequest({
				name: senderName.trim(),
				businessName: businessName.trim(),
				contact: contactInfo.trim(),
				packageId: currentPkg.id,
				packageName: currentPkg.name,
				packagePriceUSD: currentPkg.priceUSD,
				packageDurationDays: currentPkg.durationDays,
				packageReach: currentPkg.estimatedReach,
				adTitle: adTitle.trim().slice(0, 80),
				adLink: adLink.trim()
			});
			soundService.playFanfare();
			success();
			setSubmitSuccess(true);
			setTimeout(() => {
				setSubmitSuccess(false);
				setShowBuyModal(false);
				setSenderName("");
				setBusinessName("");
				setContactInfo("");
				setAdTitle("");
				setAdLink("");
			}, 2500);
		} catch (err) {
			console.warn("Error submitting sponsor request:", err);
			setFormError("Unable to reach server right now. Please try again later.");
		} finally {
			setSubmitting(false);
		}
	};
	const packages = appSettings.packages && appSettings.packages.length > 0 ? appSettings.packages : [
		{
			id: "pkg_basic",
			name: "Basic",
			priceUSD: 10,
			durationDays: 7,
			estimatedReach: 5e3,
			placement: "banner",
			description: "Reach 5,000 active users over 7 days in the dedicated Sponsors showcase."
		},
		{
			id: "pkg_standard",
			name: "Standard",
			priceUSD: 25,
			durationDays: 15,
			estimatedReach: 2e4,
			placement: "featured_card",
			description: "Reach 20,000 active users over 15 days with featured card placement and custom button.",
			isPopular: true
		},
		{
			id: "pkg_premium",
			name: "Premium",
			priceUSD: 50,
			durationDays: 30,
			estimatedReach: 5e4,
			placement: "top_sponsor",
			description: "Top priority sponsor card with highest visibility across all users for 30 full days (50,000 reach)."
		}
	];
	const content = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4 max-w-lg mx-auto w-full",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-gradient-to-r from-purple-900/90 via-slate-900 to-indigo-950/90 rounded-3xl p-4 sm:p-5 border border-purple-500/30 shadow-md text-white flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-11 h-11 rounded-2xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-2xl shadow-inner shrink-0",
						children: "📢"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-black text-sm sm:text-base leading-tight",
							children: seniorMode ? "اسپانسرڈ (Sponsored)" : "Sponsored"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-purple-200/80 font-medium mt-0.5 truncate",
							children: seniorMode ? "تصدیق شدہ فیملی فرینڈلی برانڈز اور تشہیر" : "Verified family-friendly businesses & direct promotions"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [
						onOpenAdvertiserPortal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								onOpenAdvertiserPortal();
							},
							className: "px-2.5 py-1.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white font-black text-[11px] tap-bounce shadow-sm whitespace-nowrap",
							children: seniorMode ? "ایڈ پورٹل" : "Ad Portal"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								if (onOpenAdvertiseModal) onOpenAdvertiseModal();
								else handleOpenBuyPackage(packages[0]);
							},
							className: "px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px] tap-bounce shadow-sm whitespace-nowrap",
							children: seniorMode ? "تشہیر کریں" : "Advertise with us"
						}),
						isStandalonePage && onBackToHome && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								onBackToHome();
							},
							className: "w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white tap-bounce shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between px-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-emerald-500 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "فعال اسپانسرز" : "Active Sponsors" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[11px] text-slate-400 font-bold",
						children: [
							ads.length,
							" ",
							ads.length === 1 ? "Sponsor" : "Sponsors"
						]
					})]
				}), loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400",
					children: "Loading active sponsors..."
				}) : ads.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-1.5 shadow-2xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 mx-auto flex items-center justify-center text-xl",
							children: "🌱"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
							className: "font-black text-xs sm:text-sm text-slate-800 dark:text-slate-200",
							children: seniorMode ? "ابھی کوئی اسپانسر نہیں" : "No sponsors yet"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 max-w-xs mx-auto",
							children: seniorMode ? "اپنے برانڈ کو ہزاروں سیکھنے والوں کے سامنے لانے کے لیے نیچے دیا گیا پیکیج منتخب کریں۔" : "Abhi koi sponsor nahi. Be the first partner to showcase your service or store!"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: ads.map((ad) => {
						const link = ad.destinationLink || ad.targetUrl;
						const logo = ad.logoUrl || ad.imageUrl;
						const text = ad.shortText || ad.bodyText || "Verified community sponsor.";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onClick: () => handleOpenAd(ad),
							className: "bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-purple-500 transition-all cursor-pointer space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[9.5px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border border-purple-200 dark:border-purple-800",
										children: "Official Sponsor"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-slate-400 font-mono",
										children: "Verified Partner"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3",
									children: [logo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: logo,
										alt: ad.title,
										className: "w-12 h-12 rounded-2xl object-cover bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-600 text-white font-black text-xl flex items-center justify-center shrink-0",
										children: ad.title.charAt(0).toUpperCase()
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "font-black text-sm text-slate-900 dark:text-white truncate",
											children: ad.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5 leading-relaxed",
											children: text
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "pt-1 flex items-center justify-between border-t border-slate-100 dark:border-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-slate-400",
										children: "Direct Sponsor Promotion"
									}), link && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: (e) => {
											e.stopPropagation();
											handleOpenAd(ad);
										},
										className: "px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 tap-bounce shadow-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ad.ctaText || "Visit Sponsor" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5" })]
									})]
								})
							]
						}, ad.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-slate-900 text-white rounded-3xl p-4 sm:p-5 border border-slate-800 space-y-4 shadow-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center justify-between",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
						className: "font-black text-sm sm:text-base text-white flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "💎" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "ہمارے ساتھ تشہیر کریں" : "Advertise with us" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-400 mt-0.5",
						children: "Fixed pricing in US Dollars only with guaranteed user reach"
					})] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: packages.map((pkg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `p-3.5 rounded-2xl border transition-all space-y-2.5 ${pkg.isPopular ? "bg-gradient-to-br from-purple-950/60 to-slate-900 border-purple-500/80 shadow-md ring-1 ring-purple-500/30" : "bg-slate-950 border-slate-800"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
										className: "font-black text-xs sm:text-sm text-white",
										children: pkg.name
									}), pkg.isPopular && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "px-2 py-0.5 rounded-full bg-purple-600 text-white text-[9px] font-black uppercase",
										children: "Most Popular"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-black text-sm text-amber-400",
										children: [
											"$",
											pkg.priceUSD,
											" USD"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-[10px] text-slate-400",
										children: "Fixed USD price"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-300 leading-snug",
								children: pkg.description
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-1.5 text-center text-[10px] pt-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-1.5 bg-white/5 rounded-xl border border-white/5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-400 block text-[9px]",
											children: "Duration"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-bold text-white flex items-center justify-center gap-1 mt-0.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-3 h-3 text-purple-400" }),
												pkg.durationDays,
												" Days"
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-1.5 bg-white/5 rounded-xl border border-white/5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-400 block text-[9px]",
											children: "User Reach"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-bold text-white flex items-center justify-center gap-1 mt-0.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "w-3 h-3 text-sky-400" }),
												pkg.estimatedReach.toLocaleString(),
												"+ Users"
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "p-1.5 bg-white/5 rounded-xl border border-white/5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-400 block text-[9px]",
											children: "Placement"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-white capitalize mt-0.5 truncate block",
											children: pkg.placement.replace("_", " ")
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-2 pt-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleOpenBuyPackage(pkg),
									className: "flex-1 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs rounded-xl tap-bounce flex items-center justify-center gap-1.5 shadow-md",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-amber-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Buy Package / Contact Owner" })]
								})
							})
						]
					}, pkg.id))
				})]
			}),
			showBuyModal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-slate-900 border-2 border-slate-700 rounded-3xl p-5 max-w-sm w-full space-y-3.5 text-white shadow-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between pb-2 border-b border-slate-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xl",
								children: "📩"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-black text-sm text-white",
								children: "Buy Package / Contact Owner"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[10px] text-slate-400",
								children: ["Selected: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
									className: "text-amber-400",
									children: [
										selectedPackage?.name,
										" ($",
										selectedPackage?.priceUSD,
										" USD)"
									]
								})]
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setShowBuyModal(false),
							className: "w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs",
							children: "✕"
						})]
					}), submitSuccess ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4 bg-emerald-950 border border-emerald-700 text-emerald-300 rounded-2xl text-center space-y-2 animate-fadeIn",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-8 h-8 mx-auto text-emerald-400" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h5", {
								className: "font-black text-sm",
								children: "Request Submitted to Owner!"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-emerald-200",
								children: "Your sponsor request has been sent to the Owner Panel. The owner will review and activate your ad."
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSubmitBuyRequest,
						className: "space-y-2.5",
						children: [
							formError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "p-2 bg-rose-950/80 border border-rose-700 text-rose-300 rounded-xl text-xs font-bold",
								children: formError
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-[11px] font-bold text-slate-300 block mb-1",
								children: "Your Name *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								value: senderName,
								onChange: (e) => setSenderName(e.target.value),
								placeholder: "Full Name",
								className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 focus:border-purple-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-[11px] font-bold text-slate-300 block mb-1",
								children: "Business Name *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								value: businessName,
								onChange: (e) => setBusinessName(e.target.value),
								placeholder: "Business or Store Name",
								className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 focus:border-purple-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-[11px] font-bold text-slate-300 block mb-1",
								children: "Email or Contact Address *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								value: contactInfo,
								onChange: (e) => setContactInfo(e.target.value),
								placeholder: "e.g. contact@business.com or +923001234567",
								className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 focus:border-purple-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-[11px] font-bold text-slate-300 block mb-1",
								children: "Selected Package (USD)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: selectedPackage?.id || packages[0]?.id,
								onChange: (e) => {
									const found = packages.find((p) => p.id === e.target.value);
									if (found) setSelectedPackage(found);
								},
								className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 focus:border-purple-500 rounded-xl text-xs text-white outline-none",
								children: packages.map((pkg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: pkg.id,
									children: [
										pkg.name,
										" — $",
										pkg.priceUSD,
										" USD (",
										pkg.durationDays,
										" days, ",
										pkg.estimatedReach.toLocaleString(),
										" users)"
									]
								}, pkg.id))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-[11px] font-bold text-slate-300 block mb-1",
								children: "Ad Title (Max 80 chars) *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								maxLength: 80,
								value: adTitle,
								onChange: (e) => setAdTitle(e.target.value),
								placeholder: "Short catchy title for your ad",
								className: "w-full px-3 py-2 bg-slate-950 border border-slate-700 focus:border-purple-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-[11px] font-bold text-slate-300 block mb-1",
								children: "Ad Link *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "url",
									required: true,
									value: adLink,
									onChange: (e) => setAdLink(e.target.value),
									placeholder: "https://yourwebsite.com",
									className: "w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-700 focus:border-purple-500 rounded-xl text-xs text-white placeholder-slate-500 outline-none"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" })]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setShowBuyModal(false),
									className: "flex-1 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl tap-bounce",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									disabled: submitting,
									className: "flex-1 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black rounded-xl tap-bounce flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-md",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: submitting ? "Submitting..." : "Submit Request" })]
								})]
							})
						]
					})]
				})
			})
		]
	});
	if (isStandalonePage) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen bg-slate-950 p-4 pb-28 text-white",
		children: content
	});
	return content;
};
export { SponsorSection };
