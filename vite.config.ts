import fs from 'fs';
import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function binaryArtifactsPlugin() {
  return {
    name: 'binary-artifacts-plugin',
    configureServer(server: any) {
      server.middlewares.use((req: any, res: any, next: any) => {
        const rawUrl = req.url?.split('?')[0] || '';
        if (rawUrl === '/app-ads.txt') {
          const rawPub = (process.env.VITE_ADMOB_PUBLISHER_ID || process.env.ADMOB_PUBLISHER_ID || '').trim();
          const rawAppId = (process.env.VITE_ADMOB_APP_ID || process.env.ADMOB_APP_ID || '').trim();
          let resolvedPub = '';
          if (rawPub && !rawPub.includes('0000000000') && !rawPub.includes('3940256099942544')) {
            const m = rawPub.match(/pub-\d{10,20}/i);
            resolvedPub = m ? m[0].toLowerCase() : `pub-${rawPub.replace(/^ca-app-/i, '').replace(/^pub-/i, '')}`;
          } else if (rawAppId && !rawAppId.includes('3940256099942544')) {
            const m = rawAppId.match(/ca-app-(pub-\d{10,20})~/i);
            if (m?.[1]) resolvedPub = m[1].toLowerCase();
          }
          if (resolvedPub && /^pub-\d{10,20}$/.test(resolvedPub)) {
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache');
            res.end(`google.com, ${resolvedPub}, DIRECT, f08c47fec0942fa0\n`);
            return;
          }
          const appAdsFile = path.join(process.cwd(), 'public', 'app-ads.txt');
          if (fs.existsSync(appAdsFile)) {
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache');
            res.end(fs.readFileSync(appAdsFile, 'utf8'));
            return;
          }
        }
        next();
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      binaryArtifactsPlugin(),
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'app-ads.txt',
          '.well-known/assetlinks.json',
        ],
        manifest: {
          id: '/',
          name: 'JoyEarn - Family Friendly Rewards & Learning',
          short_name: 'JoyEarn',
          description: 'A colorful, safe, family-friendly mobile platform combining legitimate rewards, safe entertainment, education, mini-games, and offline videos.',
          theme_color: '#f43f5e',
          background_color: '#ffffff',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        devOptions: {
          enabled: false,
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          skipWaiting: true,
          clientsClaim: true,
          navigateFallbackDenylist: [/^\/api\//, /^\/__\//, /^\/app-ads\.txt$/, /^\/\.well-known\//, /[?&]connectivity_ping=/],
          globIgnores: ['**/mediapipe/**', '**/*.aab', '**/*.zip'],
        },
      }),
    ],
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      target: 'es2020',
      minify: 'esbuild' as const,
      cssMinify: true,
      sourcemap: false, // Obfuscation for Google Play Console release
      chunkSizeWarningLimit: 3000,
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/firebase/') || id.includes('node_modules/@firebase/')) {
              return 'vendor-firebase';
            }
            if (id.includes('node_modules/@mediapipe/')) {
              return 'vendor-vision';
            }
            if (id.includes('node_modules/@google/genai/')) {
              return 'vendor-genai';
            }
            if (id.includes('node_modules/recharts/') || id.includes('node_modules/d3-')) {
              return 'vendor-charts';
            }
            if (id.includes('node_modules/matter-js/')) {
              return 'vendor-physics';
            }
            if (id.includes('node_modules/lucide-react/') || id.includes('node_modules/motion/')) {
              return 'vendor-ui';
            }
            if (id.includes('src/data/')) {
              if (id.includes('quiz')) return 'data-quizzes';
              if (id.includes('videos')) return 'data-videos';
              return 'data-content';
            }
            if (id.includes('src/components/AdminWithdrawalModal') || id.includes('src/components/OwnerSponsor')) {
              return 'feature-owner';
            }
            if (id.includes('src/components/CameraStudioModal') || id.includes('src/components/VideoEditorModal')) {
              return 'feature-studio';
            }
            if (id.includes('src/components/GamesPage') || id.includes('src/components/CarRacing') || id.includes('src/components/BlockBlast')) {
              return 'feature-games';
            }
          },
        },
      },
    },
    resolve: {
      dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
      alias: {
        '@': path.resolve(import.meta.dirname || '.', '.'),
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'motion/react',
        'lucide-react',
        'recharts',
      ],
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      allowedHosts: true as const,
    },
    preview: {
      allowedHosts: true as const,
    },
  };
});
