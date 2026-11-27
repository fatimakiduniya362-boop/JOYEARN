import { useEffect, useState } from 'react';

export type MotionPreferenceMode = 'system' | 'reduce' | 'full';

const STORAGE_KEY = 'joyearn_motion_preference_v1';
const EVENT_NAME = 'joyearn_motion_preference_changed';

export function getStoredMotionPreference(): MotionPreferenceMode {
  if (typeof window === 'undefined') return 'system';
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'reduce' || raw === 'full' || raw === 'system') return raw;
  } catch {}
  return 'system';
}

export function setStoredMotionPreference(mode: MotionPreferenceMode): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, mode);
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: mode }));
  } catch {}
}

export function getSystemPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function useMotionPreferences() {
  const [preference, setPreferenceState] = useState<MotionPreferenceMode>(() => getStoredMotionPreference());
  const [systemReduced, setSystemReduced] = useState<boolean>(() => getSystemPrefersReducedMotion());
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mq = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

    const onMqChange = (e: MediaQueryListEvent) => setSystemReduced(Boolean(e.matches));
    const onPrefEvent = (e: Event) => {
      const detail = (e as CustomEvent<MotionPreferenceMode>).detail;
      if (detail === 'system' || detail === 'reduce' || detail === 'full') {
        setPreferenceState(detail);
      }
    };
    const onVisibilityChange = () => {
      if (typeof document !== 'undefined') {
        setIsTabHidden(document.visibilityState === 'hidden');
      }
    };

    if (mq && typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onMqChange);
    }
    window.addEventListener(EVENT_NAME, onPrefEvent);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibilityChange);
    }

    return () => {
      if (mq && typeof mq.removeEventListener === 'function') {
        mq.removeEventListener('change', onMqChange);
      }
      window.removeEventListener(EVENT_NAME, onPrefEvent);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
    };
  }, []);

  const reducedMotion =
    preference === 'reduce' || (preference === 'system' && systemReduced) || isTabHidden;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.toggle('reduced-motion', preference === 'reduce' || (preference === 'system' && systemReduced));
    root.classList.toggle('tab-hidden', isTabHidden);
  }, [preference, systemReduced, isTabHidden]);

  const setPreference = (mode: MotionPreferenceMode) => {
    setPreferenceState(mode);
    setStoredMotionPreference(mode);
  };

  return {
    preference,
    systemReduced,
    isTabHidden,
    reducedMotion,
    setPreference,
  };
}
