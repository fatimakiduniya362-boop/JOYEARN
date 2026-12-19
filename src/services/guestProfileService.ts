/**
 * Lightweight local display preferences for Profile customization.
 *
 * Security boundary:
 * - This module stores ONLY user-editable presentation fields (display name, bio,
 *   avatar preview URL) for instant UX before/between backend syncs.
 * - It is NEVER used as proof of identity or backend authorization. All backend
 *   writes, ownership checks, and media uploads require either a verified Firebase
 *   Auth session (real account or anonymous UID) or an HMAC-signed server guest
 *   session issued by `/api/v1/auth/guest`.
 */

export interface LocalProfilePrefs {
  displayName: string;
  bio: string;
  photoURL: string;
  updatedAt: string;
}

const PREFS_KEY_PREFIX = 'joyearn_profile_prefs_v1_';

function normalizeKey(uid?: string | null): string {
  const clean = (uid || '').trim();
  if (!clean || clean === 'guest' || clean === 'local') {
    return `${PREFS_KEY_PREFIX}default`;
  }
  return `${PREFS_KEY_PREFIX}${clean.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80)}`;
}

export const DEFAULT_GUEST_DISPLAY_NAME = 'Guest';

export function readLocalProfilePrefs(uid?: string | null): LocalProfilePrefs {
  const fallback: LocalProfilePrefs = {
    displayName: DEFAULT_GUEST_DISPLAY_NAME,
    bio: '',
    photoURL: '',
    updatedAt: '',
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(normalizeKey(uid));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<LocalProfilePrefs>;
    return {
      displayName:
        typeof parsed.displayName === 'string' && parsed.displayName.trim()
          ? parsed.displayName.trim().slice(0, 60)
          : DEFAULT_GUEST_DISPLAY_NAME,
      bio: typeof parsed.bio === 'string' ? parsed.bio.trim().slice(0, 260) : '',
      photoURL:
        typeof parsed.photoURL === 'string' &&
        (parsed.photoURL.startsWith('https://') ||
          parsed.photoURL.startsWith('data:image/') ||
          parsed.photoURL.startsWith('/api/v1/thumbs/'))
          ? parsed.photoURL.slice(0, 500_000)
          : '',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return fallback;
  }
}

export function writeLocalProfilePrefs(
  uid: string | null | undefined,
  prefs: Partial<LocalProfilePrefs>
): LocalProfilePrefs {
  const current = readLocalProfilePrefs(uid);
  const next: LocalProfilePrefs = {
    displayName: (prefs.displayName ?? current.displayName).trim().slice(0, 60) || DEFAULT_GUEST_DISPLAY_NAME,
    bio: (prefs.bio ?? current.bio).trim().slice(0, 260),
    photoURL: (prefs.photoURL ?? current.photoURL).trim(),
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(normalizeKey(uid), JSON.stringify(next));
    } catch {
      // If quota exceeded with a large photo data URL, save text fields without crashing
      try {
        localStorage.setItem(
          normalizeKey(uid),
          JSON.stringify({
            ...next,
            photoURL: next.photoURL.startsWith('https://') ? next.photoURL : '',
          })
        );
      } catch {}
    }
  }
  return next;
}
