import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { Bn as ChevronDown, C as TriangleAlert, Dn as ClipboardCheck, G as ShieldCheck, Ln as ChevronUp, Nn as CircleCheck, Rn as ChevronRight, X as Search, cn as ExternalLink, er as Bookmark, fr as ArrowLeft, jt as Lock, on as Eye, r as X, rn as FileText, sn as EyeOff, zn as ChevronLeft } from "./vendor-ui-JvhZ-o4O.js";
import { a as BOARD_EXAM_CLASS_NUMBERS, c as PRACTICE_ONLY_CLASSES_CATALOG, d as getAllPracticeBanksForClass, f as getClassEntryByNumber, g as getPastPaperIntegritySummary, h as searchBoardPapers, i as BOARD_EXAM_CLASSES_CATALOG, l as doesSubjectBelongToHsscGroup, m as getPracticeBankForClassSubject, n as buildQualityCoverageReport, o as HSSC_GROUPS, p as getPapersForClass, r as BOARD_CLASSES_CATALOG, s as PAPER_CATEGORY_BUCKET_LABELS } from "./data-content-CxnfXx5_.js";
import { nn as soundService } from "./index-DGJqOIba.js";
import { p as setDoc, r as getDoc, y as doc } from "./vendor-firebase-aozOg_fo.js";
import { d as isServiceLevelFirestoreUnavailable, g as markFirestoreServiceUnavailable, l as isFirestoreServiceUnavailableBlocked, o as getFirestoreDB } from "./firestoreService-BzDjslh_.js";
import { t as auth } from "./googleAuth-IoElJLRy.js";
// src/components/CoverageChecklistCard.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var CoverageChecklistCard = ({ seniorMode = false }) => {
	const [expanded, setExpanded] = (0, import_react.useState)(false);
	const [selectedClassNum, setSelectedClassNum] = (0, import_react.useState)(null);
	const report = (0, import_react.useMemo)(() => buildQualityCoverageReport(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Coverage Checklist and Quality Report",
		className: "rounded-3xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-pink-500/25 shadow-sm overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => {
				soundService.playClick();
				setExpanded((v) => !v);
			},
			className: "w-full p-4 flex items-start justify-between gap-3 text-left",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3 min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-10 h-10 rounded-2xl bg-pink-50 dark:bg-slate-800 border border-pink-200/80 dark:border-pink-500/30 flex items-center justify-center text-pink-600 dark:text-pink-300 shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "w-5 h-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-black text-slate-900 dark:text-white leading-snug",
						children: seniorMode ? "کوریج چیک لسٹ اور معیار کی رپورٹ" : "Coverage Checklist & Quality Report"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] font-semibold text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums",
						children: [
							report.totalClassesCovered,
							" classes • ",
							report.totalUniqueSubjects,
							" subjects •",
							" ",
							report.totalVerifiedQuestions,
							"/",
							report.totalQuestionsCreated,
							" verified •",
							" ",
							report.needsReviewQuestions,
							" review pending"
						]
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-pink-500 shrink-0 mt-1",
				children: expanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "w-5 h-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-5 h-5" })
			})]
		}), expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-4 pb-4 space-y-4 border-t border-pink-100/80 dark:border-slate-800 pt-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-700/40 p-3 flex items-start gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] font-semibold text-amber-900 dark:text-amber-100 leading-relaxed",
						children: [
							"Full textbook coverage is ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "in progress (not 100%)" }),
							". Only questions that passed both quality checks are marked verified; unclear PDF items remain separated under ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Needs Review" }),
							"."
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 sm:grid-cols-3 gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-pink-50/70 dark:bg-slate-800/70 p-2.5 border border-pink-100 dark:border-slate-700",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400",
									children: "Classes"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-base font-black text-slate-900 dark:text-white tabular-nums",
									children: report.totalClassesCovered
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] font-semibold text-pink-600 dark:text-pink-300",
									children: [
										report.officialBoardClasses,
										" board • ",
										report.practiceOnlyClasses,
										" practice"
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-pink-50/70 dark:bg-slate-800/70 p-2.5 border border-pink-100 dark:border-slate-700",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400",
									children: "Subjects / Banks"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-base font-black text-slate-900 dark:text-white tabular-nums",
									children: [
										report.totalUniqueSubjects,
										" / ",
										report.totalClassSubjectBanks
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] font-semibold text-pink-600 dark:text-pink-300",
									children: [report.totalTopicTagsReviewed, " topics tagged"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 p-2.5 border border-emerald-200/70 dark:border-emerald-700/40",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300",
									children: "Verified Q&A"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-base font-black text-emerald-900 dark:text-emerald-100 tabular-nums",
									children: report.totalVerifiedQuestions
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] font-semibold text-emerald-700 dark:text-emerald-300",
									children: [report.totalQuestionsCreated, " total created"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 p-2.5 border border-amber-200/70 dark:border-amber-700/40",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300",
									children: "Needs Review"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-base font-black text-amber-900 dark:text-amber-100 tabular-nums",
									children: report.needsReviewQuestions
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-semibold text-amber-700 dark:text-amber-300",
									children: "kept separate"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-2.5 border border-slate-200 dark:border-slate-700",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400",
									children: "6-Step Numericals"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-base font-black text-slate-900 dark:text-white tabular-nums",
									children: [
										report.numericalWithFullSteps,
										"/",
										report.numericalQuestionsTotal
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] font-semibold text-slate-600 dark:text-slate-300",
									children: [report.labelledDiagramsCount, " SVG diagrams live"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-2.5 border border-slate-200 dark:border-slate-700",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400",
									children: "Official Papers"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-base font-black text-slate-900 dark:text-white tabular-nums",
									children: [
										report.officialPapersObtained,
										" / ",
										report.officialPapersStillUnavailable
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-semibold text-slate-600 dark:text-slate-300",
									children: "obtained / unavailable"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 p-2.5 border border-amber-200/70 dark:border-amber-700/40 col-span-2 sm:col-span-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 flex-wrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[10px] font-bold uppercase text-amber-800 dark:text-amber-200",
									children: "Textbook Audit Status"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[10px] font-black text-amber-900 dark:text-amber-100 tabular-nums",
									children: [
										report.chaptersMappedCount,
										" chapters mapped •",
										" ",
										report.textbookChaptersFullyReviewed,
										" books 100% done •",
										" ",
										report.textbookChaptersPendingAudit,
										" pending full audit"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-semibold text-amber-900/90 dark:text-amber-100/90 mt-1 leading-snug",
								children: report.textbookChaptersNote
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-700 p-3 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400",
						children: [
							"Subject & Elective Coverage (",
							report.totalUniqueSubjects,
							" unique)"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 sm:grid-cols-4 gap-1.5",
						children: report.subjectGroupCoverage.map((grp) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-pink-50/50 dark:bg-slate-800/60 border border-pink-100/80 dark:border-slate-700 px-2.5 py-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[9px] font-bold uppercase text-slate-500 dark:text-slate-400 truncate",
								children: grp.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-sm font-black text-slate-900 dark:text-white tabular-nums",
								children: grp.uniqueCount
							})]
						}, grp.kind))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-pink-50/50 dark:bg-slate-800/50 border border-pink-100 dark:border-slate-700 p-3 space-y-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 text-xs font-black text-slate-900 dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-4 h-4 text-pink-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Two-Step Quality Check" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-700 dark:text-slate-300",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Check 1:" }),
								" ",
								report.twoStepCheckSummary.check1Label,
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-700 dark:text-slate-300",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Check 2:" }),
								" ",
								report.twoStepCheckSummary.check2Label,
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-bold text-emerald-700 dark:text-emerald-300 pt-0.5 tabular-nums",
							children: [
								"Passed both checks: ",
								report.twoStepCheckSummary.passedBothChecks,
								" • Held for review:",
								" ",
								report.twoStepCheckSummary.heldForReview
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400",
						children: "Topics & Work Still Remaining"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-1.5",
						children: report.remainingTopicsSummary.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-pink-500 before:font-black",
							children: item
						}, idx))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400",
						children: "Class-by-Class Coverage Checklist (Classes 1–12)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-1.5",
						children: report.classes.map((cls) => {
							const isOpen = selectedClassNum === cls.classNumber;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-pink-100 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-900",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setSelectedClassNum(isOpen ? null : cls.classNumber);
									},
									className: "w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs font-black text-slate-900 dark:text-white",
											children: [
												cls.classLabel,
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[10px] font-bold text-pink-600 dark:text-pink-300",
													children: [
														"(",
														cls.isBoardExamClass ? "Exam + Practice" : "Practice Q&A",
														")"
													]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums",
											children: [
												cls.subjectsCovered,
												"/",
												cls.totalSubjects,
												" subjects •",
												" ",
												cls.distinctTopicsReviewed,
												" topics • ",
												cls.verifiedQuestions,
												" verified",
												cls.needsReviewQuestions > 0 ? ` • ${cls.needsReviewQuestions} review pending` : ""
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-pink-500 shrink-0",
										children: isOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "w-4 h-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-4 h-4" })
									})]
								}), isOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "px-3 pb-3 pt-1 border-t border-pink-50 dark:border-slate-800 space-y-1.5",
									children: cls.subjects.map((subj) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl bg-pink-50/40 dark:bg-slate-800/50 p-2.5 flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[11px] font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: subj.subjectTitle }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-[9px] font-bold uppercase text-slate-500 dark:text-slate-400",
														children: [
															"(",
															subj.subjectKind,
															")"
														]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "text-[10px] text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums",
													children: [
														subj.topicTagsReviewed.length,
														" topics •",
														" ",
														subj.verifiedCount,
														" verified",
														subj.needsReviewCount > 0 ? ` • ${subj.needsReviewCount} review` : "",
														subj.officialSolvedQuestionCount > 0 ? ` (${subj.officialSolvedQuestionCount} official/model)` : ""
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug",
													children: subj.remainingNote
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `shrink-0 inline-flex items-center gap-1 text-[9px] font-black px-2 py-0.5 rounded-md ${subj.needsReviewCount > 0 ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"}`,
											children: [subj.needsReviewCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-3 h-3" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3" }), subj.needsReviewCount > 0 ? "Review" : "Partial"]
										})]
									}, subj.subjectSlug))
								})]
							}, cls.classNumber);
						})
					})]
				})
			]
		})]
	});
};
// src/components/ScienceDiagram.tsx
var DIAGRAM_META = {
	plant_cell: {
		title: "Labelled Diagram: Plant Cell",
		ariaLabel: "Plant cell diagram showing cell wall, cell membrane, cytoplasm, nucleus, chloroplast, and large central vacuole"
	},
	animal_cell: {
		title: "Labelled Diagram: Animal Cell",
		ariaLabel: "Animal cell diagram showing cell membrane, cytoplasm, nucleus, mitochondrion, and small vacuole"
	},
	flower_parts: {
		title: "Labelled Diagram: Structure of a Flower",
		ariaLabel: "Flower diagram showing petal, sepal, anther, filament, stigma, style, and ovary"
	},
	water_cycle: {
		title: "Labelled Diagram: The Water Cycle",
		ariaLabel: "Water cycle diagram showing evaporation, condensation, precipitation, and collection"
	},
	simple_circuit: {
		title: "Labelled Diagram: Simple Electric Circuit",
		ariaLabel: "Simple electric circuit showing battery, connecting wire, switch, and bulb"
	},
	concave_lens: {
		title: "Labelled Diagram: Concave (Diverging) Lens",
		ariaLabel: "Concave diverging lens ray diagram showing principal axis, optical centre, focus F, and diverging parallel rays"
	}
};
var ScienceDiagram = ({ diagramId }) => {
	const meta = DIAGRAM_META[diagramId];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
		className: "my-2 rounded-2xl bg-pink-50/60 dark:bg-slate-800/70 border border-pink-200/80 dark:border-slate-700 p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
			className: "text-[11px] font-black text-pink-700 dark:text-pink-300 mb-2",
			children: meta.title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "w-full overflow-x-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 360 190",
				role: "img",
				"aria-label": meta.ariaLabel,
				className: "w-full max-w-[360px] mx-auto block",
				children: [
					diagramId === "plant_cell" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "70",
							y: "20",
							width: "190",
							height: "150",
							rx: "16",
							fill: "#bbf7d0",
							stroke: "#15803d",
							strokeWidth: "5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "80",
							y: "30",
							width: "170",
							height: "130",
							rx: "11",
							fill: "#ecfdf5",
							stroke: "#0d9488",
							strokeWidth: "2.5",
							strokeDasharray: "5 3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "135",
							y: "65",
							width: "95",
							height: "75",
							rx: "14",
							fill: "#bae6fd",
							stroke: "#0284c7",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "110",
							cy: "60",
							r: "18",
							fill: "#c4b5fd",
							stroke: "#6d28d9",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "110",
							cy: "60",
							r: "6",
							fill: "#5b21b6"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "105",
							cy: "120",
							rx: "16",
							ry: "9",
							fill: "#4ade80",
							stroke: "#166534",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "215",
							cy: "48",
							rx: "16",
							ry: "8",
							fill: "#4ade80",
							stroke: "#166534",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "8",
							y: "34",
							fontSize: "10",
							fontWeight: "700",
							fill: "#15803d",
							children: "Cell Wall"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "56",
							y1: "31",
							x2: "72",
							y2: "31",
							stroke: "#15803d",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "8",
							y: "54",
							fontSize: "10",
							fontWeight: "700",
							fill: "#6d28d9",
							children: "Nucleus"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "52",
							y1: "51",
							x2: "92",
							y2: "57",
							stroke: "#6d28d9",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "8",
							y: "124",
							fontSize: "9.5",
							fontWeight: "700",
							fill: "#166534",
							children: "Chloroplast"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "65",
							y1: "120",
							x2: "89",
							y2: "120",
							stroke: "#166534",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "268",
							y: "42",
							fontSize: "9.5",
							fontWeight: "700",
							fill: "#0d9488",
							children: "Cell Membrane"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "250",
							y1: "45",
							x2: "266",
							y2: "40",
							stroke: "#0d9488",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "268",
							y: "102",
							fontSize: "10",
							fontWeight: "700",
							fill: "#0284c7",
							children: "Large Vacuole"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "230",
							y1: "100",
							x2: "266",
							y2: "99",
							stroke: "#0284c7",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "268",
							y: "146",
							fontSize: "10",
							fontWeight: "700",
							fill: "#475569",
							children: "Cytoplasm"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "242",
							y1: "142",
							x2: "266",
							y2: "142",
							stroke: "#475569",
							strokeWidth: "1.2"
						})
					] }),
					diagramId === "animal_cell" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "170",
							cy: "95",
							rx: "95",
							ry: "70",
							fill: "#fce7f3",
							stroke: "#be185d",
							strokeWidth: "3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "155",
							cy: "92",
							r: "24",
							fill: "#ddd6fe",
							stroke: "#6d28d9",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "155",
							cy: "92",
							r: "8",
							fill: "#5b21b6"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "215",
							cy: "70",
							rx: "18",
							ry: "9",
							fill: "#fed7aa",
							stroke: "#c2410c",
							strokeWidth: "1.8"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M203 70 Q209 65 215 70 Q221 75 227 70",
							fill: "none",
							stroke: "#c2410c",
							strokeWidth: "1.4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "122",
							cy: "128",
							r: "10",
							fill: "#bae6fd",
							stroke: "#0284c7",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "205",
							cy: "125",
							r: "3.5",
							fill: "#475569"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "115",
							cy: "68",
							r: "3.5",
							fill: "#475569"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "6",
							y: "45",
							fontSize: "9.5",
							fontWeight: "700",
							fill: "#be185d",
							children: "Cell Membrane"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "78",
							y1: "43",
							x2: "105",
							y2: "54",
							stroke: "#be185d",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "8",
							y: "95",
							fontSize: "10",
							fontWeight: "700",
							fill: "#6d28d9",
							children: "Nucleus"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "52",
							y1: "92",
							x2: "131",
							y2: "92",
							stroke: "#6d28d9",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "8",
							y: "138",
							fontSize: "9.5",
							fontWeight: "700",
							fill: "#0284c7",
							children: "Small Vacuole"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "78",
							y1: "135",
							x2: "112",
							y2: "128",
							stroke: "#0284c7",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "272",
							y: "64",
							fontSize: "9.5",
							fontWeight: "700",
							fill: "#c2410c",
							children: "Mitochondrion"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "233",
							y1: "68",
							x2: "270",
							y2: "62",
							stroke: "#c2410c",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "272",
							y: "128",
							fontSize: "10",
							fontWeight: "700",
							fill: "#475569",
							children: "Cytoplasm"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "242",
							y1: "115",
							x2: "270",
							y2: "125",
							stroke: "#475569",
							strokeWidth: "1.2"
						})
					] }),
					diagramId === "flower_parts" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "172",
							y: "140",
							width: "16",
							height: "42",
							fill: "#16a34a",
							rx: "3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M172 140 Q120 120 105 70 Q150 65 172 115",
							fill: "#fbcfe8",
							stroke: "#db2777",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M188 140 Q240 120 255 70 Q210 65 188 115",
							fill: "#fbcfe8",
							stroke: "#db2777",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M172 142 L132 145 L155 128 Z",
							fill: "#4ade80",
							stroke: "#15803d",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M188 142 L228 145 L205 128 Z",
							fill: "#4ade80",
							stroke: "#15803d",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "180",
							cy: "122",
							rx: "18",
							ry: "22",
							fill: "#fde68a",
							stroke: "#b45309",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "176",
							y: "55",
							width: "8",
							height: "48",
							fill: "#fef08a",
							stroke: "#b45309",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "180",
							cy: "52",
							rx: "14",
							ry: "7",
							fill: "#f59e0b",
							stroke: "#92400e",
							strokeWidth: "1.8"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "158",
							y1: "118",
							x2: "144",
							y2: "62",
							stroke: "#78350f",
							strokeWidth: "2.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "144",
							cy: "60",
							rx: "8",
							ry: "5",
							fill: "#fb923c",
							stroke: "#9a3412",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "202",
							y1: "118",
							x2: "216",
							y2: "62",
							stroke: "#78350f",
							strokeWidth: "2.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "216",
							cy: "60",
							rx: "8",
							ry: "5",
							fill: "#fb923c",
							stroke: "#9a3412",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "16",
							y: "50",
							fontSize: "10",
							fontWeight: "700",
							fill: "#9a3412",
							children: "Anther"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "56",
							y1: "48",
							x2: "136",
							y2: "59",
							stroke: "#9a3412",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "16",
							y: "84",
							fontSize: "10",
							fontWeight: "700",
							fill: "#78350f",
							children: "Filament"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "62",
							y1: "81",
							x2: "149",
							y2: "85",
							stroke: "#78350f",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "16",
							y: "148",
							fontSize: "10",
							fontWeight: "700",
							fill: "#15803d",
							children: "Sepal"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "48",
							y1: "145",
							x2: "132",
							y2: "143",
							stroke: "#15803d",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "276",
							y: "48",
							fontSize: "10",
							fontWeight: "700",
							fill: "#92400e",
							children: "Stigma"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "194",
							y1: "51",
							x2: "274",
							y2: "45",
							stroke: "#92400e",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "276",
							y: "82",
							fontSize: "10",
							fontWeight: "700",
							fill: "#b45309",
							children: "Style"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "184",
							y1: "82",
							x2: "274",
							y2: "80",
							stroke: "#b45309",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "276",
							y: "106",
							fontSize: "10",
							fontWeight: "700",
							fill: "#db2777",
							children: "Petal"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "244",
							y1: "92",
							x2: "274",
							y2: "103",
							stroke: "#db2777",
							strokeWidth: "1.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "276",
							y: "132",
							fontSize: "10",
							fontWeight: "700",
							fill: "#b45309",
							children: "Ovary"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "198",
							y1: "126",
							x2: "274",
							y2: "129",
							stroke: "#b45309",
							strokeWidth: "1.2"
						})
					] }),
					diagramId === "water_cycle" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "52",
							cy: "38",
							r: "20",
							fill: "#facc15",
							stroke: "#ca8a04",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "185",
							cy: "40",
							rx: "52",
							ry: "18",
							fill: "#cbd5e1",
							stroke: "#64748b",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
							cx: "220",
							cy: "36",
							rx: "28",
							ry: "14",
							fill: "#e2e8f0",
							stroke: "#64748b",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "20",
							y: "135",
							width: "320",
							height: "36",
							rx: "6",
							fill: "#38bdf8",
							stroke: "#0284c7",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M245 135 L290 85 L340 135 Z",
							fill: "#86efac",
							stroke: "#15803d",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M90 128 Q90 95 110 72",
							fill: "none",
							stroke: "#0369a1",
							strokeWidth: "2.5",
							markerEnd: "url(#arr)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M120 128 Q120 95 140 72",
							fill: "none",
							stroke: "#0369a1",
							strokeWidth: "2.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "185",
							y1: "62",
							x2: "185",
							y2: "112",
							stroke: "#1d4ed8",
							strokeWidth: "2",
							strokeDasharray: "4 4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "205",
							y1: "62",
							x2: "205",
							y2: "112",
							stroke: "#1d4ed8",
							strokeWidth: "2",
							strokeDasharray: "4 4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "225",
							y1: "62",
							x2: "225",
							y2: "112",
							stroke: "#1d4ed8",
							strokeWidth: "2",
							strokeDasharray: "4 4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "135",
							y: "18",
							fontSize: "10",
							fontWeight: "700",
							fill: "#475569",
							children: "2. Condensation (Clouds)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "24",
							y: "102",
							fontSize: "10",
							fontWeight: "700",
							fill: "#0369a1",
							children: "1. Evaporation"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "234",
							y: "88",
							fontSize: "10",
							fontWeight: "700",
							fill: "#1d4ed8",
							children: "3. Precipitation"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "108",
							y: "157",
							fontSize: "10.5",
							fontWeight: "700",
							fill: "#0c4a6e",
							children: "4. Collection (Rivers, Lakes, Sea)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "38",
							y: "42",
							fontSize: "9.5",
							fontWeight: "700",
							fill: "#713f12",
							children: "Sun"
						})
					] }),
					diagramId === "simple_circuit" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "65",
							y: "40",
							width: "230",
							height: "105",
							rx: "8",
							fill: "none",
							stroke: "#334155",
							strokeWidth: "3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "160",
							y: "128",
							width: "40",
							height: "32",
							rx: "4",
							fill: "#fef08a",
							stroke: "#b45309",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "173",
							y1: "133",
							x2: "173",
							y2: "155",
							stroke: "#1e293b",
							strokeWidth: "4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "187",
							y1: "138",
							x2: "187",
							y2: "150",
							stroke: "#1e293b",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "180",
							cy: "40",
							r: "18",
							fill: "#fef9c3",
							stroke: "#ca8a04",
							strokeWidth: "2.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M172 40 Q180 28 188 40",
							fill: "none",
							stroke: "#ca8a04",
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "50",
							y1: "90",
							x2: "80",
							y2: "90",
							stroke: "#dc2626",
							strokeWidth: "3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "280",
							y: "75",
							width: "32",
							height: "34",
							rx: "4",
							fill: "#e2e8f0",
							stroke: "#475569",
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "296",
							y1: "75",
							x2: "296",
							y2: "109",
							stroke: "#e2e8f0",
							strokeWidth: "4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "296",
							y1: "104",
							x2: "284",
							y2: "80",
							stroke: "#0f766e",
							strokeWidth: "3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "296",
							cy: "104",
							r: "3",
							fill: "#0f766e"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "150",
							y: "16",
							fontSize: "10.5",
							fontWeight: "700",
							fill: "#a16207",
							children: "Light Bulb"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "145",
							y: "180",
							fontSize: "10.5",
							fontWeight: "700",
							fill: "#92400e",
							children: "Battery (+ / −)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "20",
							y: "70",
							fontSize: "9.5",
							fontWeight: "700",
							fill: "#334155",
							children: "Wire"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "316",
							y: "96",
							fontSize: "10",
							fontWeight: "700",
							fill: "#0f766e",
							children: "Switch"
						})
					] }),
					diagramId === "concave_lens" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "20",
							y1: "95",
							x2: "340",
							y2: "95",
							stroke: "#64748b",
							strokeWidth: "1.5",
							strokeDasharray: "5 4"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M168 25 L192 25 Q176 95 192 165 L168 165 Q184 95 168 25 Z",
							fill: "#bae6fd",
							stroke: "#0284c7",
							strokeWidth: "2.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "30",
							y1: "55",
							x2: "180",
							y2: "55",
							stroke: "#db2777",
							strokeWidth: "2.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "180",
							y1: "55",
							x2: "320",
							y2: "22",
							stroke: "#db2777",
							strokeWidth: "2.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "180",
							y1: "55",
							x2: "105",
							y2: "95",
							stroke: "#db2777",
							strokeWidth: "1.4",
							strokeDasharray: "4 3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "30",
							y1: "135",
							x2: "180",
							y2: "135",
							stroke: "#db2777",
							strokeWidth: "2.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "180",
							y1: "135",
							x2: "320",
							y2: "168",
							stroke: "#db2777",
							strokeWidth: "2.2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: "180",
							y1: "135",
							x2: "105",
							y2: "95",
							stroke: "#db2777",
							strokeWidth: "1.4",
							strokeDasharray: "4 3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "105",
							cy: "95",
							r: "3.5",
							fill: "#7c3aed"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
							cx: "180",
							cy: "95",
							r: "3.5",
							fill: "#0284c7"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "98",
							y: "114",
							fontSize: "10",
							fontWeight: "700",
							fill: "#7c3aed",
							children: "F"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "176",
							y: "114",
							fontSize: "10",
							fontWeight: "700",
							fill: "#0284c7",
							children: "O"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "135",
							y: "16",
							fontSize: "10",
							fontWeight: "700",
							fill: "#0369a1",
							children: "Concave Lens"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "24",
							y: "48",
							fontSize: "9.5",
							fontWeight: "700",
							fill: "#be185d",
							children: "Parallel rays"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "242",
							y: "20",
							fontSize: "9.5",
							fontWeight: "700",
							fill: "#be185d",
							children: "Diverging rays"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: "246",
							y: "110",
							fontSize: "9.5",
							fontWeight: "700",
							fill: "#475569",
							children: "Principal axis"
						})
					] })
				]
			})
		})]
	});
};
// src/services/pastPapersStorage.ts
var STORAGE_PREFIX = "joyearn_past_papers_progress_v1";
var DEFAULT_PAST_PAPER_PROGRESS = {
	completedQuestionIds: [],
	revisionQuestionIds: [],
	practiceSelections: {},
	preferredLanguage: "both",
	updatedAt: 0
};
function buildStorageKey(paperId, userUid) {
	return `${STORAGE_PREFIX}:${userUid && userUid.trim().length > 0 ? userUid.trim() : "guest"}:${paperId}`;
}
function loadPastPaperProgress(paperId, userUid) {
	try {
		const raw = localStorage.getItem(buildStorageKey(paperId, userUid));
		if (!raw) return { ...DEFAULT_PAST_PAPER_PROGRESS };
		const parsed = JSON.parse(raw);
		const lang = parsed.preferredLanguage === "en" || parsed.preferredLanguage === "ur" || parsed.preferredLanguage === "both" ? parsed.preferredLanguage : "both";
		return {
			completedQuestionIds: Array.isArray(parsed.completedQuestionIds) ? Array.from(new Set(parsed.completedQuestionIds.filter((x) => typeof x === "string"))) : [],
			revisionQuestionIds: Array.isArray(parsed.revisionQuestionIds) ? Array.from(new Set(parsed.revisionQuestionIds.filter((x) => typeof x === "string"))) : [],
			practiceSelections: parsed.practiceSelections && typeof parsed.practiceSelections === "object" ? { ...parsed.practiceSelections } : {},
			preferredLanguage: lang,
			updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0
		};
	} catch {
		return { ...DEFAULT_PAST_PAPER_PROGRESS };
	}
}
function savePastPaperProgress(paperId, progress, userUid) {
	try {
		localStorage.setItem(buildStorageKey(paperId, userUid), JSON.stringify({
			...progress,
			updatedAt: Date.now()
		}));
	} catch {}
}
function toggleQuestionIdInList(list, questionId) {
	return list.includes(questionId) ? list.filter((id) => id !== questionId) : [...list, questionId];
}
// src/services/savedPapersService.ts
var SAVED_PAPERS_STORAGE_PREFIX = "joyearn_saved_papers_v1";
var SAVED_PAPERS_CHANGE_EVENT = "joyearn_saved_papers_changed";
var FIRESTORE_COLLECTION = "app_preferences";
var FIRESTORE_DOC_ID = "saved_papers";
function resolveSavedPapersUserScope(userUid) {
	const trimmed = typeof userUid === "string" ? userUid.trim() : "";
	return trimmed.length > 0 ? trimmed : "guest";
}
function buildSavedPapersKey(userUid) {
	return `${SAVED_PAPERS_STORAGE_PREFIX}:${resolveSavedPapersUserScope(userUid)}`;
}
function canSyncToFirestore(userUid) {
	if (!userUid || typeof userUid !== "string") return false;
	const trimmed = userUid.trim();
	if (!trimmed || trimmed === "guest" || trimmed === "local" || trimmed.startsWith("local_")) return false;
	if (isFirestoreServiceUnavailableBlocked()) return false;
	try {
		return Boolean(auth?.currentUser?.uid && auth.currentUser.uid === trimmed);
	} catch {
		return false;
	}
}
async function withCloudTimeout(promise, ms = 3e3) {
	return Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(/* @__PURE__ */ new Error("saved_papers_cloud_timeout")), ms))]);
}
function formatPaperDisplayTitle(paper) {
	const cleanSubject = (paper.subject || "").trim();
	if (cleanSubject) return `${paper.year} ${cleanSubject}`;
	return (paper.paperTitle || `${paper.year} Paper`).replace(/\s*[–—-]\s*/g, " ").trim();
}
function buildSavedPaperEntry(paper, savedAt = (/* @__PURE__ */ new Date()).toISOString()) {
	return {
		paperId: paper.id.trim(),
		year: paper.year,
		title: formatPaperDisplayTitle(paper),
		subject: (paper.subject || "Mathematics").trim(),
		...paper.classLabel ? { classLabel: paper.classLabel.trim() } : {},
		...paper.boardName ? { boardName: paper.boardName.trim() } : {},
		...paper.categoryLabel ? { categoryLabel: paper.categoryLabel.trim() } : {},
		savedAt
	};
}
function normalizeSavedPaperEntries(raw) {
	if (!Array.isArray(raw)) return [];
	const byId = /* @__PURE__ */ new Map();
	for (const item of raw) {
		if (!item || typeof item !== "object") continue;
		const candidate = item;
		const paperId = typeof candidate.paperId === "string" ? candidate.paperId.trim() : "";
		const year = typeof candidate.year === "number" && Number.isFinite(candidate.year) ? candidate.year : 0;
		const title = typeof candidate.title === "string" ? candidate.title.trim() : "";
		const subject = typeof candidate.subject === "string" ? candidate.subject.trim() : "";
		const classLabel = typeof candidate.classLabel === "string" ? candidate.classLabel.trim() : "";
		const boardName = typeof candidate.boardName === "string" ? candidate.boardName.trim() : "";
		const categoryLabel = typeof candidate.categoryLabel === "string" ? candidate.categoryLabel.trim() : "";
		const savedAt = typeof candidate.savedAt === "string" && candidate.savedAt.trim().length > 0 ? candidate.savedAt.trim() : "";
		if (!paperId || year <= 0 || !title) continue;
		const normalized = {
			paperId,
			year,
			title,
			subject: subject || "Mathematics",
			...classLabel ? { classLabel } : {},
			...boardName ? { boardName } : {},
			...categoryLabel ? { categoryLabel } : {},
			savedAt: savedAt || (/* @__PURE__ */ new Date(0)).toISOString()
		};
		const existing = byId.get(paperId);
		if (!existing) byId.set(paperId, normalized);
		else if (savedAt && savedAt > existing.savedAt) byId.set(paperId, {
			...existing,
			...normalized
		});
	}
	return Array.from(byId.values()).sort((a, b) => {
		if (b.year !== a.year) return b.year - a.year;
		return b.savedAt.localeCompare(a.savedAt);
	});
}
function normalizeState(raw) {
	if (!raw || typeof raw !== "object") return {
		entries: [],
		updatedAt: ""
	};
	const obj = raw;
	return {
		entries: normalizeSavedPaperEntries(obj.savedPapers ?? obj.entries),
		updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : ""
	};
}
function addSavedPaperEntry(entries, paper, savedAt = (/* @__PURE__ */ new Date()).toISOString()) {
	const existing = normalizeSavedPaperEntries(entries);
	if (existing.some((entry) => entry.paperId === paper.id.trim())) return existing;
	return normalizeSavedPaperEntries([buildSavedPaperEntry(paper, savedAt), ...existing]);
}
function removeSavedPaperEntry(entries, paperId) {
	const normalizedId = paperId.trim();
	return normalizeSavedPaperEntries(entries).filter((entry) => entry.paperId !== normalizedId);
}
function toggleSavedPaperEntry(entries, paper) {
	const current = normalizeSavedPaperEntries(entries);
	if (current.some((entry) => entry.paperId === paper.id.trim())) return {
		entries: removeSavedPaperEntry(current, paper.id),
		isSaved: false
	};
	return {
		entries: addSavedPaperEntry(current, paper),
		isSaved: true
	};
}
function isPaperSavedInList(entries, paperId) {
	const normalizedId = paperId.trim();
	return entries.some((entry) => entry.paperId === normalizedId);
}
function emitSavedPapersChanged(scope, state) {
	if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") return;
	try {
		window.dispatchEvent(new CustomEvent(SAVED_PAPERS_CHANGE_EVENT, { detail: {
			scope,
			state
		} }));
	} catch {}
}
function readLocalState(userUid) {
	try {
		const raw = localStorage.getItem(buildSavedPapersKey(userUid));
		if (!raw) return {
			entries: [],
			updatedAt: ""
		};
		return normalizeState(JSON.parse(raw));
	} catch {
		return {
			entries: [],
			updatedAt: ""
		};
	}
}
function writeLocalState(userUid, state) {
	const scope = resolveSavedPapersUserScope(userUid);
	const payload = {
		entries: normalizeSavedPaperEntries(state.entries),
		updatedAt: state.updatedAt || (/* @__PURE__ */ new Date()).toISOString()
	};
	try {
		localStorage.setItem(buildSavedPapersKey(userUid), JSON.stringify(payload));
	} catch {}
	emitSavedPapersChanged(scope, payload);
}
async function pushStateToFirestore(uid, state) {
	if (!canSyncToFirestore(uid)) return;
	try {
		const db = getFirestoreDB();
		if (!db) return;
		const ref = doc(db, "users", uid, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
		await withCloudTimeout(setDoc(ref, {
			uid,
			savedPapers: normalizeSavedPaperEntries(state.entries),
			updatedAt: state.updatedAt
		}, { merge: true }));
	} catch (err) {
		if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "savedPapersService:push");
	}
}
function loadSavedPapers(userUid) {
	return readLocalState(userUid).entries;
}
function savePapersList(entries, userUid) {
	const nextState = {
		entries: normalizeSavedPaperEntries(entries),
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	writeLocalState(userUid, nextState);
	if (canSyncToFirestore(userUid)) pushStateToFirestore(userUid, nextState);
	return nextState;
}
function toggleSavedPaper(paper, userUid) {
	const current = readLocalState(userUid).entries;
	const result = toggleSavedPaperEntry(current, paper);
	const state = savePapersList(result.entries, userUid);
	return {
		entries: state.entries,
		isSaved: result.isSaved,
		state
	};
}
function removeSavedPaper(paperId, userUid) {
	const current = readLocalState(userUid).entries;
	return savePapersList(removeSavedPaperEntry(current, paperId), userUid).entries;
}
async function syncSavedPapersFromCloud(userUid) {
	const local = readLocalState(userUid);
	if (!canSyncToFirestore(userUid)) return local.entries;
	try {
		const db = getFirestoreDB();
		if (!db) return local.entries;
		const ref = doc(db, "users", userUid, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
		const snap = await withCloudTimeout(getDoc(ref));
		if (!snap.exists()) {
			if (local.entries.length > 0 && local.updatedAt) await pushStateToFirestore(userUid, local);
			return local.entries;
		}
		const cloud = normalizeState(snap.data());
		const localTs = Date.parse(local.updatedAt) || 0;
		const cloudTs = Date.parse(cloud.updatedAt) || 0;
		if (cloudTs > localTs) {
			writeLocalState(userUid, cloud);
			return cloud.entries;
		}
		if (localTs > cloudTs) {
			await pushStateToFirestore(userUid, local);
			return local.entries;
		}
		return local.entries;
	} catch (err) {
		if (isServiceLevelFirestoreUnavailable(err)) markFirestoreServiceUnavailable(err, "savedPapersService:sync");
		return local.entries;
	}
}
function subscribeSavedPapers(userUid, callback) {
	if (typeof window === "undefined") return () => {};
	const expectedScope = resolveSavedPapersUserScope(userUid);
	const expectedKey = buildSavedPapersKey(userUid);
	const handleCustomEvent = (event) => {
		const detail = event.detail;
		if (detail && detail.scope === expectedScope && detail.state) callback(normalizeSavedPaperEntries(detail.state.entries));
	};
	const handleStorageEvent = (event) => {
		if (event.key === expectedKey) callback(loadSavedPapers(userUid));
	};
	window.addEventListener(SAVED_PAPERS_CHANGE_EVENT, handleCustomEvent);
	window.addEventListener("storage", handleStorageEvent);
	return () => {
		window.removeEventListener(SAVED_PAPERS_CHANGE_EVENT, handleCustomEvent);
		window.removeEventListener("storage", handleStorageEvent);
	};
}
// src/components/PastPapersScreen.tsx
var PastPapersBookIcon = ({ className = "w-5 h-5" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
	viewBox: "0 0 24 24",
	fill: "none",
	xmlns: "http://www.w3.org/2000/svg",
	className,
	"aria-hidden": "true",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "6.5",
			y: "2.5",
			width: "13",
			height: "16",
			rx: "2",
			transform: "rotate(6 6.5 2.5)",
			fill: "currentColor",
			fillOpacity: "0.22",
			stroke: "currentColor",
			strokeWidth: "1.5"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M4 6.5C4 5.39543 4.89543 4.5 6 4.5H15C16.1046 4.5 17 5.39543 17 6.5V19.5C17 20.6046 16.1046 21.5 15 21.5H6C4.89543 21.5 4 20.6046 4 19.5V6.5Z",
			fill: "currentColor",
			fillOpacity: "0.12",
			stroke: "currentColor",
			strokeWidth: "1.75"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M7.2 9H13.8M7.2 12.2H13.8M7.2 15.4H11.2",
			stroke: "currentColor",
			strokeWidth: "1.65",
			strokeLinecap: "round"
		})
	]
});
function formatPaperCardTitle(paper) {
	return `${paper.year} ${paper.subject}`;
}
var BOARD_STAGE_FILTERS = [
	{
		id: "all",
		label: "All Exam Classes (6)"
	},
	{
		id: "exam_assessment",
		label: "Assessment (5, 8)"
	},
	{
		id: "ssc",
		label: "SSC (9–10)"
	},
	{
		id: "hssc",
		label: "HSSC (11–12)"
	}
];
var CATEGORY_FILTER_OPTIONS = [
	{
		id: "all",
		label: "All Papers"
	},
	{
		id: "official_annual",
		label: "Official Annual"
	},
	{
		id: "official_model",
		label: "Official Model"
	},
	{
		id: "sba_assessment",
		label: "SBA Assessment"
	}
];
function isBoardExamClass(classNumber) {
	return BOARD_EXAM_CLASS_NUMBERS.includes(classNumber);
}
function parseMcqCorrectOption(correctAnswer) {
	const m = /^\(([a-dA-D])\)\s*(.*)$/.exec(correctAnswer.trim());
	if (!m) return null;
	return {
		letter: m[1].toUpperCase(),
		text: m[2].trim() || correctAnswer.trim()
	};
}
var PastPapersScreen = ({ userUid = null, seniorMode = false, onBack }) => {
	const [homeMode, setHomeMode] = (0, import_react.useState)("board");
	const [selectedClassNumber, setSelectedClassNumber] = (0, import_react.useState)(null);
	const [classSectionTab, setClassSectionTab] = (0, import_react.useState)("official");
	const [selectedCategoryBucket, setSelectedCategoryBucket] = (0, import_react.useState)("all");
	const [selectedHsscGroup, setSelectedHsscGroup] = (0, import_react.useState)("all");
	const [selectedBoardId, setSelectedBoardId] = (0, import_react.useState)(null);
	const [selectedSubjectSlug, setSelectedSubjectSlug] = (0, import_react.useState)("all");
	const [selectedPracticeSubjectSlug, setSelectedPracticeSubjectSlug] = (0, import_react.useState)("");
	const [selectedYear, setSelectedYear] = (0, import_react.useState)("all");
	const [stageFilter, setStageFilter] = (0, import_react.useState)("all");
	const [globalSearch, setGlobalSearch] = (0, import_react.useState)("");
	const [classSearch, setClassSearch] = (0, import_react.useState)("");
	const [practiceSearch, setPracticeSearch] = (0, import_react.useState)("");
	const [openedItem, setOpenedItem] = (0, import_react.useState)(null);
	const [savedEntries, setSavedEntries] = (0, import_react.useState)(() => loadSavedPapers(userUid));
	(0, import_react.useEffect)(() => {
		setSavedEntries(loadSavedPapers(userUid));
		const unsubscribe = subscribeSavedPapers(userUid, setSavedEntries);
		syncSavedPapersFromCloud(userUid).then((synced) => {
			setSavedEntries(synced);
		});
		return unsubscribe;
	}, [userUid]);
	const handleToggleSaveItem = (item) => {
		soundService.playClick();
		const result = toggleSavedPaper({
			id: item.id,
			year: item.year,
			subject: item.subjectTitle,
			paperTitle: item.title,
			classLabel: item.classLabel,
			boardName: item.boardName,
			categoryLabel: item.categoryLabel
		}, userUid);
		setSavedEntries(result.entries);
	};
	const selectedClass = (0, import_react.useMemo)(() => selectedClassNumber !== null ? getClassEntryByNumber(selectedClassNumber) : null, [selectedClassNumber]);
	const activeBoard = (0, import_react.useMemo)(() => {
		if (!selectedClass) return null;
		return selectedClass.boards.find((b) => b.id === selectedBoardId) ?? selectedClass.boards[0];
	}, [selectedClass, selectedBoardId]);
	const classPapers = (0, import_react.useMemo)(() => {
		if (!selectedClass || !activeBoard) return [];
		return getPapersForClass(selectedClass.classNumber, activeBoard.id);
	}, [selectedClass, activeBoard]);
	const availableYears = (0, import_react.useMemo)(() => {
		return Array.from(new Set(classPapers.map((item) => item.year))).sort((a, b) => b - a);
	}, [classPapers]);
	const filteredClassPapers = (0, import_react.useMemo)(() => {
		const q = classSearch.trim().toLowerCase();
		return classPapers.filter((item) => {
			if (selectedCategoryBucket !== "all" && item.categoryBucket !== selectedCategoryBucket) return false;
			if (selectedClass && !doesSubjectBelongToHsscGroup(selectedClass.classNumber, selectedHsscGroup, item.subjectSlug)) return false;
			if (selectedSubjectSlug !== "all" && item.subjectSlug !== selectedSubjectSlug) return false;
			if (selectedYear !== "all" && item.year !== selectedYear) return false;
			if (!q) return true;
			return item.title.toLowerCase().includes(q) || item.subjectTitle.toLowerCase().includes(q) || item.subjectUrduTitle.toLowerCase().includes(q) || item.boardName.toLowerCase().includes(q) || item.classLabel.toLowerCase().includes(q) || item.examinationType.toLowerCase().includes(q) || item.academicYear.toLowerCase().includes(q) || String(item.year).includes(q);
		});
	}, [
		classPapers,
		selectedCategoryBucket,
		selectedClass,
		selectedHsscGroup,
		selectedSubjectSlug,
		selectedYear,
		classSearch
	]);
	const filteredBoardClasses = (0, import_react.useMemo)(() => {
		const q = globalSearch.trim().toLowerCase();
		return BOARD_EXAM_CLASSES_CATALOG.filter((cls) => {
			if (stageFilter === "exam_assessment" && cls.classNumber !== 5 && cls.classNumber !== 8) return false;
			if (stageFilter === "ssc" && cls.classNumber !== 9 && cls.classNumber !== 10) return false;
			if (stageFilter === "hssc" && cls.classNumber !== 11 && cls.classNumber !== 12) return false;
			if (!q) return true;
			return cls.label.toLowerCase().includes(q) || cls.levelLabel.toLowerCase().includes(q) || cls.authoritySummary.toLowerCase().includes(q) || cls.boards.some((b) => b.name.toLowerCase().includes(q)) || cls.subjects.some((s) => s.title.toLowerCase().includes(q));
		});
	}, [stageFilter, globalSearch]);
	const filteredPracticeOnlyClasses = (0, import_react.useMemo)(() => {
		const q = globalSearch.trim().toLowerCase();
		return PRACTICE_ONLY_CLASSES_CATALOG.filter((cls) => {
			if (!q) return true;
			return cls.label.toLowerCase().includes(q) || cls.levelLabel.toLowerCase().includes(q) || cls.subjects.some((s) => s.title.toLowerCase().includes(q));
		});
	}, [globalSearch]);
	const filteredAllPracticeClasses = (0, import_react.useMemo)(() => {
		const q = globalSearch.trim().toLowerCase();
		return BOARD_CLASSES_CATALOG.filter((cls) => {
			if (!isBoardExamClass(cls.classNumber)) return false;
			if (!q) return true;
			return cls.label.toLowerCase().includes(q) || cls.subjects.some((s) => s.title.toLowerCase().includes(q));
		});
	}, [globalSearch]);
	const globalPaperMatches = (0, import_react.useMemo)(() => {
		const q = globalSearch.trim();
		if (q.length < 2) return [];
		return searchBoardPapers(q);
	}, [globalSearch]);
	const openClass = (classNumber, preferredTab) => {
		const cls = getClassEntryByNumber(classNumber);
		if (!cls) return;
		soundService.playClick();
		const isExam = isBoardExamClass(classNumber);
		setSelectedClassNumber(classNumber);
		setClassSectionTab(isExam ? preferredTab ?? "official" : "practice");
		setSelectedCategoryBucket("all");
		setSelectedHsscGroup("all");
		setSelectedBoardId(cls.boards[0]?.id ?? null);
		setSelectedSubjectSlug("all");
		setSelectedPracticeSubjectSlug(cls.subjects[0]?.slug ?? "");
		setSelectedYear("all");
		setClassSearch("");
		setPracticeSearch("");
	};
	const openPracticeBankForItem = (item) => {
		const bank = getPracticeBankForClassSubject(item.classNumber, item.subjectSlug);
		if (!bank) return;
		soundService.playClick();
		setOpenedItem(bank);
	};
	if (openedItem) {
		const fallbackPracticeBank = !openedItem.isPracticeBank && openedItem.record.questions.length === 0 ? getPracticeBankForClassSubject(openedItem.classNumber, openedItem.subjectSlug) : null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PastPaperDetailView, {
			paper: openedItem.record,
			meta: {
				classLabel: openedItem.classLabel,
				boardName: openedItem.boardName,
				categoryLabel: openedItem.categoryLabel,
				availabilityLabel: openedItem.availabilityLabel,
				displayTitle: openedItem.title,
				academicYear: openedItem.academicYear,
				examinationType: openedItem.examinationType,
				paperType: openedItem.paperType,
				categoryBucket: openedItem.categoryBucket,
				questionCount: openedItem.questionCount,
				answerVerificationStatus: openedItem.answerVerificationStatus,
				isPracticeBank: Boolean(openedItem.isPracticeBank)
			},
			userUid,
			seniorMode,
			isSaved: isPaperSavedInList(savedEntries, openedItem.id),
			onToggleSave: () => handleToggleSaveItem(openedItem),
			onOpenPractice: fallbackPracticeBank ? () => {
				soundService.playClick();
				setOpenedItem(fallbackPracticeBank);
			} : void 0,
			onBack: () => {
				soundService.playClick();
				setOpenedItem(null);
			},
			backLabel: selectedClass ? selectedClass.label : seniorMode ? "واپس" : "Back"
		});
	}
	if (selectedClass && activeBoard) {
		const isExamClass = isBoardExamClass(selectedClass.classNumber);
		const isHsscClass = selectedClass.classNumber === 11 || selectedClass.classNumber === 12;
		const availableSubjectsForBoard = (activeBoard.id === "pectaa_model" ? selectedClass.subjects.filter((s) => Boolean(s.hasPectaaGrade8ModelPaper)) : selectedClass.subjects).filter((s) => doesSubjectBelongToHsscGroup(selectedClass.classNumber, selectedHsscGroup, s.slug));
		const activeHsscGroupDef = isHsscClass ? HSSC_GROUPS.find((g) => g.id === selectedHsscGroup) ?? null : null;
		const categoryCounts = {
			all: classPapers.length,
			official_annual: classPapers.filter((p) => p.categoryBucket === "official_annual").length,
			official_model: classPapers.filter((p) => p.categoryBucket === "official_model").length,
			sba_assessment: classPapers.filter((p) => p.categoryBucket === "sba_assessment").length
		};
		const classPracticeBanks = getAllPracticeBanksForClass(selectedClass.classNumber);
		const activePracticeBank = classPracticeBanks.find((b) => b.subjectSlug === selectedPracticeSubjectSlug) ?? classPracticeBanks[0] ?? null;
		const practiceTrim = practiceSearch.trim().toLowerCase();
		const visiblePracticeQuestions = (activePracticeBank?.record.questions ?? []).filter((q) => {
			if (!practiceTrim) return true;
			return q.originalQuestionNumber.toLowerCase().includes(practiceTrim) || q.questionText.toLowerCase().includes(practiceTrim) || q.sectionLabel.toLowerCase().includes(practiceTrim) || (q.topicTag ?? "").toLowerCase().includes(practiceTrim) || q.correctAnswer.toLowerCase().includes(practiceTrim);
		});
		const effectiveTab = isExamClass ? classSectionTab : "practice";
		const classHeading = effectiveTab === "practice" && activePracticeBank ? `${selectedClass.label.toUpperCase()} – ${activePracticeBank.subjectTitle.toUpperCase()}` : `${selectedClass.label.toUpperCase()} – PAST PAPERS`;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen w-full bg-gradient-to-b from-pink-50 via-white to-rose-50/70 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-white px-4 pt-4 pb-28 space-y-3.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-pink-500/25 p-4 shadow-sm space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								setSelectedClassNumber(null);
							},
							className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-50 dark:bg-slate-800 hover:bg-pink-100 text-xs font-extrabold text-pink-600 dark:text-pink-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "تمام کلاسیں" : "All Classes" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "px-2.5 py-1 rounded-full bg-pink-50 dark:bg-slate-800 border border-pink-100 dark:border-slate-700 text-[10px] font-extrabold text-pink-600 dark:text-pink-300",
							children: effectiveTab === "practice" ? isExamClass ? "Practice Material" : "Non-Board Practice Q&A" : activeBoard.shortName
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-xl font-black tracking-tight text-slate-900 dark:text-white",
								children: classHeading
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-pink-600 dark:text-pink-400 mt-0.5",
								children: effectiveTab === "practice" ? "PRACTICE QUESTIONS & ANSWERS (Not an Official Paper)" : `${selectedClass.levelLabel} • ${activeBoard.shortName}`
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-white font-black text-base shadow-sm shrink-0",
							children: selectedClass.classNumber
						})]
					}),
					isExamClass ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-1.5 rounded-2xl bg-pink-50/70 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 p-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								setClassSectionTab("official");
							},
							className: `py-2 px-3 rounded-xl text-xs font-extrabold transition-all ${effectiveTab === "official" ? "bg-pink-500 text-white shadow-sm" : "text-slate-700 dark:text-slate-300"}`,
							children: "Official Past Papers"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								setClassSectionTab("practice");
							},
							className: `py-2 px-3 rounded-xl text-xs font-extrabold transition-all ${effectiveTab === "practice" ? "bg-pink-500 text-white shadow-sm" : "text-slate-700 dark:text-slate-300"}`,
							children: "Practice Q&A"
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-pink-50/70 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 px-3 py-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300",
						children: [selectedClass.label, " is not an official board examination class. Showing curriculum Practice Q&A only."]
					})
				]
			}), effectiveTab === "practice" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1.5 overflow-x-auto pb-1 no-scrollbar",
					children: classPracticeBanks.map((bank) => {
						const active = activePracticeBank?.id === bank.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								setSelectedPracticeSubjectSlug(bank.subjectSlug);
								setPracticeSearch("");
							},
							className: `shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold border transition-all ${active ? "bg-pink-500 border-pink-500 text-white shadow-sm" : "bg-white dark:bg-slate-900 border-pink-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-pink-300"}`,
							children: [
								bank.subjectTitle,
								" (",
								bank.record.questions.length,
								")"
							]
						}, bank.id);
					})
				}), activePracticeBank ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-3 shadow-sm space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: practiceSearch,
									onChange: (e) => setPracticeSearch(e.target.value),
									placeholder: `Search ${activePracticeBank.subjectTitle} topic or question...`,
									"aria-label": `Search ${activePracticeBank.title}`,
									className: "w-full rounded-xl bg-pink-50/50 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 pl-9 pr-8 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-pink-500"
								}),
								practiceSearch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Clear search",
									onClick: () => setPracticeSearch(""),
									className: "absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-600",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setOpenedItem(activePracticeBank);
								},
								className: "flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-xs font-extrabold text-white shadow-sm active:scale-[0.98]",
								children: "Open Full Study Reader (Quiz / EN–اردو)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleToggleSaveItem(activePracticeBank),
								"aria-pressed": isPaperSavedInList(savedEntries, activePracticeBank.id),
								className: `shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all ${isPaperSavedInList(savedEntries, activePracticeBank.id) ? "bg-pink-500 border-pink-500 text-white shadow-sm" : "bg-pink-50 dark:bg-slate-800 border-pink-200 dark:border-pink-500/35 text-pink-600 dark:text-pink-300"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, {
									className: "w-3.5 h-3.5",
									fill: isPaperSavedInList(savedEntries, activePracticeBank.id) ? "currentColor" : "none"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isPaperSavedInList(savedEntries, activePracticeBank.id) ? "Saved" : "Save" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tabular-nums",
								children: [visiblePracticeQuestions.length, " Questions & Answers"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-pink-600 dark:text-pink-400",
								children: "Separately labelled practice bank"
							})]
						})
					]
				}), visiblePracticeQuestions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-6 text-center text-xs font-bold text-slate-500",
					children: "No practice questions match your search."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: visiblePracticeQuestions.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlinePracticeQACard, { question: q }, q.id))
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-6 text-center text-xs font-bold text-slate-500",
					children: "No practice questions available for this class yet."
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-3 shadow-sm space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar",
							children: CATEGORY_FILTER_OPTIONS.filter((opt) => opt.id === "all" ? true : categoryCounts[opt.id] > 0 || selectedCategoryBucket === opt.id).map((opt) => {
								const active = selectedCategoryBucket === opt.id;
								const count = opt.id === "all" ? categoryCounts.all : categoryCounts[opt.id];
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setSelectedCategoryBucket(opt.id);
									},
									className: `shrink-0 px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition-all tabular-nums ${active ? "bg-pink-500 border-pink-500 text-white shadow-sm" : "bg-pink-50/70 dark:bg-slate-800 border-pink-100 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
									children: [
										opt.label,
										" (",
										count,
										")"
									]
								}, opt.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: classSearch,
									onChange: (e) => setClassSearch(e.target.value),
									placeholder: `Search ${selectedClass.label} by subject, board, or year...`,
									"aria-label": `Search ${selectedClass.label} papers`,
									className: "w-full rounded-xl bg-pink-50/50 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 pl-9 pr-8 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-pink-500"
								}),
								classSearch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Clear search",
									onClick: () => setClassSearch(""),
									className: "absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-600",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 min-[360px]:grid-cols-2 gap-2",
							children: [selectedClass.boards.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-1",
									children: "Board"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Select Board",
									value: activeBoard.id,
									onChange: (e) => {
										soundService.playClick();
										setSelectedBoardId(e.target.value);
										setSelectedSubjectSlug("all");
										setSelectedCategoryBucket("all");
									},
									className: "w-full rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 px-2.5 py-2 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-pink-500",
									children: selectedClass.boards.map((board) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: board.id,
										children: board.name
									}, board.id))
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-1",
								children: "Authority"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 px-2.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 truncate",
								children: selectedClass.authoritySummary
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-1",
									children: "Year"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Filter by Year",
									value: selectedYear === "all" ? "all" : String(selectedYear),
									onChange: (e) => {
										soundService.playClick();
										setSelectedYear(e.target.value === "all" ? "all" : Number(e.target.value));
									},
									className: "w-full rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 px-2.5 py-2 text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:border-pink-500",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: "all",
										children: [
											"All Years (",
											availableYears[0] ?? 2025,
											"–",
											availableYears[availableYears.length - 1] ?? 2021,
											")"
										]
									}), availableYears.map((year) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: String(year),
										children: year
									}, year))]
								})]
							})]
						}),
						isHsscClass && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block",
									children: "Study Group (HSSC)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setSelectedHsscGroup("all");
											setSelectedSubjectSlug("all");
										},
										className: `shrink-0 px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition-all ${selectedHsscGroup === "all" ? "bg-pink-500 border-pink-500 text-white" : "bg-pink-50 dark:bg-slate-800 border-pink-100 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
										children: "All Groups"
									}), HSSC_GROUPS.map((grp) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setSelectedHsscGroup(grp.id);
											setSelectedSubjectSlug("all");
										},
										className: `shrink-0 px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition-all ${selectedHsscGroup === grp.id ? "bg-pink-500 border-pink-500 text-white" : "bg-white dark:bg-slate-800 border-pink-100 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
										children: grp.shortLabel
									}, grp.id))]
								}),
								activeHsscGroupDef && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] font-semibold text-slate-500 dark:text-slate-400",
									children: activeHsscGroupDef.note
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-1.5 overflow-x-auto pb-1 no-scrollbar",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setSelectedSubjectSlug("all");
								},
								className: `shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold border transition-all ${selectedSubjectSlug === "all" ? "bg-pink-500 border-pink-500 text-white shadow-sm" : "bg-pink-50 dark:bg-slate-800 border-pink-100 dark:border-slate-700 text-slate-700 dark:text-slate-300"}`,
								children: "All Subjects"
							}), availableSubjectsForBoard.map((sub) => {
								const active = selectedSubjectSlug === sub.slug;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setSelectedSubjectSlug(sub.slug);
									},
									className: `shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold border transition-all ${active ? "bg-pink-500 border-pink-500 text-white shadow-sm" : "bg-white dark:bg-slate-800 border-pink-100 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-pink-300"}`,
									children: sub.title
								}, sub.slug);
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between px-1 text-[11px] font-bold text-slate-500 dark:text-slate-400",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "tabular-nums",
						children: [
							filteredClassPapers.length,
							" ",
							filteredClassPapers.length === 1 ? "paper" : "papers"
						]
					}), (selectedCategoryBucket !== "all" || selectedHsscGroup !== "all" || selectedSubjectSlug !== "all" || selectedYear !== "all" || classSearch.trim()) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							soundService.playClick();
							setSelectedCategoryBucket("all");
							setSelectedHsscGroup("all");
							setSelectedSubjectSlug("all");
							setSelectedYear("all");
							setClassSearch("");
						},
						className: "text-pink-600 dark:text-pink-400 font-extrabold",
						children: "Reset filters"
					})]
				}),
				filteredClassPapers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-6 text-center text-xs font-bold text-slate-500 dark:text-slate-300",
					children: "No papers match your current filters."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2.5",
					children: filteredClassPapers.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoardPaperCard, {
						item,
						isSaved: isPaperSavedInList(savedEntries, item.id),
						seniorMode,
						onOpen: () => {
							soundService.playClick();
							setOpenedItem(item);
						},
						onOpenPractice: item.record.questions.length === 0 ? () => openPracticeBankForItem(item) : void 0,
						onToggleSave: () => handleToggleSaveItem(item)
					}, item.id))
				})
			] })]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen w-full bg-gradient-to-b from-pink-50 via-white to-rose-50/70 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-white px-4 pt-4 pb-28 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-pink-500/25 p-4 shadow-sm flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						onBack && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								onBack();
							},
							className: "mb-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-pink-50 dark:bg-slate-800 text-xs font-bold text-pink-600 dark:text-pink-300",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seniorMode ? "واپس" : "Back" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-black tracking-tight text-slate-900 dark:text-white leading-tight",
							children: "BOARD PAST PAPERS"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-slate-600 dark:text-slate-300 mt-1 leading-relaxed",
							children: seniorMode ? "کلاس، بورڈ، مضمون اور سال کے حساب سے پچھلے امتحانی پرچے تلاش کریں۔" : "Find previous examination papers by class, board, subject and year."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-white shadow-md shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PastPapersBookIcon, { className: "w-6 h-6" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-1 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						soundService.playClick();
						setHomeMode("board");
						setStageFilter("all");
					},
					className: `py-2 px-3 rounded-xl text-xs font-extrabold transition-all ${homeMode === "board" ? "bg-pink-500 text-white shadow-sm" : "text-slate-700 dark:text-slate-300"}`,
					children: "Board Exam Classes (6)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						soundService.playClick();
						setHomeMode("practice");
					},
					className: `py-2 px-3 rounded-xl text-xs font-extrabold transition-all ${homeMode === "practice" ? "bg-pink-500 text-white shadow-sm" : "text-slate-700 dark:text-slate-300"}`,
					children: "Practice Q&A (1–12)"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: globalSearch,
							onChange: (e) => setGlobalSearch(e.target.value),
							placeholder: "Search by class, subject, board, or year...",
							"aria-label": "Search past papers",
							className: "w-full rounded-2xl bg-white dark:bg-slate-900 border border-pink-200/80 dark:border-slate-700 pl-10 pr-9 py-2.5 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 shadow-sm focus:outline-none focus:border-pink-500"
						}),
						globalSearch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Clear search",
							onClick: () => setGlobalSearch(""),
							className: "absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-600",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})
					]
				}), homeMode === "board" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1.5 overflow-x-auto pb-1 no-scrollbar",
					children: BOARD_STAGE_FILTERS.map((filter) => {
						const active = stageFilter === filter.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								soundService.playClick();
								setStageFilter(filter.id);
							},
							className: `shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold border transition-all ${active ? "bg-pink-500 border-pink-500 text-white shadow-sm" : "bg-white dark:bg-slate-900 border-pink-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-pink-300"}`,
							children: filter.label
						}, filter.id);
					})
				})]
			}),
			homeMode === "board" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between px-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400",
							children: "Punjab Examination Classes"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] font-bold text-pink-600 dark:text-pink-400 tabular-nums",
							children: [
								filteredBoardClasses.length,
								" ",
								filteredBoardClasses.length === 1 ? "class" : "classes"
							]
						})]
					}),
					filteredBoardClasses.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-6 text-center text-xs font-bold text-slate-500 dark:text-slate-300",
						children: "No exam classes match your search."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-2.5",
						children: filteredBoardClasses.map((cls) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => openClass(cls.classNumber, "official"),
							className: "text-left rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 hover:border-pink-300 dark:hover:border-pink-500/60 p-3.5 shadow-sm transition-all active:scale-[0.98] flex flex-col justify-between gap-2.5 min-h-[108px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 w-full",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-10 h-10 rounded-xl bg-gradient-to-br from-pink-50 to-rose-100 dark:from-pink-950/70 dark:to-rose-900/40 border border-pink-200/80 dark:border-pink-500/30 flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-base font-black text-pink-600 dark:text-pink-300 tabular-nums",
										children: cls.classNumber
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4 text-pink-400 shrink-0" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-[15px] font-black text-slate-900 dark:text-white leading-tight truncate",
										children: seniorMode ? cls.urduLabel : cls.label
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-semibold text-pink-600 dark:text-pink-400 mt-0.5 truncate",
										children: cls.authoritySummary
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-0.5 truncate",
										children: cls.levelLabel
									})
								]
							})]
						}, cls.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-1 pt-1",
						children: [
							"Classes 1–4, 6 & 7 are not official board exam classes. Switch to",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									soundService.playClick();
									setHomeMode("practice");
								},
								className: "text-pink-600 dark:text-pink-400 font-extrabold underline",
								children: "Practice Q&A (1–12)"
							}),
							" ",
							"to study their complete question banks."
						]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between px-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400",
							children: "Non-Board Practice Q&A (Classes 1–4, 6–7)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] font-bold text-pink-600 dark:text-pink-400 tabular-nums",
							children: [filteredPracticeOnlyClasses.length, " classes"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-2.5",
						children: filteredPracticeOnlyClasses.map((cls) => {
							const count = getAllPracticeBanksForClass(cls.classNumber).reduce((sum, b) => sum + b.questionCount, 0);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => openClass(cls.classNumber, "practice"),
								className: "text-left rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 hover:border-pink-300 p-3.5 shadow-sm transition-all active:scale-[0.98] flex flex-col justify-between gap-2 min-h-[100px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between w-full",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-9 h-9 rounded-xl bg-pink-50 dark:bg-slate-800 border border-pink-200/80 dark:border-pink-500/30 flex items-center justify-center",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-black text-pink-600 dark:text-pink-300 tabular-nums",
											children: cls.classNumber
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4 text-pink-400" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-black text-slate-900 dark:text-white truncate",
										children: seniorMode ? cls.urduLabel : cls.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] font-bold text-pink-600 dark:text-pink-400 mt-0.5 tabular-nums",
										children: [
											cls.subjects.length,
											" subjects • ",
											count,
											" Q&A"
										]
									})]
								})]
							}, cls.id);
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between px-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400",
							children: "Exam Classes Practice Q&A (5, 8–12)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] font-bold text-pink-600 dark:text-pink-400 tabular-nums",
							children: [filteredAllPracticeClasses.length, " classes"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-2.5",
						children: filteredAllPracticeClasses.map((cls) => {
							const count = getAllPracticeBanksForClass(cls.classNumber).reduce((sum, b) => sum + b.questionCount, 0);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => openClass(cls.classNumber, "practice"),
								className: "text-left rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 hover:border-pink-300 p-3.5 shadow-sm transition-all active:scale-[0.98] flex flex-col justify-between gap-2 min-h-[100px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between w-full",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "w-9 h-9 rounded-xl bg-pink-50 dark:bg-slate-800 border border-pink-200/80 dark:border-pink-500/30 flex items-center justify-center",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-black text-pink-600 dark:text-pink-300 tabular-nums",
											children: cls.classNumber
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4 text-pink-400" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-black text-slate-900 dark:text-white truncate",
										children: seniorMode ? cls.urduLabel : cls.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[10px] font-bold text-pink-600 dark:text-pink-400 mt-0.5 tabular-nums",
										children: [
											cls.subjects.length,
											" subjects • ",
											count,
											" Q&A"
										]
									})]
								})]
							}, cls.id);
						})
					})]
				})]
			}),
			globalPaperMatches.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2.5 pt-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between px-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400",
						children: "Matching Papers"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[11px] font-bold text-pink-600 dark:text-pink-400 tabular-nums",
						children: [globalPaperMatches.length, " found"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2.5",
					children: globalPaperMatches.slice(0, 20).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoardPaperCard, {
						item,
						isSaved: isPaperSavedInList(savedEntries, item.id),
						seniorMode,
						onOpen: () => {
							soundService.playClick();
							setOpenedItem(item);
						},
						onToggleSave: () => handleToggleSaveItem(item)
					}, item.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoverageChecklistCard, { seniorMode })
		]
	});
};
var BoardPaperCard = ({ item, isSaved, seniorMode, onOpen, onOpenPractice, onToggleSave }) => {
	const statusStyles = item.availabilityLabel === "Verified" ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700/50" : item.availabilityLabel === "Practice Ready" ? "bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/60 dark:text-pink-300 dark:border-pink-700/50" : item.availabilityLabel === "Solved (Review)" || item.availabilityLabel === "Partial" ? "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700/50" : item.availabilityLabel === "Key Only" ? "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-700/50" : item.availabilityLabel === "Official Portal" ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700/50" : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
	const bucketLabel = PAPER_CATEGORY_BUCKET_LABELS[item.categoryBucket];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: `rounded-2xl bg-white dark:bg-slate-900 border p-3.5 shadow-sm transition-all space-y-2.5 ${isSaved ? "border-pink-300 dark:border-pink-500/60" : "border-pink-100 dark:border-slate-800"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-[50px] h-[50px] rounded-2xl bg-gradient-to-br from-pink-50 to-rose-100 dark:from-pink-950/70 dark:to-rose-900/40 border border-pink-200/80 dark:border-pink-500/30 flex flex-col items-center justify-center shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-black text-pink-600 dark:text-pink-300 leading-none tabular-nums",
					children: item.isPracticeBank ? "Q&A" : item.year
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-[9px] font-bold text-rose-500/80 dark:text-pink-200/70 mt-1 uppercase",
					children: ["C", item.classNumber]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-[14px] font-extrabold text-slate-900 dark:text-white leading-snug",
						children: item.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 truncate",
						children: [
							item.classLabel,
							" • ",
							item.subjectTitle,
							" • ",
							item.boardName
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5 mt-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusStyles}`,
								children: item.availabilityLabel
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-extrabold text-pink-600 dark:text-pink-400",
								children: bucketLabel
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums",
								children: [
									"• ",
									item.academicYear,
									item.questionCount > 0 ? ` • ${item.questionCount} Qs` : ""
								]
							})
						]
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2 pt-0.5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onOpen,
					className: "flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:brightness-105 text-xs font-extrabold text-white shadow-sm transition-all active:scale-[0.98]",
					children: item.isPracticeBank ? "Open Practice Q&A" : seniorMode ? "پرچہ کھولیں" : "Open Paper"
				}),
				onOpenPractice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onOpenPractice,
					className: "shrink-0 py-2 px-3 rounded-xl bg-pink-50 dark:bg-slate-800 border border-pink-200 dark:border-pink-500/35 text-xs font-extrabold text-pink-600 dark:text-pink-300 hover:bg-pink-100",
					children: "Practice Q&A"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onToggleSave,
					"aria-pressed": isSaved,
					"aria-label": isSaved ? `Remove ${item.classLabel} ${item.title} from saved papers` : `Save ${item.classLabel} ${item.title}`,
					className: `shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border transition-all active:scale-95 min-w-[74px] ${isSaved ? "bg-pink-500 border-pink-500 text-white shadow-sm" : "bg-pink-50 dark:bg-slate-800 border-pink-200 dark:border-pink-500/35 text-pink-600 dark:text-pink-300 hover:bg-pink-100"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, {
						className: "w-3.5 h-3.5 shrink-0",
						strokeWidth: 2.2,
						fill: isSaved ? "currentColor" : "none"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSaved ? seniorMode ? "محفوظ" : "Saved" : seniorMode ? "محفوظ کریں" : "Save" })]
				})
			]
		})]
	});
};
var InlinePracticeQACard = ({ question }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
	className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-4 space-y-2.5 shadow-sm",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center gap-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "px-2 py-0.5 rounded-lg bg-pink-50 dark:bg-slate-800 text-[10px] font-black text-pink-600 dark:text-pink-300 uppercase",
				children: question.sectionLabel
			}), question.topicTag && question.topicTag.toLowerCase() !== question.sectionLabel.toLowerCase() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-[10px] font-semibold text-slate-400 dark:text-slate-500",
				children: ["• ", question.topicTag]
			})]
		}),
		question.passage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl bg-rose-50/70 dark:bg-slate-950 border border-pink-200/70 dark:border-slate-800 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
				className: "text-pink-600 dark:text-pink-300 block mb-0.5",
				children: "Reading Passage:"
			}), question.passage]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-sm text-slate-900 dark:text-white leading-relaxed",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
				className: "text-pink-600 dark:text-pink-300",
				children: [
					"Question ",
					question.originalQuestionNumber,
					":",
					" "
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: question.questionText })]
		}),
		question.matchingPairs && question.matchingPairs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-xl border border-pink-100 dark:border-slate-800 overflow-hidden",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "bg-pink-50 dark:bg-slate-800 text-pink-700 dark:text-pink-200",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "text-left px-3 py-1.5 font-black",
						children: "Column A"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "text-left px-3 py-1.5 font-black",
						children: "Match (Column B)"
					})] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
					className: "divide-y divide-pink-50 dark:divide-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200",
					children: question.matchingPairs.map((pair, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "px-3 py-1.5 font-bold",
						children: pair.left
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						className: "px-3 py-1.5 font-semibold text-emerald-700 dark:text-emerald-300",
						children: ["→ ", pair.right]
					})] }, idx))
				})]
			})
		}),
		question.options && question.options.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs",
			children: question.options.map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-3 py-1.5 rounded-xl bg-pink-50/40 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-semibold",
				children: opt
			}, opt))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pt-2 border-t border-pink-100 dark:border-slate-800 space-y-1.5 text-xs leading-relaxed",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
				className: "text-emerald-700 dark:text-emerald-300",
				children: "Correct Answer: "
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-bold text-slate-900 dark:text-white",
				children: question.correctAnswer
			})] }), question.completeSolution && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl bg-pink-50/50 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 px-3 py-2 text-[11px] text-slate-700 dark:text-slate-200 whitespace-pre-line",
				children: question.completeSolution
			})]
		})
	]
});
var PastPaperDetailView = ({ paper, meta, userUid = null, seniorMode = false, isSaved, onToggleSave, onOpenPractice, onBack, backLabel = "Back" }) => {
	const isPracticeBank = Boolean(meta?.isPracticeBank) || paper.assessmentType === "practice_paper";
	const [progress, setProgress] = (0, import_react.useState)(() => loadPastPaperProgress(paper.id, userUid));
	const [viewMode, setViewMode] = (0, import_react.useState)(isPracticeBank ? "complete" : "qa");
	const [showExplanations, setShowExplanations] = (0, import_react.useState)(true);
	const [showAnswers, setShowAnswers] = (0, import_react.useState)(true);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [chapterFilter, setChapterFilter] = (0, import_react.useState)("all");
	const [typeFilter, setTypeFilter] = (0, import_react.useState)("all");
	const [priorityFilter, setPriorityFilter] = (0, import_react.useState)("all");
	const [revisionOnly, setRevisionOnly] = (0, import_react.useState)(false);
	const [currentIndex, setCurrentIndex] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		setProgress(loadPastPaperProgress(paper.id, userUid));
		setViewMode(Boolean(meta?.isPracticeBank) || paper.assessmentType === "practice_paper" ? "complete" : "qa");
		setCurrentIndex(0);
		setSearchQuery("");
		setChapterFilter("all");
		setTypeFilter("all");
		setPriorityFilter("all");
		setRevisionOnly(false);
	}, [
		paper.id,
		userUid,
		meta?.isPracticeBank,
		paper.assessmentType
	]);
	const updateProgress = (updater) => {
		setProgress((prev) => {
			const next = updater(prev);
			savePastPaperProgress(paper.id, next, userUid);
			return next;
		});
	};
	const summary = (0, import_react.useMemo)(() => getPastPaperIntegritySummary(paper), [paper]);
	const displayTitle = meta?.displayTitle ?? formatPaperCardTitle(paper);
	const classLabel = meta?.classLabel ?? paper.grade;
	const boardName = meta?.boardName ?? "PECTAA / SBA";
	const categoryLabel = meta?.categoryLabel ?? paper.assessmentTypeLabel;
	const availabilityLabel = meta?.availabilityLabel ?? (paper.availabilityStatus === "verified_complete" ? "Verified" : paper.availabilityStatus === "partial_verified" ? "Partial" : "Not yet available");
	const verifiedQuestions = (0, import_react.useMemo)(() => paper.questions.filter((q) => q.verificationStatus === "verified"), [paper.questions]);
	const availableChapters = (0, import_react.useMemo)(() => {
		const seen = /* @__PURE__ */ new Set();
		const out = [];
		for (const q of paper.questions) {
			const ch = q.chapterName?.trim();
			if (ch && !seen.has(ch)) {
				seen.add(ch);
				out.push(ch);
			}
		}
		return out;
	}, [paper.questions]);
	const availableTypes = (0, import_react.useMemo)(() => {
		const seen = /* @__PURE__ */ new Set();
		const out = [];
		for (const q of paper.questions) if (q.section && !seen.has(q.section)) {
			seen.add(q.section);
			out.push(q.section);
		}
		return out;
	}, [paper.questions]);
	const availablePriorities = (0, import_react.useMemo)(() => {
		const seen = /* @__PURE__ */ new Set();
		const out = [];
		for (const q of paper.questions) if (q.priority && !seen.has(q.priority)) {
			seen.add(q.priority);
			out.push(q.priority);
		}
		return out;
	}, [paper.questions]);
	const filteredQuestions = (0, import_react.useMemo)(() => {
		const base = viewMode === "practice" ? verifiedQuestions : paper.questions;
		const trimmed = searchQuery.trim().toLowerCase();
		return base.filter((q) => {
			if (revisionOnly && !progress.revisionQuestionIds.includes(q.id)) return false;
			if (chapterFilter !== "all" && q.chapterName !== chapterFilter) return false;
			if (typeFilter !== "all" && q.section !== typeFilter) return false;
			if (priorityFilter !== "all" && q.priority !== priorityFilter) return false;
			if (!trimmed) return true;
			return q.originalQuestionNumber.toLowerCase().includes(trimmed) || q.questionText.toLowerCase().includes(trimmed) || q.sectionLabel.toLowerCase().includes(trimmed) || (q.chapterName ?? "").toLowerCase().includes(trimmed) || (q.topicTag ?? "").toLowerCase().includes(trimmed) || q.englishExplanation.toLowerCase().includes(trimmed) || q.urduExplanation.toLowerCase().includes(trimmed);
		});
	}, [
		paper.questions,
		verifiedQuestions,
		viewMode,
		searchQuery,
		chapterFilter,
		typeFilter,
		priorityFilter,
		revisionOnly,
		progress.revisionQuestionIds
	]);
	const safeIndex = Math.max(0, Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1)));
	const activeQuestion = filteredQuestions[safeIndex] ?? null;
	const completionPct = summary.extractedCount > 0 ? Math.round(progress.completedQuestionIds.length / summary.extractedCount * 100) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen w-full bg-gradient-to-b from-pink-50 via-white to-rose-50/70 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-white px-4 pt-4 pb-28 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-pink-500/25 p-4 shadow-sm space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onBack,
						className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-50 dark:bg-slate-800 hover:bg-pink-100 text-xs font-extrabold text-pink-600 dark:text-pink-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: backLabel })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onToggleSave,
						"aria-pressed": isSaved,
						"aria-label": isSaved ? `Remove ${displayTitle} from saved papers` : `Save ${displayTitle}`,
						className: `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all active:scale-95 ${isSaved ? "bg-pink-500 border-pink-500 text-white shadow-sm" : "bg-pink-50 dark:bg-slate-800 border-pink-200 dark:border-pink-500/35 text-pink-600 dark:text-pink-300 hover:bg-pink-100"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, {
							className: "w-3.5 h-3.5",
							strokeWidth: 2.2,
							fill: isSaved ? "currentColor" : "none"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSaved ? seniorMode ? "محفوظ" : "Saved" : seniorMode ? "محفوظ کریں" : "Save" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] font-extrabold tracking-wider text-pink-600 dark:text-pink-400 uppercase",
						children: [
							classLabel,
							" • ",
							boardName,
							" • ",
							paper.year
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 mt-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-xl font-black text-slate-900 dark:text-white leading-tight",
							children: displayTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 border ${paper.availabilityStatus === "verified_complete" ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300" : availabilityLabel === "Solved (Review)" || availabilityLabel === "Partial" ? "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700/50" : availabilityLabel === "Official Portal" ? "bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/60 dark:text-pink-300" : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"}`,
							children: availabilityLabel
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 dark:text-slate-400 mt-1",
						children: categoryLabel
					})
				] }),
				summary.extractedCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Paper Completion Progress" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tabular-nums",
							children: [
								progress.completedQuestionIds.length,
								" / ",
								summary.extractedCount,
								" (",
								completionPct,
								"%)"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-2 rounded-full bg-pink-100 dark:bg-slate-800 overflow-hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-500 transition-all",
							style: { width: `${completionPct}%` }
						})
					})]
				})
			]
		}), paper.questions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-4 shadow-sm space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-extrabold text-slate-900 dark:text-white",
					children: availabilityLabel === "Official Portal" ? `${displayTitle} — Official Portal` : "Official paper not publicly available"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-600 dark:text-slate-300 mt-1",
					children: availabilityLabel === "Official Portal" ? "Official sample paper is hosted on the board portal." : "Use the separately labelled Practice Q&A bank to study right away."
				})] }), onOpenPractice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenPractice,
					className: "w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-xs font-extrabold text-white shadow-sm active:scale-[0.98]",
					children: [
						"Open ",
						classLabel,
						" ",
						paper.subject,
						" Practice Q&A"
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 px-4 py-3 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
					className: "cursor-pointer text-xs font-extrabold text-slate-600 dark:text-slate-300 flex items-center gap-2 list-none",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-3.5 h-3.5 text-pink-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Source & Status Details" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-3 mt-2 border-t border-pink-50 dark:border-slate-800 space-y-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed",
						children: paper.missingPagesNotice
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-pink-50 dark:divide-slate-800",
						children: paper.inspectedSources.map((src) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-2 first:pt-0 last:pb-0 space-y-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-bold text-slate-900 dark:text-white",
									children: src.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: src.url,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "text-[11px] font-bold text-pink-600 dark:text-pink-400 inline-flex items-center gap-1 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-semibold text-rose-600 dark:text-pink-300",
								children: src.inspectedStatus
							})]
						}, `${paper.id}-${src.name}`))
					})]
				})]
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
					className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 px-4 py-3 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
						className: "cursor-pointer text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-2 list-none",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-3.5 h-3.5 text-pink-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Paper Information & Source Record" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-3 mt-2 border-t border-pink-50 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px]",
						children: [[
							{
								k: "Class",
								v: classLabel
							},
							{
								k: "Board / Authority",
								v: boardName
							},
							{
								k: "Subject",
								v: paper.subject
							},
							{
								k: "Academic Year",
								v: meta?.academicYear ?? paper.academicYear ?? `${paper.year - 1}–${paper.year}`
							},
							{
								k: "Exam Year",
								v: String(paper.year)
							},
							{
								k: "Examination Type",
								v: meta?.examinationType ?? paper.examinationType ?? categoryLabel
							},
							{
								k: "Paper Type",
								v: meta?.paperType ?? paper.paperType ?? "Combined Objective & Subjective"
							},
							{
								k: "Question Count",
								v: String(paper.questions.length)
							},
							{
								k: "Availability",
								v: availabilityLabel
							},
							{
								k: "Verification",
								v: meta?.answerVerificationStatus ?? paper.answerKeyStatus
							}
						].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-pink-50/40 dark:bg-slate-950 px-2.5 py-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[9px] font-bold uppercase text-slate-400",
								children: row.k
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-bold text-slate-800 dark:text-slate-100 leading-snug",
								children: row.v
							})]
						}, row.k)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "col-span-2 rounded-xl bg-pink-50/40 dark:bg-slate-950 px-2.5 py-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[9px] font-bold uppercase text-slate-400",
								children: "Original Source"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-semibold text-slate-700 dark:text-slate-200 leading-snug",
								children: paper.originalSource
							})]
						})]
					})]
				}),
				isPracticeBank ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-pink-50/70 dark:bg-slate-900 border border-pink-200/80 dark:border-pink-500/30 px-3.5 py-2.5 flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-extrabold text-pink-700 dark:text-pink-300",
						children: "Practice Material • Not an Official Past Paper"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[11px] font-black text-slate-700 dark:text-slate-200 tabular-nums",
						children: [paper.questions.length, " Q&A"]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-3.5 shadow-sm space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200",
								children: "Completeness Report"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-[10px] font-black px-2 py-0.5 rounded-full border ${summary.statusLabel === "COMPLETE & SOLVED" ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300"}`,
								children: summary.statusLabel
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-4 sm:grid-cols-6 gap-1.5 text-center",
							children: [
								{
									label: "Original",
									value: summary.totalOriginalQuestions ?? "—"
								},
								{
									label: "Transcribed",
									value: summary.transcribedCount
								},
								{
									label: "MCQs",
									value: summary.totalMcqs
								},
								{
									label: "Short",
									value: summary.totalShortQuestions
								},
								{
									label: "Long",
									value: summary.totalLongQuestions
								},
								{
									label: "Numerical",
									value: summary.totalNumericalQuestions
								},
								{
									label: "Sub-Qs",
									value: summary.totalSubQuestions
								},
								{
									label: "Answered",
									value: summary.answeredCount
								},
								{
									label: "Verified",
									value: summary.verifiedCount
								},
								{
									label: "Review",
									value: summary.pendingReviewCount
								},
								{
									label: "Missing",
									value: summary.missingOrUnreadableCount
								}
							].map((tile) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 px-1.5 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-sm font-black text-slate-900 dark:text-white tabular-nums leading-none",
									children: tile.value
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[9px] font-bold text-slate-500 dark:text-slate-400 mt-1 leading-tight",
									children: tile.label
								})]
							}, tile.label))
						}),
						paper.missingPagesNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed",
							children: paper.missingPagesNotice
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-3 space-y-3 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-1.5 text-[11px] font-extrabold",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setViewMode("complete");
										setCurrentIndex(0);
									},
									className: `px-2 py-2 rounded-xl transition-all ${viewMode === "complete" ? "bg-pink-500 text-white shadow-sm" : "bg-pink-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300"}`,
									children: "All Qs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setViewMode("qa");
										setCurrentIndex(0);
									},
									className: `px-2 py-2 rounded-xl transition-all ${viewMode === "qa" ? "bg-pink-500 text-white shadow-sm" : "bg-pink-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300"}`,
									children: "Q & A"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										setViewMode("practice");
										setCurrentIndex(0);
									},
									className: `px-2 py-2 rounded-xl transition-all flex items-center justify-center gap-1 ${viewMode === "practice" ? "bg-pink-500 text-white shadow-sm" : "bg-pink-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300"}`,
									children: [verifiedQuestions.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Practice" })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: searchQuery,
								onChange: (e) => {
									setSearchQuery(e.target.value);
									setCurrentIndex(0);
								},
								placeholder: "Search question, chapter or topic...",
								"aria-label": "Search Question",
								className: "w-full rounded-xl bg-pink-50/50 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-pink-500"
							})]
						}),
						(availableChapters.length > 0 || availableTypes.length > 1 || availablePriorities.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px]",
							children: [
								availableChapters.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Filter by chapter",
									value: chapterFilter,
									onChange: (e) => {
										setChapterFilter(e.target.value);
										setCurrentIndex(0);
									},
									className: "rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 px-2.5 py-1.5 font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-pink-500",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: "all",
										children: [
											"All Chapters (",
											availableChapters.length,
											")"
										]
									}), availableChapters.map((ch) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: ch,
										children: ch
									}, ch))]
								}),
								availableTypes.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Filter by question type",
									value: typeFilter,
									onChange: (e) => {
										setTypeFilter(e.target.value);
										setCurrentIndex(0);
									},
									className: "rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 px-2.5 py-1.5 font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-pink-500",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "All Question Types"
									}), availableTypes.map((sec) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: sec,
										children: sec.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase())
									}, sec))]
								}),
								availablePriorities.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": "Filter by priority",
									value: priorityFilter,
									onChange: (e) => {
										setPriorityFilter(e.target.value);
										setCurrentIndex(0);
									},
									className: "rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-200/80 dark:border-slate-700 px-2.5 py-1.5 font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-pink-500",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "all",
										children: "All Priorities"
									}), availablePriorities.map((pr) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: pr,
										children: [pr, " Priority"]
									}, pr))]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2 text-[11px]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setShowAnswers((prev) => !prev);
										},
										className: "px-2.5 py-1.5 rounded-xl bg-pink-50 dark:bg-slate-800 text-pink-700 dark:text-slate-200 font-bold flex items-center gap-1.5",
										children: [showAnswers ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showAnswers ? "Hide Answers" : "Show Answers" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setShowExplanations((prev) => !prev);
										},
										className: "px-2.5 py-1.5 rounded-xl bg-pink-50 dark:bg-slate-800 text-pink-700 dark:text-slate-200 font-bold flex items-center gap-1.5",
										children: [showExplanations ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: showExplanations ? "Hide Steps" : "Show Steps" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											soundService.playClick();
											setRevisionOnly((prev) => !prev);
											setCurrentIndex(0);
										},
										className: `px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1 ${revisionOnly ? "bg-pink-500 text-white" : "bg-pink-50 dark:bg-slate-800 text-pink-700 dark:text-slate-300"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"Revision (",
											progress.revisionQuestionIds.length,
											")"
										] })]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "inline-flex rounded-xl bg-pink-50 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 p-0.5 font-bold",
								children: [
									"en",
									"ur",
									"both"
								].map((lang) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										soundService.playClick();
										updateProgress((prev) => ({
											...prev,
											preferredLanguage: lang
										}));
									},
									className: `px-2 py-1 rounded-lg transition-all ${progress.preferredLanguage === lang ? "bg-pink-500 text-white" : "text-slate-500 dark:text-slate-400"}`,
									children: lang === "en" ? "EN" : lang === "ur" ? "اردو" : "Both"
								}, lang))
							})]
						})
					]
				}),
				filteredQuestions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-6 text-center text-xs font-bold text-slate-500 dark:text-slate-300",
					children: "No questions match your filter."
				}) : viewMode === "complete" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-3",
					children: filteredQuestions.map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionCard, {
						question: q,
						isPractice: false,
						showAnswers,
						showExplanations,
						language: progress.preferredLanguage,
						isMarkedForRevision: progress.revisionQuestionIds.includes(q.id),
						isCompleted: progress.completedQuestionIds.includes(q.id),
						selectedPracticeAnswer: progress.practiceSelections[q.id],
						onToggleRevision: () => {
							soundService.playClick();
							updateProgress((prev) => ({
								...prev,
								revisionQuestionIds: toggleQuestionIdInList(prev.revisionQuestionIds, q.id)
							}));
						},
						onToggleComplete: () => {
							soundService.playClick();
							updateProgress((prev) => ({
								...prev,
								completedQuestionIds: toggleQuestionIdInList(prev.completedQuestionIds, q.id)
							}));
						},
						onSelectPracticeAnswer: (ans) => {
							soundService.playClick();
							updateProgress((prev) => ({
								...prev,
								practiceSelections: {
									...prev.practiceSelections,
									[q.id]: ans
								}
							}));
						}
					}, q.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3",
					children: [activeQuestion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionCard, {
						question: activeQuestion,
						isPractice: viewMode === "practice",
						showAnswers,
						showExplanations,
						language: progress.preferredLanguage,
						isMarkedForRevision: progress.revisionQuestionIds.includes(activeQuestion.id),
						isCompleted: progress.completedQuestionIds.includes(activeQuestion.id),
						selectedPracticeAnswer: progress.practiceSelections[activeQuestion.id],
						onToggleRevision: () => {
							soundService.playClick();
							updateProgress((prev) => ({
								...prev,
								revisionQuestionIds: toggleQuestionIdInList(prev.revisionQuestionIds, activeQuestion.id)
							}));
						},
						onToggleComplete: () => {
							soundService.playClick();
							updateProgress((prev) => ({
								...prev,
								completedQuestionIds: toggleQuestionIdInList(prev.completedQuestionIds, activeQuestion.id)
							}));
						},
						onSelectPracticeAnswer: (ans) => {
							soundService.playClick();
							updateProgress((prev) => ({
								...prev,
								practiceSelections: {
									...prev.practiceSelections,
									[activeQuestion.id]: ans
								}
							}));
						}
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 pt-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: safeIndex <= 0,
								onClick: () => setCurrentIndex(Math.max(0, safeIndex - 1)),
								className: "px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-pink-200 dark:border-slate-700 disabled:opacity-40 text-xs font-extrabold text-pink-600 dark:text-white flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Previous" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums",
								children: [
									safeIndex + 1,
									" / ",
									filteredQuestions.length
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: safeIndex >= filteredQuestions.length - 1,
								onClick: () => setCurrentIndex(Math.min(filteredQuestions.length - 1, safeIndex + 1)),
								className: "px-3.5 py-2 rounded-xl bg-pink-500 hover:bg-pink-600 disabled:opacity-40 text-xs font-extrabold text-white flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Next" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })]
							})
						]
					})]
				})
			]
		})]
	});
};
var QuestionCard = ({ question, isPractice, showAnswers, showExplanations, language, isMarkedForRevision, isCompleted, selectedPracticeAnswer, onToggleRevision, onToggleComplete, onSelectPracticeAnswer }) => {
	const showAnswerNow = showAnswers && (!isPractice || Boolean(selectedPracticeAnswer));
	const isVerified = question.verificationStatus === "verified";
	const verificationBadgeText = question.verificationDetail ?? (isVerified ? "Independently Solved and Checked" : "Requires Expert Review");
	const mcqParsed = question.section === "mcq" && question.options?.length ? parseMcqCorrectOption(question.correctAnswer) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-2xl bg-white dark:bg-slate-900 border border-pink-100 dark:border-slate-800 p-4 space-y-3 shadow-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "px-2 py-0.5 rounded-lg bg-pink-50 dark:bg-slate-800 text-[10px] font-black text-pink-600 dark:text-pink-300 uppercase",
							children: question.sectionLabel
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `px-2 py-0.5 rounded-lg border text-[10px] font-extrabold ${isVerified ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-700/50 text-emerald-700 dark:text-emerald-300" : "bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-700/50 text-amber-800 dark:text-amber-300"}`,
							children: verificationBadgeText
						}),
						question.priority && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `px-2 py-0.5 rounded-lg border text-[10px] font-black uppercase ${question.priority === "High" ? "bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-700/50 text-rose-700 dark:text-rose-300" : question.priority === "Important" ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-700/50 text-indigo-700 dark:text-indigo-300" : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"}`,
							children: question.priority
						}),
						typeof question.marks === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] font-bold text-slate-500 dark:text-slate-400",
							children: [
								question.marks,
								" mark",
								question.marks === 1 ? "" : "s"
							]
						}),
						question.sourcePageRef && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] font-semibold text-slate-400 dark:text-slate-500",
							children: ["• ", question.sourcePageRef]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onToggleRevision,
						className: `px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${isMarkedForRevision ? "bg-pink-500 text-white" : "bg-pink-50 dark:bg-slate-800 text-pink-600 dark:text-slate-300"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, {
							className: "w-3 h-3",
							fill: isMarkedForRevision ? "currentColor" : "none"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isMarkedForRevision ? "Saved" : "Revision" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onToggleComplete,
						className: `px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${isCompleted ? "bg-emerald-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isCompleted ? "Done" : "Mark Done" })]
					})]
				})]
			}),
			(question.chapterName || question.topicTag) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-bold text-slate-500 dark:text-slate-400",
				children: [
					question.chapterName && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-pink-700 dark:text-pink-300",
						children: question.chapterName
					}),
					question.chapterName && question.topicTag && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "•" }),
					question.topicTag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Topic: ", question.topicTag] })
				]
			}),
			question.passage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl bg-rose-50/70 dark:bg-slate-950 border border-pink-200/70 dark:border-slate-800 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					className: "text-pink-600 dark:text-pink-300 block mb-0.5",
					children: "Reading Passage:"
				}), question.passage]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-sm text-slate-900 dark:text-white leading-relaxed",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
					className: "text-pink-600 dark:text-pink-300",
					children: [
						"Question ",
						question.originalQuestionNumber,
						":",
						" "
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: question.questionText })]
			}),
			question.matchingPairs && question.matchingPairs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-pink-100 dark:border-slate-800 overflow-hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-pink-50 dark:bg-slate-800 text-pink-700 dark:text-pink-200",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "text-left px-3 py-1.5 font-black",
							children: "Column A"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "text-left px-3 py-1.5 font-black",
							children: "Match (Column B)"
						})] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y divide-pink-50 dark:divide-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200",
						children: question.matchingPairs.map((pair, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-1.5 font-bold",
							children: pair.left
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							className: "px-3 py-1.5 font-semibold text-emerald-700 dark:text-emerald-300",
							children: ["→ ", pair.right]
						})] }, idx))
					})]
				})
			}),
			question.diagramId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScienceDiagram, { diagramId: question.diagramId }),
			question.diagramNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl bg-pink-50/50 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 px-3 py-2 text-xs text-slate-600 dark:text-slate-300",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					className: "text-slate-900 dark:text-slate-100",
					children: "Diagram: "
				}), question.diagramNote]
			}),
			question.tableData && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-xl border border-pink-100 dark:border-slate-800",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-xs text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-pink-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: question.tableData.headers.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 font-black",
							children: h
						}, h)) })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "bg-white dark:bg-slate-950 divide-y divide-pink-50 dark:divide-slate-800 text-slate-700 dark:text-slate-200",
						children: question.tableData.rows.map((row, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: row.map((cell, cIdx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2",
							children: cell
						}, cIdx)) }, idx))
					})]
				})
			}),
			question.options && question.options.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs",
				children: question.options.map((opt) => {
					return isPractice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onSelectPracticeAnswer(opt),
						className: `text-left px-3 py-2 rounded-xl border transition-all font-semibold ${selectedPracticeAnswer === opt ? "bg-pink-500 border-pink-500 text-white" : "bg-pink-50/40 dark:bg-slate-950 border-pink-100 dark:border-slate-800 text-slate-800 dark:text-slate-200"}`,
						children: opt
					}, opt) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-3 py-2 rounded-xl bg-pink-50/40 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-semibold",
						children: opt
					}, opt);
				})
			}),
			showAnswerNow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2.5 pt-2 border-t border-pink-100 dark:border-slate-800",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs leading-relaxed space-y-0.5",
						children: [mcqParsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
							className: isVerified ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300",
							children: ["Correct Option:", " "]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-black text-slate-900 dark:text-white",
							children: mcqParsed.letter
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
							className: isVerified ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300",
							children: ["Correct Answer:", " "]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-bold text-slate-900 dark:text-white",
							children: mcqParsed ? mcqParsed.text : question.correctAnswer
						})] })]
					}),
					question.answerKeyDiscrepancyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700/50 px-3 py-2 text-[11px] font-semibold text-amber-900 dark:text-amber-200 leading-relaxed",
						children: ["Source Note: ", question.answerKeyDiscrepancyNote]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-pink-50/60 dark:bg-slate-950 border border-pink-100 dark:border-slate-800 p-3 text-xs text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-pink-700 dark:text-sky-300 block mb-1",
							children: "Complete Solution:"
						}), question.completeSolution]
					}),
					showExplanations && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-slate-50 dark:bg-indigo-950/45 border border-slate-200/80 dark:border-indigo-500/30 p-3 space-y-2 text-xs leading-relaxed",
						children: [(language === "en" || language === "both") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-slate-700 dark:text-slate-100",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-slate-900 dark:text-indigo-300 block mb-0.5",
								children: "Easy Explanation:"
							}), question.englishExplanation]
						}), (language === "ur" || language === "both") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							dir: "rtl",
							className: "text-right text-slate-700 dark:text-slate-100 font-medium",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-slate-900 dark:text-indigo-300 block mb-0.5",
								children: "آسان وضاحت:"
							}), question.urduExplanation]
						})]
					})
				]
			})
		]
	});
};
export { PastPaperDetailView, PastPapersScreen, syncSavedPapersFromCloud as a, subscribeSavedPapers as i, loadSavedPapers as n, toggleSavedPaper as o, removeSavedPaper as r, isPaperSavedInList as t };
