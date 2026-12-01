import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { AddressInfo } from 'node:net';

process.env.NODE_ENV = 'test';

import { createJoyEarnServer, issueVerifiedSessionToken } from '../server';
import {
  extractHashtagsFromText,
  parseHashtagsInput,
  listStudioDrafts,
  saveStudioDraft,
  deleteStudioDraft,
} from '../src/services/vlogStudioService';
import { computeJitteredBackoffMs } from '../src/services/adMobService';

// Polyfill minimal localStorage for client utility helper assertions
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

async function runFullPlatformE2E() {
  console.log('Running JoyEarn Ultimate Platform Full Backend & Studio E2E Suite...');

  const tmpDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joyearn-e2e-'));
  const { app } = await createJoyEarnServer({ dataDir: tmpDataDir, attachVite: false });

  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  const creatorToken = issueVerifiedSessionToken({
    uid: 'uid_creator_a',
    email: 'creatora@example.com',
    emailVerified: true,
    name: 'Creator A',
    photoURL: 'https://example.com/creatora.jpg',
  });

  const viewerBToken = issueVerifiedSessionToken({
    uid: 'uid_viewer_b',
    email: 'viewerb@example.com',
    emailVerified: true,
    name: 'Viewer B',
    photoURL: 'https://example.com/viewerb.jpg',
  });

  const viewerCToken = issueVerifiedSessionToken({
    uid: 'uid_viewer_c',
    email: 'viewerc@example.com',
    emailVerified: true,
    name: 'Viewer C',
  });

  const adminToken = issueVerifiedSessionToken({
    uid: 'uid_admin_joyearn',
    email: 'joyearnlearner@gmail.com',
    emailVerified: true,
    name: 'JoyEarn Admin',
  });

  try {
    // 1. Health check & fail-closed unauthenticated guards
    {
      const health = await fetch(`${baseUrl}/api/v1/health`);
      assert.equal(health.status, 200);
      const body = await health.json();
      assert.equal(body.ok, true);
      assert.equal(body.storageReady, true);

      const unauthUpload = await fetch(`${baseUrl}/api/v1/uploads/init`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: 'test.mp4', mimeType: 'video/mp4', totalBytes: 100 }),
      });
      assert.equal(unauthUpload.status, 401);

      const unauthPublish = await fetch(`${baseUrl}/api/v1/vlogs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'No Auth', videoUrl: '/api/v1/media/none' }),
      });
      assert.equal(unauthPublish.status, 401);

      const unauthDrafts = await fetch(`${baseUrl}/api/v1/drafts`);
      assert.equal(unauthDrafts.status, 401);
      console.log('PASS: 1 Health check & fail-closed 401 authentication guards');
    }

    // 2. Resumable multi-chunk upload + custom thumbnail + HTTP 206 Range streaming + cancel cleanup
    let uploadedMediaId = '';
    let uploadedVideoUrl = '';
    let uploadedThumbUrl = '';
    {
      const part1 = Buffer.from('0123456789'); // 10 bytes
      const part2 = Buffer.from('ABCDEFGHIJ'); // 10 bytes
      const totalBytes = part1.length + part2.length;

      const initRes = await fetch(`${baseUrl}/api/v1/uploads/init`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: JSON.stringify({
          fileName: 'morning_garden.mp4',
          mimeType: 'video/mp4',
          totalBytes,
        }),
      });
      assert.equal(initRes.status, 201);
      const initJson = await initRes.json();
      assert.ok(initJson.uploadId);

      const c1Res = await fetch(`${baseUrl}/api/v1/uploads/${initJson.uploadId}/chunk`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/octet-stream',
          'x-upload-offset': '0',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: part1,
      });
      assert.equal(c1Res.status, 200);
      assert.equal((await c1Res.json()).receivedBytes, 10);

      const c2Res = await fetch(`${baseUrl}/api/v1/uploads/${initJson.uploadId}/chunk`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/octet-stream',
          'x-upload-offset': '10',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: part2,
      });
      assert.equal(c2Res.status, 200);
      assert.equal((await c2Res.json()).percent, 100);

      const completeRes = await fetch(`${baseUrl}/api/v1/uploads/${initJson.uploadId}/complete`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${creatorToken}` },
      });
      assert.equal(completeRes.status, 200);
      const compJson = await completeRes.json();
      assert.equal(compJson.processingStatus, 'ready');
      assert.equal(compJson.sizeBytes, 20);
      uploadedMediaId = compJson.mediaId;
      uploadedVideoUrl = compJson.videoUrl;

      // Range request check (bytes=0-9 and bytes=10-19)
      const rangeRes1 = await fetch(`${baseUrl}${uploadedVideoUrl}`, {
        headers: { Range: 'bytes=0-9' },
      });
      assert.equal(rangeRes1.status, 206);
      assert.equal(rangeRes1.headers.get('content-range'), 'bytes 0-9/20');
      assert.equal(await rangeRes1.text(), '0123456789');

      const rangeRes2 = await fetch(`${baseUrl}${uploadedVideoUrl}`, {
        headers: { Range: 'bytes=10-19' },
      });
      assert.equal(rangeRes2.status, 206);
      assert.equal(await rangeRes2.text(), 'ABCDEFGHIJ');

      // Custom thumbnail upload (tiny 1x1 PNG)
      const tinyPngDataUrl =
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO2p7N4AAAAASUVORK5CYII=';
      const thumbRes = await fetch(`${baseUrl}/api/v1/media/thumbnail`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: JSON.stringify({ dataUrl: tinyPngDataUrl }),
      });
      assert.equal(thumbRes.status, 201);
      const thumbJson = await thumbRes.json();
      uploadedThumbUrl = thumbJson.thumbnailUrl;
      const thumbGet = await fetch(`${baseUrl}${uploadedThumbUrl}`);
      assert.equal(thumbGet.status, 200);

      // Cancelled upload cleanup
      const cancelInit = await (
        await fetch(`${baseUrl}/api/v1/uploads/init`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${creatorToken}`,
          },
          body: JSON.stringify({ fileName: 'abort.mp4', mimeType: 'video/mp4', totalBytes: 50 }),
        })
      ).json();
      const cancelRes = await fetch(`${baseUrl}/api/v1/uploads/${cancelInit.uploadId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${creatorToken}` },
      });
      assert.equal(cancelRes.status, 200);
      assert.equal((await cancelRes.json()).cancelled, true);

      console.log('PASS: 2 Resumable chunked uploads, HTTP 206 range streaming, thumbnail persistence & cancel cleanup');
    }

    // 3. Publish Public, Unlisted, Private vlogs + Search + Ownership Guard
    let publicVlogId = '';
    let unlistedVlogId = '';
    let privateVlogId = '';
    {
      const pubRes = await fetch(`${baseUrl}/api/v1/vlogs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: JSON.stringify({
          title: 'Herb Garden Routine',
          description: 'Morning balcony watering and fresh mint harvest #gardening #nature',
          category: 'gardening',
          hashtags: ['#gardening', '#Herbs'],
          captionsText: 'Welcome to my sunny morning herb balcony.',
          videoType: 'upload',
          videoUrl: uploadedVideoUrl,
          mediaId: uploadedMediaId,
          thumbnail: uploadedThumbUrl,
          visibility: 'public',
          commentPrivacy: 'public',
          isShort: true,
        }),
      });
      assert.equal(pubRes.status, 201);
      publicVlogId = (await pubRes.json()).vlog.id;

      const unlRes = await fetch(`${baseUrl}/api/v1/vlogs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: JSON.stringify({
          title: 'Unlisted Studio Test',
          description: 'Shared only by link',
          category: 'learning',
          videoType: 'upload',
          videoUrl: uploadedVideoUrl,
          visibility: 'unlisted',
        }),
      });
      assert.equal(unlRes.status, 201);
      unlistedVlogId = (await unlRes.json()).vlog.id;

      const privRes = await fetch(`${baseUrl}/api/v1/vlogs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: JSON.stringify({
          title: 'Private Family Note',
          description: 'Only owner can view',
          category: 'home and family',
          videoType: 'upload',
          videoUrl: uploadedVideoUrl,
          visibility: 'private',
        }),
      });
      assert.equal(privRes.status, 201);
      privateVlogId = (await privRes.json()).vlog.id;

      // Public feed sees ONLY public video
      const feedRes = await fetch(`${baseUrl}/api/v1/vlogs?feed=latest`, {
        headers: { Authorization: `Bearer ${viewerBToken}` },
      });
      const feedJson = await feedRes.json();
      assert.equal(feedJson.vlogs.some((v: any) => v.id === publicVlogId), true);
      assert.equal(feedJson.vlogs.some((v: any) => v.id === unlistedVlogId), false);
      assert.equal(feedJson.vlogs.some((v: any) => v.id === privateVlogId), false);

      // Hashtag search matches
      const hashRes = await fetch(`${baseUrl}/api/v1/vlogs?hashtag=herbs`);
      assert.equal((await hashRes.json()).vlogs[0].id, publicVlogId);

      // Direct access rules: Unlisted visible to Viewer B, Private blocked (403)
      const directUnlisted = await fetch(`${baseUrl}/api/v1/vlogs/${unlistedVlogId}`, {
        headers: { Authorization: `Bearer ${viewerBToken}` },
      });
      assert.equal(directUnlisted.status, 200);
      const directPrivate = await fetch(`${baseUrl}/api/v1/vlogs/${privateVlogId}`, {
        headers: { Authorization: `Bearer ${viewerBToken}` },
      });
      assert.equal(directPrivate.status, 403);

      // Viewer B cannot edit or delete Creator A's video
      const nonOwnerPatch = await fetch(`${baseUrl}/api/v1/vlogs/${publicVlogId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${viewerBToken}`,
        },
        body: JSON.stringify({ title: 'Hijacked Title' }),
      });
      assert.equal(nonOwnerPatch.status, 403);

      const nonOwnerDelete = await fetch(`${baseUrl}/api/v1/vlogs/${publicVlogId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${viewerBToken}` },
      });
      assert.equal(nonOwnerDelete.status, 403);

      // Owner edit works
      const ownerPatch = await fetch(`${baseUrl}/api/v1/vlogs/${publicVlogId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: JSON.stringify({ title: 'Sunny Herb Garden Routine' }),
      });
      assert.equal(ownerPatch.status, 200);
      assert.equal((await ownerPatch.json()).vlog.title, 'Sunny Herb Garden Routine');

      console.log('PASS: 3 Public/Unlisted/Private isolation, hashtag search & strict owner edit/delete checks');
    }

    // 4. Studio Drafts persistence (Server + Local helper)
    {
      const putDraft = await fetch(`${baseUrl}/api/v1/drafts/draft_test_1`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: JSON.stringify({
          title: 'My Unfinished Cooking Vlog',
          category: 'cooking',
          hashtags: ['#recipes'],
        }),
      });
      assert.equal(putDraft.status, 200);

      const creatorDrafts = await (
        await fetch(`${baseUrl}/api/v1/drafts`, {
          headers: { Authorization: `Bearer ${creatorToken}` },
        })
      ).json();
      assert.equal(creatorDrafts.drafts.length, 1);

      const viewerBDrafts = await (
        await fetch(`${baseUrl}/api/v1/drafts`, {
          headers: { Authorization: `Bearer ${viewerBToken}` },
        })
      ).json();
      assert.equal(viewerBDrafts.drafts.length, 0);

      // Client studio utilities check
      assert.deepEqual(parseHashtagsInput('#Garden, nature, #Garden'), ['#garden', '#nature']);
      assert.deepEqual(extractHashtagsFromText('Sunny #Morning walk in #Lahore'), ['#morning', '#lahore']);
      const savedLocal = await saveStudioDraft({
        uid: 'uid_creator_a',
        title: 'Local Draft',
        description: '',
        category: 'other',
        hashtags: ['#test'],
        captionsText: '',
        visibility: 'public',
        commentPrivacy: 'public',
      });
      assert.equal((await listStudioDrafts('uid_creator_a')).length, 1);
      await deleteStudioDraft('uid_creator_a', savedLocal.id);
      assert.equal((await listStudioDrafts('uid_creator_a')).length, 0);
      console.log('PASS: 4 Studio drafts isolated per user & hashtag helpers verified');
    }

    // 5. Creator Channel customization + Follow/Unfollow + Notifications
    {
      const editChan = await fetch(`${baseUrl}/api/v1/channels/uid_creator_a`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: JSON.stringify({
          channelName: 'Creator A Studio',
          handle: 'creatora',
          bio: 'Healthy plants and wholesome learning.',
        }),
      });
      assert.equal(editChan.status, 200);
      assert.equal((await editChan.json()).channel.handle, 'creatora');

      // Follow -> 1, Unfollow -> 0
      const follow1 = await (
        await fetch(`${baseUrl}/api/v1/channels/uid_creator_a/follow`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${viewerBToken}`,
          },
          body: JSON.stringify({ channelName: 'Creator A Studio' }),
        })
      ).json();
      assert.equal(follow1.following, true);
      assert.equal(follow1.followersCount, 1);

      const unfollow1 = await (
        await fetch(`${baseUrl}/api/v1/channels/uid_creator_a/follow`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${viewerBToken}`,
          },
          body: JSON.stringify({}),
        })
      ).json();
      assert.equal(unfollow1.following, false);
      assert.equal(unfollow1.followersCount, 0);
      console.log('PASS: 5 Creator channel update & deduplicated follow/unfollow verified');
    }

    // 6. Likes, Nested Comments, @mentions, Notifications & Private Comments lock
    {
      const likeOn = await (
        await fetch(`${baseUrl}/api/v1/vlogs/${publicVlogId}/like`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${viewerBToken}` },
        })
      ).json();
      assert.equal(likeOn.liked, true);
      assert.equal(likeOn.likeCount, 1);

      // Top-level comment with @creatora mention
      const parentCommentRes = await fetch(`${baseUrl}/api/v1/vlogs/${publicVlogId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${viewerBToken}`,
        },
        body: JSON.stringify({ text: 'Loved this @creatora!' }),
      });
      assert.equal(parentCommentRes.status, 201);
      const parentCommentId = (await parentCommentRes.json()).comment.id;

      // Nested reply from Viewer C
      const replyRes = await fetch(`${baseUrl}/api/v1/vlogs/${publicVlogId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${viewerCToken}`,
        },
        body: JSON.stringify({
          text: 'Agreed, great mint tips!',
          parentId: parentCommentId,
        }),
      });
      assert.equal(replyRes.status, 201);
      assert.equal((await replyRes.json()).comment.parentId, parentCommentId);

      // Creator A received follow + like + comment + mention notifications; Viewer B received reply notification
      const creatorNotifs = await (
        await fetch(`${baseUrl}/api/v1/notifications`, {
          headers: { Authorization: `Bearer ${creatorToken}` },
        })
      ).json();
      assert.ok(creatorNotifs.notifications.some((n: any) => n.type === 'mention'));
      assert.ok(creatorNotifs.notifications.some((n: any) => n.type === 'follow'));

      const viewerBNotifs = await (
        await fetch(`${baseUrl}/api/v1/notifications`, {
          headers: { Authorization: `Bearer ${viewerBToken}` },
        })
      ).json();
      assert.ok(viewerBNotifs.notifications.some((n: any) => n.type === 'reply'));

      // Lock comments -> Viewer B gets 403
      await fetch(`${baseUrl}/api/v1/vlogs/${publicVlogId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: JSON.stringify({ commentPrivacy: 'private' }),
      });
      const lockedView = await fetch(`${baseUrl}/api/v1/vlogs/${publicVlogId}/comments`, {
        headers: { Authorization: `Bearer ${viewerBToken}` },
      });
      assert.equal(lockedView.status, 403);
      console.log('PASS: 6 Likes, nested replies, @mentions, notifications & private comment lock verified');
    }

    // 7. Real Tracked Video & Creator Analytics (Zero fabricated revenue)
    {
      await fetch(`${baseUrl}/api/v1/analytics/view`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${viewerBToken}`,
        },
        body: JSON.stringify({ vlogId: publicVlogId, isViewStart: true, watchSecondsDelta: 0 }),
      });
      await fetch(`${baseUrl}/api/v1/analytics/view`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${viewerBToken}`,
        },
        body: JSON.stringify({ vlogId: publicVlogId, watchSecondsDelta: 18, completed: true }),
      });
      await fetch(`${baseUrl}/api/v1/analytics/view`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${viewerCToken}`,
        },
        body: JSON.stringify({ vlogId: publicVlogId, isViewStart: true, watchSecondsDelta: 12 }),
      });

      // Viewer B forbidden from viewing Creator A's private studio analytics
      const unauthAnalytics = await fetch(`${baseUrl}/api/v1/analytics/creator/uid_creator_a`, {
        headers: { Authorization: `Bearer ${viewerBToken}` },
      });
      assert.equal(unauthAnalytics.status, 403);

      const analyticsRes = await fetch(`${baseUrl}/api/v1/analytics/creator/uid_creator_a`, {
        headers: { Authorization: `Bearer ${creatorToken}` },
      });
      assert.equal(analyticsRes.status, 200);
      const stats = await analyticsRes.json();
      assert.equal(stats.totalViews, 2);
      assert.equal(stats.totalWatchSeconds, 30);
      assert.equal(stats.averageViewDurationSeconds, 15);
      assert.equal(stats.verifiedPartnerRevenueUsd, 0);
      assert.equal(stats.monetizationStatus, 'unverified_partner');
      assert.equal(stats.perVideo.find((x: any) => x.vlogId === publicVlogId)?.uniqueViewers, 2);
      console.log('PASS: 7 Real tracked views, watch time, unique viewers & honest $0 unverified revenue');
    }

    // 8. Safety, Blocking, Copyright Complaints, Multi-Report Auto-Hide & Admin Appeal Restoration
    {
      // Copyright claim
      const crRes = await fetch(`${baseUrl}/api/v1/safety/copyright`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${viewerBToken}`,
        },
        body: JSON.stringify({
          vlogId: publicVlogId,
          originalWorkDescription: 'Original garden footage recorded on 2026-11-20 in Karachi.',
        }),
      });
      assert.equal(crRes.status, 201);

      // Block then unblock hides creator cleanly
      await fetch(`${baseUrl}/api/v1/safety/block`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${viewerBToken}`,
        },
        body: JSON.stringify({ targetUid: 'uid_creator_a' }),
      });
      const blockedFeed = await (
        await fetch(`${baseUrl}/api/v1/vlogs`, {
          headers: { Authorization: `Bearer ${viewerBToken}` },
        })
      ).json();
      assert.equal(blockedFeed.vlogs.some((v: any) => v.id === publicVlogId), false);

      await fetch(`${baseUrl}/api/v1/safety/block/uid_creator_a`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${viewerBToken}` },
      });

      // 3 reports auto-hide the video
      for (const tok of [viewerBToken, viewerCToken, creatorToken]) {
        await fetch(`${baseUrl}/api/v1/safety/report`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${tok}`,
          },
          body: JSON.stringify({ targetType: 'vlog', vlogId: publicVlogId, reason: 'spam' }),
        });
      }

      const feedWhileRemoved = await (await fetch(`${baseUrl}/api/v1/vlogs`)).json();
      assert.equal(feedWhileRemoved.vlogs.some((v: any) => v.id === publicVlogId), false);

      // Creator A appeals removal
      const appealRes = await fetch(`${baseUrl}/api/v1/safety/appeal`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${creatorToken}`,
        },
        body: JSON.stringify({
          vlogId: publicVlogId,
          reason: 'This is a completely wholesome morning herb gardening vlog.',
        }),
      });
      assert.equal(appealRes.status, 201);
      const appealId = (await appealRes.json()).appeal.id;

      // Non-admin Viewer B cannot approve appeals
      const nonAdminAppeal = await fetch(`${baseUrl}/api/v1/safety/appeal/${appealId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${viewerBToken}`,
        },
        body: JSON.stringify({ status: 'approved' }),
      });
      assert.equal(nonAdminAppeal.status, 403);

      // Admin approves appeal -> video returns live in feed!
      const adminAppeal = await fetch(`${baseUrl}/api/v1/safety/appeal/${appealId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status: 'approved', reviewerNote: 'Verified family-friendly.' }),
      });
      assert.equal(adminAppeal.status, 200);
      assert.equal((await adminAppeal.json()).appeal.status, 'approved');

      const restoredFeed = await (await fetch(`${baseUrl}/api/v1/vlogs`)).json();
      assert.equal(restoredFeed.vlogs.some((v: any) => v.id === publicVlogId), true);

      // Verify AdMob jitter backoff determinism stays bounded
      assert.ok(computeJitteredBackoffMs(0, () => 0.5) === 5000);
      console.log('PASS: 8 Copyright claim, block/unblock, 3-report auto-hide & admin appeal restoration verified');
    }

    console.log('\nALL FULL-STACK PLATFORM E2E TESTS PASSED!');
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(tmpDataDir, { recursive: true, force: true });
  }
}

runFullPlatformE2E()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('E2E Test Failed:', err);
    process.exit(1);
  });
