import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';
import WebSocket from 'ws';

process.env.NODE_ENV = 'test';

// Minimal browser globals for service unit tests running in Node tsx
const memStorage = new Map<string, string>();
if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = globalThis;
}
if (typeof (globalThis as any).localStorage === 'undefined') {
  (globalThis as any).localStorage = {
    getItem: (k: string) => memStorage.get(k) ?? null,
    setItem: (k: string, v: string) => memStorage.set(k, String(v)),
    removeItem: (k: string) => memStorage.delete(k),
    clear: () => memStorage.clear(),
  };
}
if (typeof (globalThis as any).navigator === 'undefined') {
  (globalThis as any).navigator = { onLine: true, language: 'en-US', userAgent: 'node-test' };
}

import {
  attachLiveWebSocket,
  createJoyEarnServer,
  issueVerifiedSessionToken,
} from '../server';
import {
  CURATED_FUNNY_CLIPS,
  ENTERTAINMENT_CATEGORY_CARDS,
  FUNNY_ENTERTAINMENT_CATEGORIES,
  inferEntertainmentCategory,
  mapEntertainmentCategoryToVlogCategory,
} from '../src/data/entertainmentCategories';
import {
  getBookmarkedVideoIds,
  getEntertainmentDiscoverySections,
  loadUserInterestWeights,
  rankVideosForFeed,
  recordUserCategoryInterest,
  searchEntertainmentCatalog,
  toggleBookmarkVideo,
} from '../src/services/recommendationService';
import { recordReelWatchReward, REEL_WATCH_BONUS_POINTS } from '../src/services/vlogService';

function waitForWsMessage(
  ws: WebSocket,
  predicate: (msg: any) => boolean,
  timeoutMs = 4000
): Promise<any> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('Timed out waiting for WebSocket message'));
    }, timeoutMs);

    const onMessage = (raw: WebSocket.RawData) => {
      try {
        const parsed = JSON.parse(raw.toString('utf8'));
        if (predicate(parsed)) {
          cleanup();
          resolve(parsed);
        }
      } catch {
        // ignore non-JSON
      }
    };

    const onError = (err: Error) => {
      cleanup();
      reject(err);
    };

    const cleanup = () => {
      clearTimeout(timer);
      ws.off('message', onMessage);
      ws.off('error', onError);
    };

    ws.on('message', onMessage);
    ws.on('error', onError);
  });
}

