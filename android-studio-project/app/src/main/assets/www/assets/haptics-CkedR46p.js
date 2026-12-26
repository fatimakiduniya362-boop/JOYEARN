// src/services/haptics.ts
var HapticService = class {
	constructor() {
		this.isEnabled = true;
		if (typeof window !== "undefined") {
			const stored = localStorage.getItem("joyearn_haptic_disabled");
			this.isEnabled = stored !== "true";
		}
	}
	isSupported() {
		return typeof window !== "undefined" && "navigator" in window && typeof navigator.vibrate === "function";
	}
	getEnabled() {
		return this.isEnabled;
	}
	setEnabled(enabled) {
		this.isEnabled = enabled;
		if (typeof window !== "undefined") localStorage.setItem("joyearn_haptic_disabled", String(!enabled));
	}
	/**
	* Raw vibration trigger
	*/
	vibrate(pattern) {
		if (!this.isEnabled || !this.isSupported()) return false;
		try {
			return navigator.vibrate(pattern);
		} catch {
			return false;
		}
	}
	/**
	* Ultra-subtle click for list selection (10ms)
	*/
	selection() {
		return this.vibrate(10);
	}
	/**
	* Light tactile tap for Play, Download, navigation buttons (16ms)
	*/
	light() {
		return this.vibrate(16);
	}
	/**
	* Medium bump for card clicks, filter pills, drawer toggles (36ms)
	*/
	medium() {
		return this.vibrate(36);
	}
	/**
	* Heavy feedback for primary actions, claiming bonuses (60ms)
	*/
	heavy() {
		return this.vibrate(60);
	}
	/**
	* Dual rhythmic pulse on milestone or task completion ([25, 40, 45]ms)
	*/
	success() {
		return this.vibrate([
			25,
			40,
			45
		]);
	}
	/**
	* Warning vibration pattern on validation errors ([45, 30, 45]ms)
	*/
	warning() {
		return this.vibrate([
			45,
			30,
			45
		]);
	}
	/**
	* Generalized trigger by type
	*/
	trigger(type = "light") {
		switch (type) {
			case "light": return this.light();
			case "medium": return this.medium();
			case "heavy": return this.heavy();
			case "success": return this.success();
			case "warning": return this.warning();
			case "selection": return this.selection();
			default: return this.light();
		}
	}
};
var hapticService = new HapticService();
export { hapticService as t };
