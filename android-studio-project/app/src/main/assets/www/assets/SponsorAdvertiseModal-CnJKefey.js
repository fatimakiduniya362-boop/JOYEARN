import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { A as Tag, In as CircleAlert, K as ShieldAlert, Nn as CircleCheck, Ot as Mail, Rt as Info, Vn as Check, Y as Send, r as X } from "./vendor-ui-JvhZ-o4O.js";
import { p as submitSponsorEnquiry } from "./sponsorAdsService-ClryAtgJ.js";
import { c as SPONSOR_DISCLAIMER_TEXT, l as SPONSOR_PACKAGES, s as SPONSOR_AUDIENCE_TEXT, u as SPONSOR_PAYMENT_TEXT } from "./data-content-Bg0Fh9HE.js";
import { nn as soundService, tn as useHaptics } from "./index-C-t0lOK-.js";
// src/components/SponsorAdvertiseModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var SponsorAdvertiseModal = ({ isOpen, onClose, currentUser, onOpenAdvertiserPortal }) => {
	const { light, success, warning } = useHaptics();
	const formRef = (0, import_react.useRef)(null);
	const [selectedPackage, setSelectedPackage] = (0, import_react.useState)("Starter");
	const [languageOption, setLanguageOption] = (0, import_react.useState)("both");
	const [businessName, setBusinessName] = (0, import_react.useState)("");
	const [websiteLink, setWebsiteLink] = (0, import_react.useState)("https://");
	const [email, setEmail] = (0, import_react.useState)(currentUser?.email || "");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [message, setMessage] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [submitted, setSubmitted] = (0, import_react.useState)(false);
	if (!isOpen) return null;
	const handleSelectPackage = (pkg) => {
		soundService.playClick();
		light();
		setSelectedPackage(pkg.name);
		if (formRef.current) formRef.current.scrollIntoView({ behavior: "smooth" });
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		const trimmedBusiness = businessName.trim();
		const trimmedLink = websiteLink.trim();
		const trimmedEmail = email.trim();
		const trimmedMsg = message.trim();
		if (!trimmedBusiness) {
			setError("Please provide your business or app name.");
			warning();
			return;
		}
		if (!trimmedLink.startsWith("https://")) {
			setError("Website or app link must start with https:// for safety compliance.");
			warning();
			return;
		}
		if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
			setError("Please provide a valid contact email address.");
			warning();
			return;
		}
		if (!trimmedMsg) {
			setError("Please write your enquiry message.");
			warning();
			return;
		}
		if (trimmedMsg.length > 1e3) {
			setError("Enquiry message must not exceed 1000 characters.");
			warning();
			return;
		}
		const uid = currentUser?.uid || "guest_" + (currentUser?.email ? btoa(currentUser.email).replace(/=/g, "").slice(0, 10) : "user");
		setSubmitting(true);
		soundService.playClick();
		light();
		try {
			await submitSponsorEnquiry(uid, {
				businessName: trimmedBusiness,
				websiteLink: trimmedLink,
				email: trimmedEmail,
				phone: phone.trim(),
				message: trimmedMsg.slice(0, 1e3),
				package: selectedPackage,
				languageOption
			});
			success();
			soundService.playFanfare();
			setSubmitted(true);
		} catch (err) {
			setError(err?.message || "Error submitting sponsor enquiry. Please try again.");
			warning();
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-70 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3.5 animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white dark:bg-slate-900 border-2 border-amber-400 dark:border-amber-600 rounded-3xl w-full max-w-xl max-h-[94vh] flex flex-col shadow-2xl overflow-hidden relative",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 flex items-center justify-between shrink-0 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-10 h-10 rounded-2xl bg-white/25 flex items-center justify-center text-xl shadow-xs",
						children: "📢"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-black text-slate-950 text-sm sm:text-base",
						children: "Promote your app or business here"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-amber-950 font-bold",
						children: "Direct sponsorship with the app owner"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => {
						soundService.playClick();
						onClose();
					},
					className: "w-8 h-8 rounded-full bg-black/15 hover:bg-black/25 flex items-center justify-center text-slate-950 font-bold tap-bounce",
					title: "Close",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto p-4 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/80 rounded-2xl space-y-1.5 text-xs text-amber-950 dark:text-amber-200",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 font-black text-amber-900 dark:text-amber-300 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-4 h-4 text-amber-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sponsorship Guidelines & Terms" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11.5px] leading-relaxed font-semibold",
							children: "Sponsors pay the app owner directly (joyearnlearner@gmail.com), and the ad starts only after payment is confirmed by the owner. Ad placement, price and payment are agreed directly with the owner outside the app. The app does not process any sponsor payments. Gambling, adult, scam, loan, fake-earning and misleading ads are not allowed."
						})]
					}),
					onOpenAdvertiserPortal && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3.5 rounded-2xl bg-gradient-to-r from-fuchsia-600/15 via-pink-600/15 to-amber-500/15 border border-fuchsia-400/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-black text-slate-900 dark:text-white",
							children: "Self-Serve Campaign & Sponsored Reels Builder"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-slate-600 dark:text-slate-300 mt-0.5",
							children: "Register your brand profile, upload 9:16 Reels or Native creatives with live preview, and track campaign metrics."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								onOpenAdvertiserPortal();
							},
							className: "shrink-0 px-3.5 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white text-xs font-black shadow-sm tap-bounce",
							children: "Open Advertiser Portal →"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-50 dark:bg-slate-800/80 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-black text-xs text-slate-900 dark:text-white block",
							children: "Direct Email Inquiries"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] text-slate-500 dark:text-slate-400 font-mono",
							children: "joyearnlearner@gmail.com"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: "mailto:joyearnlearner@gmail.com?subject=JoyEarn%20sponsor%20enquiry",
							onClick: () => soundService.playClick(),
							className: "w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black text-xs rounded-xl shadow-xs tap-bounce flex items-center justify-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Email us" })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 font-black text-slate-900 dark:text-white text-xs uppercase tracking-wider",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { className: "w-3.5 h-3.5 text-amber-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Fixed-Price Sponsor Packages (US Dollars)" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] text-slate-500 dark:text-slate-400 font-bold",
									children: "5 Available Tiers"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: SPONSOR_PACKAGES.map((pkg) => {
									const isSelected = selectedPackage === pkg.name;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `p-3.5 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 text-xs relative ${isSelected ? "bg-amber-50/80 dark:bg-amber-950/40 border-amber-500 ring-2 ring-amber-400/40 shadow-sm" : "bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-750 hover:border-amber-300"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-1 mb-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex items-center gap-1.5",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-black text-sm text-slate-900 dark:text-white",
														children: pkg.name
													}), pkg.badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[9px] font-black px-1.5 py-0.2 rounded-full bg-amber-200 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200",
														children: pkg.badge
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-right",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-base font-black text-amber-600 dark:text-amber-400 font-mono",
														children: ["$", pkg.priceUsd]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[10px] text-slate-400 block font-normal",
														children: "USD"
													})]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-1.5 py-1 text-[11px] text-slate-600 dark:text-slate-300",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-slate-500",
															children: "Impressions:"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
															className: "text-slate-900 dark:text-white font-mono",
															children: pkg.impressions.toLocaleString()
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center justify-between",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-slate-500",
															children: "Minimum Duration:"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
															className: "text-slate-900 dark:text-white",
															children: [pkg.minDays, " days"]
														})]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "pt-0.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-slate-500 block text-[10.5px]",
															children: "Placements:"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "font-semibold text-slate-800 dark:text-slate-200 block text-[11px]",
															children: pkg.placementsText
														})]
													})
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-2 pt-2 border-t border-slate-200 dark:border-slate-700/80 space-y-1 text-[10px] text-slate-500 dark:text-slate-400",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-slate-700 dark:text-slate-300",
													children: "Audience: "
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: SPONSOR_AUDIENCE_TEXT })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
													className: "text-slate-700 dark:text-slate-300",
													children: "Language Option: "
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "English or Urdu or both" })] })]
											})
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleSelectPackage(pkg),
											className: `w-full py-2 rounded-xl font-black text-xs tap-bounce transition-all flex items-center justify-center gap-1.5 ${isSelected ? "bg-amber-500 text-slate-950 shadow-xs" : "bg-slate-100 dark:bg-slate-700 hover:bg-amber-100 text-slate-800 dark:text-slate-200"}`,
											children: isSelected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Selected Package" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Choose this package" })
										})]
									}, pkg.id);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs text-slate-600 dark:text-slate-300",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-semibold text-[11px] leading-relaxed",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Payment Policy: " }), SPONSOR_PAYMENT_TEXT]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed italic",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Notice: " }), SPONSOR_DISCLAIMER_TEXT]
										})]
									})]
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						ref: formRef,
						className: "pt-2",
						children: submitted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-6 bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-400 dark:border-emerald-700 rounded-3xl text-center space-y-3 animate-in fade-in",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 mx-auto flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-7 h-7" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
									className: "font-black text-base text-slate-900 dark:text-white",
									children: "Thank you for your enquiry!"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium",
									children: [
										"Your enquiry for the ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: selectedPackage }),
										" package has been sent to the app owner. Sponsors pay the app owner directly (",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "joyearnlearner@gmail.com" }),
										"), and the ad starts only after payment is confirmed by the owner. We will reply to your provided email address shortly."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										onClose();
									},
									className: "mt-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-sm tap-bounce",
									children: "Close Window"
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmit,
							className: "space-y-3 text-xs bg-slate-50/60 dark:bg-slate-850 p-4 rounded-2xl border border-slate-200 dark:border-slate-800",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border-b border-slate-200 dark:border-slate-800 pb-1.5 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "font-black text-slate-900 dark:text-white text-xs uppercase tracking-wider",
										children: "Sponsorship Enquiry Form"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] text-slate-500 dark:text-slate-400",
										children: "1 submission per day"
									})]
								}),
								error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-2.5 bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-200 font-bold flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 text-rose-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "font-extrabold text-slate-800 dark:text-slate-200 text-[11px] block mb-1",
									children: "Selected Package *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									value: selectedPackage,
									onChange: (e) => setSelectedPackage(e.target.value),
									className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold focus:outline-hidden focus:border-amber-500 text-xs",
									children: SPONSOR_PACKAGES.map((pkg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: pkg.name,
										children: [
											pkg.name,
											" ($",
											pkg.priceUsd,
											" USD • ",
											pkg.impressions.toLocaleString(),
											" Impressions • Min ",
											pkg.minDays,
											" days)"
										]
									}, pkg.id))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "font-extrabold text-slate-800 dark:text-slate-200 text-[11px] block mb-1",
									children: "Language Target Option *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-3 gap-2",
									children: [
										{
											id: "both",
											label: "Both (English & Urdu)"
										},
										{
											id: "English",
											label: "English Only"
										},
										{
											id: "Urdu",
											label: "Urdu Only"
										}
									].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setLanguageOption(opt.id);
										},
										className: `py-1.5 px-2 rounded-xl font-bold text-[11px] border transition-all text-center tap-bounce ${languageOption === opt.id ? "bg-amber-500 text-slate-950 border-amber-600 font-black shadow-xs" : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700"}`,
										children: opt.label
									}, opt.id))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "font-extrabold text-slate-800 dark:text-slate-200 text-[11px] block mb-1",
									children: "Business or App Name *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									required: true,
									value: businessName,
									onChange: (e) => setBusinessName(e.target.value),
									className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-amber-500 text-xs"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "font-extrabold text-slate-800 dark:text-slate-200 text-[11px] block mb-1",
									children: "Website or App Link (https only) *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "url",
									required: true,
									value: websiteLink,
									onChange: (e) => setWebsiteLink(e.target.value),
									className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:outline-hidden focus:border-amber-500 text-xs"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "font-extrabold text-slate-800 dark:text-slate-200 text-[11px] block mb-1",
									children: "Contact Email *"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "email",
									required: true,
									value: email,
									onChange: (e) => setEmail(e.target.value),
									className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-amber-500 text-xs"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "font-extrabold text-slate-800 dark:text-slate-200 text-[11px] block mb-1",
									children: "Optional Phone Number"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "tel",
									value: phone,
									onChange: (e) => setPhone(e.target.value),
									className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-amber-500 text-xs"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between mb-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "font-extrabold text-slate-800 dark:text-slate-200 text-[11px]",
										children: "Enquiry Message (Maximum 1000 characters) *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `text-[10px] font-mono font-bold ${message.length > 950 ? "text-rose-600" : "text-slate-400"}`,
										children: [message.length, "/1000"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									required: true,
									rows: 4,
									maxLength: 1e3,
									value: message,
									onChange: (e) => setMessage(e.target.value),
									className: "w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-amber-500 text-xs resize-none"
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: submitting,
									className: "w-full py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-black rounded-xl text-xs shadow-md tap-bounce flex items-center justify-center gap-2",
									children: submitting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Submitting..." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										"Send Sponsor Enquiry (",
										selectedPackage,
										" Package)"
									] })] })
								})
							]
						})
					})
				]
			})]
		})
	});
};
export { SponsorAdvertiseModal };
