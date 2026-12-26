import { a as __toESM } from "./rolldown-runtime-DQp2zzRu.js";
import { i as require_react } from "./vendor-react-DNsTRQHd.js";
import { en as adMobManager } from "./index-C-t0lOK-.js";
// src/components/AdMobInterstitialModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var AdMobInterstitialModal = ({ isOpen, onClose, userEmail = null }) => {
	const closedRef = (0, import_react.useRef)(false);
	const onCloseRef = (0, import_react.useRef)(onClose);
	onCloseRef.current = onClose;
	(0, import_react.useEffect)(() => {
		if (!isOpen) {
			closedRef.current = false;
			return;
		}
		let cancelled = false;
		const launch = async () => {
			if (!adMobManager.canShowInterstitial(userEmail)) {
				if (!closedRef.current) {
					closedRef.current = true;
					onCloseRef.current();
				}
				return;
			}
			const nativeRes = await adMobManager.showNativeInterstitial(userEmail);
			if (cancelled) return;
			if (nativeRes.nativeHandled) {
				if (!closedRef.current) {
					closedRef.current = true;
					onCloseRef.current();
				}
				return;
			}
			if (nativeRes.errorCode === "COOLDOWN_OR_EXEMPT" || nativeRes.errorCode === "ALREADY_IN_PROGRESS" || nativeRes.errorCode === "UNCONFIGURED_UNIT_ID" || nativeRes.errorCode === "EXTERNAL_WRAPPER_MANAGED") {
				if (!closedRef.current) {
					closedRef.current = true;
					onCloseRef.current();
				}
				return;
			}
			adMobManager.recordAdRequest("interstitial");
			if (adMobManager.getSdkStatus() === "offline") adMobManager.recordAdError("interstitial", "LOAD_ERROR", "Device offline — interstitial skipped.", {
				errorCode: "OFFLINE",
				errorDomain: "joyearn.network"
			});
			else adMobManager.recordAdError("interstitial", "NO_FILL", nativeRes.error || "Web preview active — native Android AdMob SDK not attached.", {
				errorCode: "WEB_PREVIEW_NO_SDK",
				errorDomain: "joyearn.environment"
			});
			if (!closedRef.current) {
				closedRef.current = true;
				onCloseRef.current();
			}
		};
		launch();
		return () => {
			cancelled = true;
			adMobManager.setIsAdShowing(false);
		};
	}, [isOpen, userEmail]);
	return null;
};
export { AdMobInterstitialModal };
