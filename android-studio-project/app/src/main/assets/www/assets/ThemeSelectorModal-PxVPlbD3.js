import "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react, t as require_jsx_runtime } from "./vendor-react-DNsTRQHd.js";
import { T as THEMES } from "./data-content-Bg0Fh9HE.js";
import { Vn as Check } from "./vendor-ui-JvhZ-o4O.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var ThemeSelectorModal = ({ currentTheme, onSelectTheme, onClose }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white rounded-3xl w-full max-w-md max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border-4 border-pink-300",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 p-4 text-white flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-extrabold text-lg flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "🎨" }), " Choose Your Happy Theme"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-pink-100",
					children: "14 Lightweight, luxury & battery-friendly color styles"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: onClose,
					className: "w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white font-bold",
					children: "✕"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-2.5",
				children: THEMES.map((th) => {
					const isSelected = th.id === currentTheme;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => {
							onSelectTheme(th.id);
							onClose();
						},
						className: `p-3 rounded-2xl border-2 text-left transition-all tap-bounce relative overflow-hidden flex flex-col justify-between ${isSelected ? "border-pink-500 bg-pink-50/80 shadow-md ring-2 ring-pink-300" : "border-gray-200 bg-white hover:border-pink-300"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex justify-between items-start",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-2xl",
								children: th.emoji
							}), isSelected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-5 h-5 rounded-full bg-pink-500 text-white flex items-center justify-center text-xs",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3 stroke-[3]" })
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block mt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block font-bold text-xs text-gray-900",
								children: th.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex gap-1 text-[10px] mt-1 opacity-70",
								children: th.ambientEmoji.slice(0, 3).map((e, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: e }, idx))
							})]
						})]
					}, th.id);
				})
			})]
		})
	});
};
export { ThemeSelectorModal };
