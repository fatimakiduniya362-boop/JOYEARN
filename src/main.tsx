import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { crashlytics } from './services/crashlytics.ts';
import './index.css';

// Initialize global Crashlytics error listeners
crashlytics.init();

// Service Worker handling: bundled Android WebView loads directly from local APK assets;
// unregister stale SWs there so APK upgrades never serve outdated JS/CSS.
const isLocalBundledWebViewOrigin =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'appassets.androidplatform.net' ||
    window.location.protocol === 'capacitor:' ||
    window.location.protocol === 'file:');

if ('serviceWorker' in navigator) {
  if (isLocalBundledWebViewOrigin || import.meta.env.DEV) {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
    if (import.meta.env.DEV && 'caches' in window) {
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
        .catch(() => {});
    }
  } else if (import.meta.env.PROD && !document.getElementById('vite-plugin-pwa:register-sw')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.warn('Service worker registration failed:', err);
      });
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