function connectWsClient(url: string): Promise<{ ws: WebSocket; joined: any }> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const timer = setTimeout(() => {
      ws.terminate();
      reject(new Error('Timed out connecting WebSocket client'));
    }, 4000);

    ws.on('message', function onFirst(raw) {
      try {
        const parsed = JSON.parse(raw.toString('utf8'));
        if (parsed.type === 'room_joined') {
          clearTimeout(timer);
          ws.off('message', onFirst);
          resolve({ ws, joined: parsed });
        }
      } catch {
        // wait for room_joined
      }
    });

    ws.once('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

async function runEntertainmentPlatformTests() {
  console.log('Running JoyEarn Next-Gen Entertainment & Viral Video Platform Tests...');
  memStorage.clear();

  // 1. Validate all 15 Funny & Entertainment categories & zero Unsplash URLs
  {
    assert.equal(FUNNY_ENTERTAINMENT_CATEGORIES.length, 15);
    assert.equal(ENTERTAINMENT_CATEGORY_CARDS.length, 15);

    const expectedNames = [
      'Pakistani Funny Videos',
      'Desi Comedy',
      'Funny Memes',
      'Comedy Acting',
      'Funny Animals',
      'Family Fun',
      'Funny Dance',
      'Comedy Challenges',
      'Viral Short Clips',
      'Funny Moments',
      'Funny Voiceovers',
      'Cute & Wholesome Videos',
      'Gaming Funny Moments',
      'Trending Challenges',
      'Mini Vlogs',
    ];
    for (const name of expectedNames) {
      assert.ok(
        (FUNNY_ENTERTAINMENT_CATEGORIES as readonly string[]).includes(name),
        `Missing required category: ${name}`
      );
    }
    assert.equal(
      CURATED_FUNNY_CLIPS.length,
      0,
      'Production CURATED_FUNNY_CLIPS demo feed must stay empty'
    );

    for (const card of ENTERTAINMENT_CATEGORY_CARDS) {
      assert.ok(
        !card.posterUrl.includes('images.unsplash.com'),
        `Card ${card.id} must not use images.unsplash.com`
      );
    }

    assert.equal(mapEntertainmentCategoryToVlogCategory('Family Fun'), 'home and family');
    assert.equal(mapEntertainmentCategoryToVlogCategory('Mini Vlogs'), 'travel');
    assert.equal(mapEntertainmentCategoryToVlogCategory('Pakistani Funny Videos'), 'funny and wholesome');
    console.log('PASS: 1 All 15 entertainment categories, local assets, and empty demo feed verified');
  }

  // 2. Recommendation engine, 6 discovery shelves, bookmarks, and search catalog
  {
    const uid = 'uid_rec_tester';
    recordUserCategoryInterest(uid, 'Pakistani Funny Videos', 10);
    const weights = loadUserInterestWeights(uid);
    assert.equal(weights['Pakistani Funny Videos'], 10);

    const b1 = toggleBookmarkVideo(uid, 'ent_pk_funny_1');
    assert.equal(b1.bookmarked, true);
    assert.deepEqual(getBookmarkedVideoIds(uid), ['ent_pk_funny_1']);
    const b2 = toggleBookmarkVideo(uid, 'ent_pk_funny_1');
    assert.equal(b2.bookmarked, false);
    assert.deepEqual(getBookmarkedVideoIds(uid), []);

    const testCatalog = [
      {
        id: 'fixture_pk_funny_1',
        uid: 'fixture_creator_1',
        creatorName: 'Lahore Test Creator',
        title: 'Chai Time Comedy Skit',
        description: 'Synthetic test video #pakistanifunny',
        category: 'funny and wholesome' as const,
        entertainmentCategory: 'Pakistani Funny Videos' as const,
        hashtags: ['#pakistanifunny'],
        videoType: 'upload' as const,
        videoUrl: 'https://example.com/1.mp4',
        thumbnail: 'https://example.com/1.jpg',
        status: 'approved' as const,
        visibility: 'public' as const,
        commentPrivacy: 'public' as const,
        reportCount: 0,
        likeCount: 5,
        commentCount: 1,
        viewCount: 120,
        isFeatured: true,
        isTrending: true,
        createdAt: '2026-12-06T12:00:00.000Z',
      },
      {
        id: 'fixture_desi_1',
        uid: 'fixture_creator_2',
        creatorName: 'Paws & Giggles',
        title: 'Funny Cat Jump',
        description: 'Synthetic test video',
        category: 'funny and wholesome' as const,
        entertainmentCategory: 'Desi Comedy' as const,
        hashtags: ['#desicomedy'],
        videoType: 'upload' as const,
        videoUrl: 'https://example.com/2.mp4',
        thumbnail: 'https://example.com/2.jpg',
        status: 'approved' as const,
        visibility: 'public' as const,
        commentPrivacy: 'public' as const,
        reportCount: 0,
        likeCount: 2,
        commentCount: 0,
        viewCount: 50,
        createdAt: '2026-12-05T12:00:00.000Z',
      },
      {
        id: 'fixture_gaming_1',
        uid: 'fixture_creator_3',
        creatorName: 'Arcade Tester',
        title: 'Block Blast Comeback',
        description: 'Gaming funny moment #blockblast',
        category: 'funny and wholesome' as const,
        entertainmentCategory: 'Gaming Funny Moments' as const,
        hashtags: ['#blockblast'],
        videoType: 'upload' as const,
        videoUrl: 'https://example.com/3.mp4',
        thumbnail: 'https://example.com/3.jpg',
        status: 'approved' as const,
        visibility: 'public' as const,
        commentPrivacy: 'public' as const,
        reportCount: 0,
        likeCount: 1,
        commentCount: 0,
        viewCount: 25,
        createdAt: '2026-12-04T12:00:00.000Z',
      },
    ];

    const profile = {
      followedCreators: ['fixture_creator_2'],
      likedIds: [],
      bookmarkedIds: [],
      categoryWeights: weights,
      watchedIds: [],
    };

    const forYou = rankVideosForFeed(testCatalog, 'for_you', profile);
    assert.equal(forYou.length, testCatalog.length);

    const following = rankVideosForFeed(testCatalog, 'following', profile);
    assert.ok(following.length >= 1);
    assert.ok(following.every((v) => v.uid === 'fixture_creator_2'));

    const trending = rankVideosForFeed(testCatalog, 'trending', profile);
    assert.ok(trending[0].isTrending || trending[0].isFeatured);

    const funnyOnly = rankVideosForFeed(testCatalog, 'funny', profile, {
      categoryFilter: 'Desi Comedy',
    });
    assert.ok(funnyOnly.length >= 1);
    assert.ok(funnyOnly.every((v) => v.entertainmentCategory === 'Desi Comedy'));

    const sections = getEntertainmentDiscoverySections(testCatalog, profile);
    assert.ok(sections.trendingNow.length > 0);
    assert.ok(sections.mostWatched.length > 0);
    assert.ok(sections.newCreators.length > 0);
    assert.ok(sections.popularComedy.length > 0);
    assert.ok(sections.todaysViralVideos.length > 0);
    assert.ok(sections.recommendedForYou.length > 0);

    const byTitle = searchEntertainmentCatalog(testCatalog, 'Chai');
    assert.ok(byTitle.videos.some((v) => v.id === 'fixture_pk_funny_1'));

    const byCreator = searchEntertainmentCatalog(testCatalog, 'Paws & Giggles');
    assert.ok(byCreator.creators.some((c) => c.uid === 'fixture_creator_2'));

    const byTag = searchEntertainmentCatalog(testCatalog, '#blockblast');
    assert.ok(byTag.hashtags.includes('#blockblast'));
    assert.ok(byTag.videos.some((v) => v.id === 'fixture_gaming_1'));
    assert.equal(inferEntertainmentCategory(testCatalog[0]), 'Pakistani Funny Videos');
    console.log('PASS: 2 Recommendation engine, 6 shelves, bookmarks, and search catalog verified');
  }

  // 3. Genuine watch-time reward dedupe & non-zero positive config (and zero ad coin inflation)
  {
    const uid = 'uid_watch_reward_user';
    const first = recordReelWatchReward('ent_pk_funny_1', uid);
    assert.equal(first.awarded, true);
    assert.equal(first.countToday, 1);

    const duplicate = recordReelWatchReward('ent_pk_funny_1', uid);
    assert.equal(duplicate.awarded, false);
    assert.equal(duplicate.countToday, 1);
    assert.ok(REEL_WATCH_BONUS_POINTS > 0);
    console.log('PASS: 3 Genuine reel watch reward deduplication verified');
  }

  // 4. Real Express + WebSocket (/ws/live), comment likes, shares, verified creators & admin CMS
  {
    const tmpDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joyearn-ent-e2e-'));
    const { app, store } = await createJoyEarnServer({ dataDir: tmpDataDir, attachVite: false });
    const httpServer = http.createServer(app);
    const wss = attachLiveWebSocket(httpServer, store);

    await new Promise<void>((resolve) => {
      httpServer.listen(0, '127.0.0.1', () => resolve());
    });

    const { port } = httpServer.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${port}`;
    const wsBaseUrl = `ws://127.0.0.1:${port}`;

    const creatorToken = issueVerifiedSessionToken({
      uid: 'uid_host_pk',
      email: 'hostpk@example.com',
      emailVerified: true,
      name: 'Host Comedy PK',
    });
    const viewerToken = issueVerifiedSessionToken({
      uid: 'uid_viewer_live',
      email: 'viewerlive@example.com',
      emailVerified: true,
      name: 'Live Viewer',
    });
    const adminToken = issueVerifiedSessionToken({
      uid: 'uid_admin_joy',
      email: 'joyearnlearner@gmail.com',
      emailVerified: true,
      name: 'JoyEarn Admin',
    });

    try {
      // 4a. Start live room + real 2-client WebSocket viewer count, moderated chat, gift & close sync
      const startRes = await fetch(`${baseUrl}/api/v1/live/rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: JSON.stringify({
          title: 'Lahore Late Night Comedy Q&A',
          category: 'Pakistani Funny Videos',
        }),
      });
      assert.equal(startRes.status, 201);
      const { room } = await startRes.json();
      assert.equal(room.status, 'live');

      const roomsListRes = await fetch(`${baseUrl}/api/v1/live/rooms`);
      assert.equal(roomsListRes.status, 200);
      const roomsListJson = await roomsListRes.json();
      assert.ok(roomsListJson.rooms.some((r: any) => r.id === room.id));

      const hostConn = await connectWsClient(
        `${wsBaseUrl}/ws/live?roomId=${encodeURIComponent(room.id)}&token=${encodeURIComponent(creatorToken)}`
      );
      assert.equal(hostConn.joined.viewerCount, 1);

      const twoViewerPromise = waitForWsMessage(
        hostConn.ws,
        (m) => m.type === 'viewer_count' && m.viewerCount === 2
      );
      const viewerConn = await connectWsClient(
        `${wsBaseUrl}/ws/live?roomId=${encodeURIComponent(room.id)}&token=${encodeURIComponent(viewerToken)}`
      );
      assert.equal(viewerConn.joined.viewerCount, 2);
      await twoViewerPromise;

      const chatRecvPromise = waitForWsMessage(
        hostConn.ws,
        (m) => m.type === 'chat' && m.message?.text === 'Salam everyone, great comedy skit!'
      );
      viewerConn.ws.send(
        JSON.stringify({ type: 'chat', text: 'Salam everyone, great comedy skit!' })
      );
      const recvChat = await chatRecvPromise;
      assert.equal(recvChat.message.user, 'Live Viewer');

      // Safety-filtered message must return an error only to sender
      const safetyErrPromise = waitForWsMessage(
        viewerConn.ws,
        (m) => m.type === 'error'
      );
      viewerConn.ws.send(JSON.stringify({ type: 'chat', text: 'This is a casino scam' }));
      await safetyErrPromise;

      // Gift broadcast updates totalGifts
      const giftPromise = waitForWsMessage(
        hostConn.ws,
        (m) => m.type === 'gift' && m.gift === '🎉 Party Popper'
      );
      viewerConn.ws.send(JSON.stringify({ type: 'gift', gift: '🎉 Party Popper' }));
      await giftPromise;

      const dropCountPromise = waitForWsMessage(
        hostConn.ws,
        (m) => m.type === 'viewer_count' && m.viewerCount === 1
      );
      viewerConn.ws.close();
      await dropCountPromise;
      hostConn.ws.close();

      // End live room
      const endRes = await fetch(`${baseUrl}/api/v1/live/rooms/${room.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${creatorToken}` },
      });
      assert.equal(endRes.status, 200);
      const afterEndRes = await fetch(`${baseUrl}/api/v1/live/rooms`);
      const afterEndJson = await afterEndRes.json();
      assert.equal(afterEndJson.rooms.some((r: any) => r.id === room.id), false);

      // 4b. Publish vlog with entertainmentCategory -> comment -> comment like -> share -> CMS -> verification -> announcements
      const createVlogRes = await fetch(`${baseUrl}/api/v1/vlogs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: JSON.stringify({
          title: 'Funny Samosa Stealing Skit',
          description: 'Clean family comedy short #DesiComedy #Samosa',
          category: 'funny and wholesome',
          entertainmentCategory: 'Desi Comedy',
          hashtags: ['#desicomedy', '#samosa'],
          videoType: 'upload',
          videoUrl: 'https://upload.wikimedia.org/wikipedia/commons/6/66/Alpaca_%28Vicugna_pacos%29.webm',
          thumbnail: 'data:image/svg+xml;utf8,<svg></svg>',
          visibility: 'public',
          commentPrivacy: 'public',
        }),
      });
      assert.equal(createVlogRes.status, 201);
      const { vlog } = await createVlogRes.json();
      assert.equal(vlog.entertainmentCategory, 'Desi Comedy');

      const commentRes = await fetch(`${baseUrl}/api/v1/vlogs/${vlog.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${viewerToken}`,
        },
        body: JSON.stringify({ text: 'Hilarious ending!' }),
      });
      assert.equal(commentRes.status, 201);
      const { comment } = await commentRes.json();

      const cLikeRes = await fetch(`${baseUrl}/api/v1/vlogs/${vlog.id}/comments/${comment.id}/like`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${creatorToken}` },
      });
      assert.equal(cLikeRes.status, 200);
      const cLikeJson = await cLikeRes.json();
      assert.equal(cLikeJson.liked, true);
      assert.equal(cLikeJson.likeCount, 1);

      const shareRes = await fetch(`${baseUrl}/api/v1/vlogs/${vlog.id}/share`, {
        method: 'POST',
      });
      assert.equal(shareRes.status, 200);
      assert.equal((await shareRes.json()).shareCount, 1);

      // Non-admin cannot verify creator or post announcement
      const forbiddenVerify = await fetch(`${baseUrl}/api/v1/channels/${vlog.uid}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: JSON.stringify({ verified: true }),
      });
      assert.equal(forbiddenVerify.status, 403);

      // Admin verifies creator
      const adminVerifyRes = await fetch(`${baseUrl}/api/v1/channels/${vlog.uid}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ verified: true }),
      });
      assert.equal(adminVerifyRes.status, 200);
      assert.equal((await adminVerifyRes.json()).verifiedCreator, true);

      const channelRes = await fetch(`${baseUrl}/api/v1/channels/${vlog.uid}`);
      assert.equal(channelRes.status, 200);
      assert.equal((await channelRes.json()).channel.verifiedCreator, true);

      // Admin features & trends video
      const adminPatchRes = await fetch(`${baseUrl}/api/v1/admin/vlogs/${vlog.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ isFeatured: true, isTrending: true }),
      });
      assert.equal(adminPatchRes.status, 200);
      const patched = (await adminPatchRes.json()).vlog;
      assert.equal(patched.isFeatured, true);
      assert.equal(patched.isTrending, true);

      // Admin announcements CRUD
      const annRes = await fetch(`${baseUrl}/api/v1/admin/announcements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          title: 'Comedy Weekend Live',
          message: 'Join Pakistani Funny creators live tonight!',
          badge: 'Event',
        }),
      });
      assert.equal(annRes.status, 201);
      const { announcement } = await annRes.json();

      const getAnnRes = await fetch(`${baseUrl}/api/v1/announcements`);
      assert.equal(getAnnRes.status, 200);
      assert.ok((await getAnnRes.json()).announcements.some((a: any) => a.id === announcement.id));

      const delAnnRes = await fetch(`${baseUrl}/api/v1/admin/announcements/${announcement.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(delAnnRes.status, 200);
      console.log('PASS: 4 Express + WebSocket live streaming, comment likes, shares, verification & Admin CMS');
    } finally {
      wss.close();
      await new Promise<void>((resolve) => httpServer.close(() => resolve()));
      fs.rmSync(tmpDataDir, { recursive: true, force: true });
    }
  }

  // 5. Static source invariants (Unsplash, React hooks order, real live integrity, 5-tab nav)
  {
    const root = process.cwd();
    const walkSrc = (dir: string): string[] => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      const files: string[] = [];
      for (const e of entries) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) files.push(...walkSrc(full));
        else if (/\.(ts|tsx|js|jsx|css|html)$/.test(e.name)) files.push(full);
      }
      return files;
    };

    const srcFiles = walkSrc(path.join(root, 'src'));
    for (const file of srcFiles) {
      const content = fs.readFileSync(file, 'utf8');
      assert.equal(
        content.includes('images.unsplash.com'),
        false,
        `Found forbidden images.unsplash.com in ${path.relative(root, file)}`
      );
    }

    const appSource = fs.readFileSync(path.join(root, 'src', 'App.tsx'), 'utf8');
    const authGuardIdx = appSource.indexOf('if (!authReady) {');
    assert.ok(authGuardIdx > 0, 'App.tsx must contain authReady guard');
    const afterAuthGuard = appSource.slice(authGuardIdx);
    assert.equal(
      /\buse(State|Effect|Memo|Ref)\s*\(/.test(afterAuthGuard),
      false,
      'App.tsx must NOT call React hooks after if (!authReady) {'
    );

    const adminSource = fs.readFileSync(path.join(root, 'src', 'components', 'AdminWithdrawalModal.tsx'), 'utf8');
    const adminGuardIdx = adminSource.indexOf('if (!isOpen || !isAdmin) return null;');
    assert.ok(adminGuardIdx > 0, 'AdminWithdrawalModal.tsx must contain admin return guard');
    const afterAdminGuard = adminSource.slice(adminGuardIdx);
    assert.equal(
      /\buseMemo\s*\(/.test(afterAdminGuard),
      false,
      'AdminWithdrawalModal.tsx must NOT call useMemo after early return guard'
    );

    const liveSource = fs.readFileSync(path.join(root, 'src', 'components', 'LiveStreamModal.tsx'), 'utf8');
    assert.equal(liveSource.includes('Welcome to the stream'), false);
    assert.equal(liveSource.includes('Thanks for joining'), false);

    const bottomNavSource = fs.readFileSync(path.join(root, 'src', 'components', 'AndroidBottomNav.tsx'), 'utf8');
    assert.ok(bottomNavSource.includes('grid-cols-5'), 'AndroidBottomNav must keep strictly 5 tabs');
    assert.ok(bottomNavSource.includes("label: 'PAST PAPERS'"));
    assert.equal(bottomNavSource.includes("label: 'Home'"), false);
    assert.equal(bottomNavSource.includes("label: 'Vlogs'"), false);
    assert.ok(bottomNavSource.includes("label: 'GAMES'"));
    assert.ok(bottomNavSource.includes("label: 'TASKS'"));
    assert.ok(bottomNavSource.includes("label: 'VIOLET'"));
    assert.ok(bottomNavSource.includes("label: 'SAVE'"));
    assert.equal(bottomNavSource.includes("label: 'Learn'"), false);
    console.log('PASS: 5 Static source invariants verified (zero Unsplash, valid hook order, genuine Live UI, 5-tab nav)');
  }

  console.log('ALL ENTERTAINMENT PLATFORM CHECKS PASSED!');
}

runEntertainmentPlatformTests().catch((err) => {
  console.error('Entertainment platform test suite failed:', err);
  process.exit(1);
});
