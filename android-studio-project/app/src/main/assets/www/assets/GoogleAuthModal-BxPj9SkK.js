import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { At as LogIn, G as ShieldCheck, In as CircleAlert, Nn as CircleCheck, Ot as Mail, Y as Send, g as UserPlus, jt as Lock, kt as LogOut, tt as RefreshCw } from "./vendor-ui-JvhZ-o4O.js";
import { _ as isLegacyLocalProfileUid, a as emailPasswordRegister, b as sendConfirmationEmail, d as formatAuthErrorMessage, h as googleSignIn, m as getShortAuthErrorRef, o as emailPasswordSignIn, t as auth, v as logout, x as sendPasswordReset } from "./googleAuth-CR0FcRAG.js";
import { n as safeLog } from "./safeLogger-CPiukVnO.js";
// src/components/GoogleAuthModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var GoogleAuthModal = ({ currentUser, onUserChange, onAwardWelcomeBonus, onClose, seniorMode, currentPoints, streakDays }) => {
	const authLockRef = (0, import_react.useRef)(false);
	const [isLoading, setIsLoading] = (0, import_react.useState)(false);
	const [isSendingEmail, setIsSendingEmail] = (0, import_react.useState)(false);
	const [errorMessage, setErrorMessage] = (0, import_react.useState)(null);
	const [errorRefCode, setErrorRefCode] = (0, import_react.useState)(null);
	const [successNotice, setSuccessNotice] = (0, import_react.useState)(null);
	const [showEmailConfirmDialog, setShowEmailConfirmDialog] = (0, import_react.useState)(false);
	const [showEmailAuthForm, setShowEmailAuthForm] = (0, import_react.useState)(false);
	const [emailMode, setEmailMode] = (0, import_react.useState)("signin");
	const [emailInput, setEmailInput] = (0, import_react.useState)(() => currentUser?.email || "");
	const [passwordInput, setPasswordInput] = (0, import_react.useState)("");
	const [nameInput, setNameInput] = (0, import_react.useState)(() => currentUser?.displayName || "");
	(0, import_react.useEffect)(() => {
		const onRedirectAuthError = (ev) => {
			const detail = ev?.detail;
			if (detail?.message) {
				setErrorMessage(detail.message);
				setErrorRefCode(detail.code || null);
				setIsLoading(false);
				authLockRef.current = false;
			}
		};
		window.addEventListener("joyearn_auth_redirect_error", onRedirectAuthError);
		return () => window.removeEventListener("joyearn_auth_redirect_error", onRedirectAuthError);
	}, []);
	const hasVerifiedFirebaseSession = Boolean(currentUser?.uid && !isLegacyLocalProfileUid(currentUser.uid) && auth.currentUser && auth.currentUser.uid === currentUser.uid);
	const finalizeSignedInUser = (firebaseUser) => {
		onUserChange({
			uid: firebaseUser.uid,
			displayName: firebaseUser.displayName,
			email: firebaseUser.email,
			photoURL: firebaseUser.photoURL,
			confirmationEmailSent: false
		});
		localStorage.setItem(`joyearn_auth_bonus_${firebaseUser.uid}`, "true");
		setSuccessNotice(seniorMode ? "خوش آمدید! آپ کا اکاؤنٹ کامیابی سے تصدیق ہو گیا ہے۔" : "Welcome! Account verified for cloud uploads, backup, and security.");
		setShowEmailAuthForm(false);
		setPasswordInput("");
	};
	const handleSignIn = async () => {
		if (authLockRef.current || isLoading) return;
		authLockRef.current = true;
		setIsLoading(true);
		setErrorMessage(null);
		setErrorRefCode(null);
		setSuccessNotice(null);
		try {
			const result = await googleSignIn();
			if (result?.user) finalizeSignedInUser(result.user);
		} catch (err) {
			setErrorRefCode(getShortAuthErrorRef(err));
			if (err?.isUnsupportedWebView || err?.code === "auth/operation-not-supported-in-this-environment" || err?.message?.includes("disallowed_useragent")) {
				setShowEmailAuthForm(true);
				setErrorMessage(formatAuthErrorMessage(err, seniorMode));
				return;
			}
			if (err?.code === "auth/popup-blocked" || err?.message?.includes("popup-blocked") || err?.isPopupBlocked) {
				setShowEmailAuthForm(true);
				setErrorMessage(formatAuthErrorMessage(err, seniorMode));
				return;
			}
			safeLog("Auth", "error", "Google sign-in failed", { code: getShortAuthErrorRef(err) });
			setErrorMessage(formatAuthErrorMessage(err, seniorMode));
		} finally {
			authLockRef.current = false;
			setIsLoading(false);
		}
	};
	const handleEmailAuthSubmit = async (e) => {
		e.preventDefault();
		if (authLockRef.current || isLoading) return;
		const cleanEmail = emailInput.trim();
		if (!cleanEmail || !passwordInput) {
			setErrorMessage("Please enter both your email address and password.");
			return;
		}
		if (emailMode === "signup" && passwordInput.length < 6) {
			setErrorMessage("Password must be at least 6 characters.");
			return;
		}
		authLockRef.current = true;
		setIsLoading(true);
		setErrorMessage(null);
		setSuccessNotice(null);
		try {
			const res = emailMode === "signup" ? await emailPasswordRegister(cleanEmail, passwordInput, nameInput) : await emailPasswordSignIn(cleanEmail, passwordInput);
			finalizeSignedInUser(res.user);
		} catch (err) {
			setErrorMessage(formatAuthErrorMessage(err, seniorMode));
		} finally {
			authLockRef.current = false;
			setIsLoading(false);
		}
	};
	const handlePasswordReset = async () => {
		if (authLockRef.current || isLoading) return;
		const cleanEmail = emailInput.trim();
		if (!cleanEmail) {
			setErrorMessage("Enter your email address first.");
			return;
		}
		authLockRef.current = true;
		setIsLoading(true);
		setErrorMessage(null);
		try {
			await sendPasswordReset(cleanEmail);
			setSuccessNotice(`Password reset link sent to ${cleanEmail}.`);
		} catch (err) {
			setErrorMessage(formatAuthErrorMessage(err, seniorMode));
		} finally {
			authLockRef.current = false;
			setIsLoading(false);
		}
	};
	const handleLogout = async () => {
		try {
			await logout();
			onUserChange(null);
			setSuccessNotice(seniorMode ? "آپ کامیابی سے لاگ آؤٹ ہو چکے ہیں" : "Successfully signed out");
		} catch (err) {
			setErrorMessage(formatAuthErrorMessage(err, seniorMode));
		}
	};
	const handleExecuteSendEmail = async () => {
		if (!currentUser?.email) return;
		setIsSendingEmail(true);
		setErrorMessage(null);
		setShowEmailConfirmDialog(false);
		const res = await sendConfirmationEmail({
			recipientEmail: currentUser.email,
			recipientName: currentUser.displayName || "JoyEarn Member",
			points: currentPoints,
			streakDays
		});
		setIsSendingEmail(false);
		if (res.success) {
			onUserChange({
				...currentUser,
				confirmationEmailSent: true,
				confirmationSentAt: (/* @__PURE__ */ new Date()).toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit"
				})
			});
			setSuccessNotice(seniorMode ? `تصدیقی ای میل کامیابی سے ${currentUser.email} پر بھیج دی گئی ہے! ✉️` : `Confirmation email sent to ${currentUser.email}! Check your inbox. ✉️`);
		} else setErrorMessage(res.error || (seniorMode ? "ای میل بھیجنے میں مسئلہ پیش آیا۔ براہ کرم دوبارہ لاگ ان کریں۔" : "Could not send confirmation right now. Please try again later."));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl w-full max-w-sm p-5 text-center shadow-2xl border-4 border-rose-300 relative space-y-4 my-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "absolute top-3 right-3 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 font-bold z-20 tap-bounce",
					children: "✕"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1 pt-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-rose-100 to-pink-100 rounded-full text-rose-800 text-xs font-black",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-rose-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "محفوظ اکاؤنٹ تصدیق" : "Account Verification & Security" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-black text-xl text-slate-900",
							children: hasVerifiedFirebaseSession ? seniorMode ? "آپ کا تصدیق شدہ اکاؤنٹ" : "Your Verified Profile" : currentUser ? seniorMode ? "اکاؤنٹ سیشن تصدیق کریں" : "Verify Session to Upload" : seniorMode ? "لاگ ان کریں" : "Sign In to JoyEarn"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-500",
							children: hasVerifiedFirebaseSession ? seniorMode ? "اپنے انعامات اور ویڈیوز کو محفوظ رکھیں" : "Your Firebase authentication is active for Vlog Studio & cloud sync." : seniorMode ? "ویڈیو اپلوڈ اور کلاؤڈ بیک اپ کے لیے سائن ان کریں (پوائنٹس محفوظ رہیں گے)" : "Verify your account to upload vlogs & sync rewards safely. Your saved points remain preserved."
						})
					]
				}),
				errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-start gap-2 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 text-red-500 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMessage }), errorRefCode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-[10px] font-mono text-red-400",
							children: ["Ref: ", errorRefCode]
						})]
					})]
				}),
				successNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-start gap-2 text-left animate-bounce-subtle",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 text-emerald-600 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: successNotice })]
				}),
				hasVerifiedFirebaseSession && currentUser ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-gradient-to-br from-slate-50 to-pink-50/50 border border-slate-200 rounded-2xl p-4 text-left flex items-center gap-3",
							children: [currentUser.photoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: currentUser.photoURL,
								alt: currentUser.displayName || "Profile",
								className: "w-13 h-13 rounded-full border-2 border-rose-400 shadow-sm object-cover",
								onError: (e) => {
									e.currentTarget.style.display = "none";
								}
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-13 h-13 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 text-white flex items-center justify-center font-black text-xl shadow-sm",
								children: currentUser.displayName ? currentUser.displayName[0] : "U"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex-1 min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "font-extrabold text-sm text-slate-900 truncate",
											children: currentUser.displayName || "JoyEarn Member"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded-full shrink-0",
											children: "✓ Verified"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-500 truncate",
										children: currentUser.email
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-1 flex items-center gap-2 text-[11px] font-bold text-amber-700",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"⭐ ",
											currentPoints.toLocaleString(),
											" JoyPoints"
										] })
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-rose-50/80 border border-rose-200 rounded-2xl p-3.5 text-left space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 font-bold text-xs text-rose-950",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-4 h-4 text-rose-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "تصدیقی ای میل سروس" : "Confirmation Email" })]
									}), currentUser.confirmationEmailSent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full",
										children: ["Sent at ", currentUser.confirmationSentAt || "Today"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-gray-600 leading-relaxed",
									children: seniorMode ? `اپنے اکاؤنٹ کی تمام معلومات، انعامی بیلنس، اور روزانہ اسپن کی تصدیق ${currentUser.email} پر موصول کریں۔` : `Receive a verified JoyEarn statement with your points balance and streak status directly in ${currentUser.email}.`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setShowEmailConfirmDialog(true),
									disabled: isSendingEmail,
									className: "w-full py-2.5 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-extrabold rounded-xl text-xs shadow-sm tap-bounce flex items-center justify-center gap-1.5",
									children: isSendingEmail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "ای میل تصدیق ہو رہی ہے..." : "Confirming account..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: currentUser.confirmationEmailSent ? seniorMode ? "دوبارہ تصدیقی ای میل بھیجیں" : "Resend Confirmation Email" : seniorMode ? "تصدیقی ای میل حاصل کریں" : "Receive Confirmation Email" })] })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: handleLogout,
							className: "w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-xs tap-bounce flex items-center justify-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "لاگ آؤٹ کریں" : "Sign Out" })]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3.5",
					children: [
						currentUser && !hasVerifiedFirebaseSession && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-amber-50 border border-amber-200 rounded-2xl p-3 text-left text-xs text-amber-900",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-bold",
								children: [
									"Account session verification required (",
									currentUser.email || currentUser.displayName || "Saved Profile",
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-amber-800 mt-0.5",
								children: "Sign in once with Google or Email & Password to activate cloud video uploads."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: handleSignIn,
							disabled: isLoading,
							className: "w-full py-3 px-4 bg-white hover:bg-gray-50 text-gray-800 font-bold rounded-2xl border-2 border-gray-300 hover:border-gray-400 shadow-sm tap-bounce flex items-center justify-center gap-3 text-sm transition-all",
							children: isLoading && !showEmailAuthForm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4 animate-spin text-rose-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Connecting with Google..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
								className: "w-5 h-5 shrink-0",
								viewBox: "0 0 24 24",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#4285F4",
										d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#34A853",
										d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#FBBC05",
										d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#EA4335",
										d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-gray-700",
								children: seniorMode ? "گوگل کے ساتھ جاری رکھیں" : "Continue with Google"
							})] })
						}),
						!showEmailAuthForm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setShowEmailAuthForm(true);
								setErrorMessage(null);
							},
							className: "w-full py-2.5 bg-pink-50 hover:bg-pink-100 text-[#ec0078] font-bold rounded-xl text-xs border border-pink-200 flex items-center justify-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "ای میل اور پاس ورڈ سے سائن ان کریں" : "Sign In / Create Account with Email" })]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleEmailAuthSubmit,
							className: "space-y-2.5 text-left bg-slate-50 p-3 rounded-2xl border border-slate-200",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 bg-white rounded-xl p-0.5 text-[11px] font-bold border border-slate-200",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setEmailMode("signin"),
										className: `flex-1 py-1 rounded-lg ${emailMode === "signin" ? "bg-rose-500 text-white" : "text-slate-600"}`,
										children: "Sign In"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setEmailMode("signup"),
										className: `flex-1 py-1 rounded-lg ${emailMode === "signup" ? "bg-rose-500 text-white" : "text-slate-600"}`,
										children: "Create Account"
									})]
								}),
								emailMode === "signup" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									placeholder: "Creator Name",
									value: nameInput,
									onChange: (e) => setNameInput(e.target.value),
									disabled: isLoading,
									className: "w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "email",
									required: true,
									placeholder: "Email Address",
									value: emailInput,
									onChange: (e) => setEmailInput(e.target.value),
									disabled: isLoading,
									className: "w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "password",
										required: true,
										minLength: 6,
										placeholder: emailMode === "signup" ? "Password (min 6 chars)" : "Password",
										value: passwordInput,
										onChange: (e) => setPasswordInput(e.target.value),
										disabled: isLoading,
										className: "w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800"
									})]
								}),
								emailMode === "signin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex justify-end",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handlePasswordReset,
										className: "text-[11px] font-bold text-rose-600 hover:underline",
										children: "Forgot Password?"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									disabled: isLoading,
									className: "w-full py-2.5 bg-gradient-to-r from-rose-500 to-pink-600 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 disabled:opacity-70",
									children: [isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5 animate-spin" }) : emailMode === "signup" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: emailMode === "signup" ? "Create Account" : "Sign In" })]
								})
							]
						})
					]
				}),
				showEmailConfirmDialog && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fixed inset-0 z-60 flex items-center justify-center bg-black/60 p-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white rounded-3xl max-w-xs w-full p-5 text-center space-y-3 shadow-2xl border-2 border-rose-300",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto text-xl",
								children: "✉️"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "font-extrabold text-base text-gray-900",
								children: seniorMode ? "تصدیقی ای میل بھیجیں؟" : "Send Confirmation Email?"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-600 leading-relaxed",
								children: seniorMode ? `کیا آپ چاہتے ہیں کہ JoyEarn آپ کے ای میل ایڈریس (${currentUser?.email}) پر اکاؤنٹ اور پوائنٹس سمری کی تصدیق ریکارڈ کرے؟` : `JoyEarn will generate an official welcome confirmation and points statement for ${currentUser?.email}.`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setShowEmailConfirmDialog(false),
									className: "flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-xs tap-bounce",
									children: seniorMode ? "منسوخ کریں" : "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: handleExecuteSendEmail,
									className: "flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs tap-bounce shadow-sm",
									children: seniorMode ? "ہاں، تصدیق کریں" : "Confirm"
								})]
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "text-[10px] text-gray-400 pt-1",
					children: seniorMode ? "سچی کمائی اور حفاظت کی ضمانت • کوئی پاس ورڈ محفوظ نہیں کیا جاتا" : "Zero password storage • Official Google Identity & Account Security"
				})
			]
		})
	});
};
export { GoogleAuthModal };
