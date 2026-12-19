import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createJoyEarnServer } from '../server';

async function startTestServer() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joyearn-social-e2e-'));
  const { app } = await createJoyEarnServer({ dataDir: tmpDir, attachVite: false });
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const addr = server.address();
  assert(addr && typeof addr === 'object');
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return {
    baseUrl,
    tmpDir,
    close: async () => {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
      fs.rmSync(tmpDir, { recursive: true, force: true });
    },
  };
}

async function createGuestSession(baseUrl: string) {
  const res = await fetch(`${baseUrl}/api/v1/auth/guest`, {
    method: 'POST',
    headers: { 'x-requested-with': 'joyearn' },
  });
  assert.equal(res.status, 200, 'Guest session creation should succeed');
  const data = (await res.json()) as { token: string; uid: string; isGuest: boolean };
  assert(data.token && data.uid && data.isGuest === true);
  return data;
}

async function uploadMediaBytes(
  baseUrl: string,
  token: string,
  fileName: string,
  mimeType: string,
  bytes: Buffer
) {
  const initRes = await fetch(`${baseUrl}/api/v1/uploads/init`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ fileName, mimeType, totalBytes: bytes.length }),
  });
  assert.equal(initRes.status, 201, `Upload init failed for ${mimeType}`);
  const initData = (await initRes.json()) as { uploadId: string };

  const chunkRes = await fetch(`${baseUrl}/api/v1/uploads/${initData.uploadId}/chunk`, {
    method: 'PUT',
    headers: {
      'content-type': 'application/octet-stream',
      'x-upload-offset': '0',
      authorization: `Bearer ${token}`,
    },
    body: new Uint8Array(bytes),
  });
  assert.equal(chunkRes.status, 200, `Upload chunk failed for ${mimeType}`);

  const doneRes = await fetch(`${baseUrl}/api/v1/uploads/${initData.uploadId}/complete`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({}),
  });
  assert.equal(doneRes.status, 200, `Upload complete failed for ${mimeType}`);
  return (await doneRes.json()) as { mediaId: string; videoUrl: string; sizeBytes: number };
}

async function runSocialPlatformE2E() {
  console.log('Running JoyEarn Ultimate Social Platform Two-User E2E Suite...');
  const ctx = await startTestServer();
  try {
    const userA = await createGuestSession(ctx.baseUrl);
    const userB = await createGuestSession(ctx.baseUrl);
    assert.notEqual(userA.uid, userB.uid, 'User A and User B must have distinct UIDs');

    // 1. Disallowed MIME type must be rejected (400)
    const badMimeRes = await fetch(`${ctx.baseUrl}/api/v1/uploads/init`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userA.token}`,
      },
      body: JSON.stringify({
        fileName: 'malware.exe',
        mimeType: 'application/x-msdownload',
        totalBytes: 128,
      }),
    });
    assert.equal(badMimeRes.status, 400, 'Disallowed MIME type must be rejected with 400');

    // 2. User A uploads and publishes a VIDEO post
    const fakeMp4 = Buffer.alloc(1024, 0x11);
    const videoUpload = await uploadMediaBytes(ctx.baseUrl, userA.token, 'demo.mp4', 'video/mp4', fakeMp4);
    const videoPostRes = await fetch(`${ctx.baseUrl}/api/v1/vlogs`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userA.token}`,
      },
      body: JSON.stringify({
        title: 'User A Video Post',
        description: 'Testing video playback across users',
        hashtags: ['video', 'joyearn'],
        mediaKind: 'video',
        videoType: 'upload',
        videoUrl: videoUpload.videoUrl,
        visibility: 'public',
        idempotencyKey: 'idem_video_post_1',
      }),
    });
    assert.equal(videoPostRes.status, 201);
    const { vlog: videoPost } = (await videoPostRes.json()) as { vlog: any };
    assert.equal(videoPost.mediaKind, 'video');

    // Verify 206 Partial Content streaming for User B
    const videoStreamRes = await fetch(`${ctx.baseUrl}${videoUpload.videoUrl}`, {
      headers: { Range: 'bytes=0-127' },
    });
    assert.equal(videoStreamRes.status, 206, 'Video media must support HTTP 206 Range streaming');

    // 3. Duplicate idempotencyKey returns 200 duplicate:true without creating a second post
    const dupRes = await fetch(`${ctx.baseUrl}/api/v1/vlogs`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userA.token}`,
      },
      body: JSON.stringify({
        title: 'User A Video Post',
        mediaKind: 'video',
        videoType: 'upload',
        videoUrl: videoUpload.videoUrl,
        visibility: 'public',
        idempotencyKey: 'idem_video_post_1',
      }),
    });
    assert.equal(dupRes.status, 200);
    const dupData = (await dupRes.json()) as { duplicate: boolean; vlog: any };
    assert.equal(dupData.duplicate, true);
    assert.equal(dupData.vlog.id, videoPost.id);

    // 4. User A uploads and publishes a SINGLE PHOTO post
    const fakeJpg = Buffer.alloc(512, 0x22);
    const photo1 = await uploadMediaBytes(ctx.baseUrl, userA.token, 'p1.jpg', 'image/jpeg', fakeJpg);
    const singlePhotoRes = await fetch(`${ctx.baseUrl}/api/v1/vlogs`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userA.token}`,
      },
      body: JSON.stringify({
        title: 'User A Single Photo',
        mediaKind: 'photo',
        videoUrl: photo1.videoUrl,
        visibility: 'public',
      }),
    });
    assert.equal(singlePhotoRes.status, 201);
    const { vlog: singlePhotoPost } = (await singlePhotoRes.json()) as { vlog: any };
    assert.equal(singlePhotoPost.mediaKind, 'photo');

    // 5. User A uploads and publishes a MULTI-PHOTO CAROUSEL post (2 photos)
    const photo2 = await uploadMediaBytes(ctx.baseUrl, userA.token, 'p2.png', 'image/png', Buffer.alloc(600, 0x33));
    const carouselRes = await fetch(`${ctx.baseUrl}/api/v1/vlogs`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userA.token}`,
      },
      body: JSON.stringify({
        title: 'User A Photo Carousel',
        mediaKind: 'carousel',
        photoUrls: [photo1.videoUrl, photo2.videoUrl],
        visibility: 'public',
      }),
    });
    assert.equal(carouselRes.status, 201);
    const { vlog: carouselPost } = (await carouselRes.json()) as { vlog: any };
    assert.equal(carouselPost.mediaKind, 'carousel');
    assert.equal(carouselPost.photoUrls.length, 2);

    // 6. User A uploads and publishes a VOICE/AUDIO post
    const fakeAudio = Buffer.alloc(800, 0x44);
    const audioUpload = await uploadMediaBytes(ctx.baseUrl, userA.token, 'voice.webm', 'audio/webm', fakeAudio);
    const audioPostRes = await fetch(`${ctx.baseUrl}/api/v1/vlogs`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userA.token}`,
      },
      body: JSON.stringify({
        title: 'User A Voice Note',
        mediaKind: 'audio',
        audioUrl: audioUpload.videoUrl,
        audioDuration: '0:08',
        visibility: 'public',
      }),
    });
    assert.equal(audioPostRes.status, 201);
    const { vlog: audioPost } = (await audioPostRes.json()) as { vlog: any };
    assert.equal(audioPost.mediaKind, 'audio');

    const audioStreamRes = await fetch(`${ctx.baseUrl}${audioUpload.videoUrl}`, {
      headers: { Range: 'bytes=0-63' },
    });
    assert.equal(audioStreamRes.status, 206, 'Audio media must support HTTP 206 Range streaming');

    // 7. User A publishes a PRIVATE post -> hidden from User B
    const privateRes = await fetch(`${ctx.baseUrl}/api/v1/vlogs`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userA.token}`,
      },
      body: JSON.stringify({
        title: 'User A Secret Post',
        mediaKind: 'photo',
        videoUrl: photo1.videoUrl,
        visibility: 'private',
      }),
    });
    assert.equal(privateRes.status, 201);
    const { vlog: privatePost } = (await privateRes.json()) as { vlog: any };

    // User B fetches public feed — sees video, single photo, carousel, audio, NOT private
    const feedResB = await fetch(`${ctx.baseUrl}/api/v1/vlogs`, {
      headers: { authorization: `Bearer ${userB.token}` },
    });
    assert.equal(feedResB.status, 200);
    const feedB = (await feedResB.json()) as { vlogs: any[] };
    const feedIdsB = new Set(feedB.vlogs.map((v) => v.id));
    assert(feedIdsB.has(videoPost.id));
    assert(feedIdsB.has(singlePhotoPost.id));
    assert(feedIdsB.has(carouselPost.id));
    assert(feedIdsB.has(audioPost.id));
    assert(!feedIdsB.has(privatePost.id), 'Private post must NOT appear in User B feed');

    // Direct GET on private post by User B returns 403
    const directPrivB = await fetch(`${ctx.baseUrl}/api/v1/vlogs/${privatePost.id}`, {
      headers: { authorization: `Bearer ${userB.token}` },
    });
    assert.equal(directPrivB.status, 403, 'Direct GET on private post by another user must return 403');

    // 8. Edit & ownership protection
    const editOk = await fetch(`${ctx.baseUrl}/api/v1/vlogs/${videoPost.id}`, {
      method: 'PATCH',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userA.token}`,
      },
      body: JSON.stringify({ title: 'User A Video Post (Edited)' }),
    });
    assert.equal(editOk.status, 200);
    const getEditedB = await fetch(`${ctx.baseUrl}/api/v1/vlogs/${videoPost.id}`, {
      headers: { authorization: `Bearer ${userB.token}` },
    });
    assert.equal(getEditedB.status, 200);
    assert.equal(((await getEditedB.json()) as any).vlog.title, 'User A Video Post (Edited)');

    const unauthorizedEdit = await fetch(`${ctx.baseUrl}/api/v1/vlogs/${videoPost.id}`, {
      method: 'PATCH',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userB.token}`,
      },
      body: JSON.stringify({ title: 'Hacked title' }),
    });
    assert.equal(unauthorizedEdit.status, 403, 'User B must not edit User A post');

    const unauthorizedDelete = await fetch(`${ctx.baseUrl}/api/v1/vlogs/${videoPost.id}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${userB.token}` },
    });
    assert.equal(unauthorizedDelete.status, 403, 'User B must not delete User A post');

    // 9. Interactions & Real Notifications (like -> comment -> reply -> read/mark-all)
    const likeRes = await fetch(`${ctx.baseUrl}/api/v1/vlogs/${videoPost.id}/like`, {
      method: 'POST',
      headers: { authorization: `Bearer ${userB.token}` },
    });
    assert.equal(likeRes.status, 200);

    const commentRes = await fetch(`${ctx.baseUrl}/api/v1/vlogs/${videoPost.id}/comments`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userB.token}`,
      },
      body: JSON.stringify({ text: 'Great video!' }),
    });
    assert.equal(commentRes.status, 201);
    const { comment: userBComment } = (await commentRes.json()) as { comment: { id: string } };

    // User A receives real like + comment notifications
    const notifResA = await fetch(`${ctx.baseUrl}/api/v1/notifications?category=social`, {
      headers: { authorization: `Bearer ${userA.token}` },
    });
    assert.equal(notifResA.status, 200);
    const notifA = (await notifResA.json()) as {
      notifications: Array<{ id: string; type: string; read: boolean }>;
      unreadCount: number;
      fcmConfigured: boolean;
    };
    assert(notifA.notifications.some((n) => n.type === 'like'), 'User A should receive like notification');
    assert(notifA.notifications.some((n) => n.type === 'comment'), 'User A should receive comment notification');
    assert(notifA.unreadCount >= 2);
    assert.equal(notifA.fcmConfigured, false, 'Must honestly report fcmConfigured=false without credentials');

    // Mark one notification read -> unreadCount decrements by 1
    const firstNotifId = notifA.notifications[0].id;
    const markOneRes = await fetch(`${ctx.baseUrl}/api/v1/notifications/${firstNotifId}/read`, {
      method: 'POST',
      headers: { authorization: `Bearer ${userA.token}` },
    });
    assert.equal(markOneRes.status, 200);
    const markOneData = (await markOneRes.json()) as { unreadCount: number };
    assert.equal(markOneData.unreadCount, notifA.unreadCount - 1);

    // Mark all read -> unreadCount becomes 0
    const markAllRes = await fetch(`${ctx.baseUrl}/api/v1/notifications/read`, {
      method: 'POST',
      headers: { authorization: `Bearer ${userA.token}` },
    });
    assert.equal(markAllRes.status, 200);
    assert.equal(((await markAllRes.json()) as any).unreadCount, 0);

    // User A replies to User B's comment -> User B receives real reply notification
    const replyRes = await fetch(`${ctx.baseUrl}/api/v1/vlogs/${videoPost.id}/comments`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userA.token}`,
      },
      body: JSON.stringify({ text: 'Thank you!', parentId: userBComment.id }),
    });
    assert.equal(replyRes.status, 201);
    const notifResB = await fetch(`${ctx.baseUrl}/api/v1/notifications?category=social`, {
      headers: { authorization: `Bearer ${userB.token}` },
    });
    const notifB = (await notifResB.json()) as { notifications: Array<{ type: string }> };
    assert(notifB.notifications.some((n) => n.type === 'reply'), 'User B should receive reply notification');

    // 10. Push Preferences Enforcement (securityNotices locked ON)
    const prefUpdateRes = await fetch(`${ctx.baseUrl}/api/v1/push/preferences`, {
      method: 'PUT',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userA.token}`,
      },
      body: JSON.stringify({
        likes: false,
        newContent: false,
        securityNotices: false, // Attempt to disable MUST be ignored server-side
      }),
    });
    assert.equal(prefUpdateRes.status, 200);
    const { preferences: savedPrefs } = (await prefUpdateRes.json()) as { preferences: any };
    assert.equal(savedPrefs.likes, false);
    assert.equal(savedPrefs.newContent, false);
    assert.equal(savedPrefs.securityNotices, true, 'securityNotices must remain locked ON');

    // User B likes singlePhotoPost -> User A opted out of likes, so NO new like notif should appear
    const likeSuppressedRes = await fetch(`${ctx.baseUrl}/api/v1/vlogs/${singlePhotoPost.id}/like`, {
      method: 'POST',
      headers: { authorization: `Bearer ${userB.token}` },
    });
    assert.equal(likeSuppressedRes.status, 200);
    const notifAfterOptOut = (await (
      await fetch(`${ctx.baseUrl}/api/v1/notifications?category=social`, {
        headers: { authorization: `Bearer ${userA.token}` },
      })
    ).json()) as { unreadCount: number };
    assert.equal(notifAfterOptOut.unreadCount, 0, 'Opted-out like notification must be suppressed server-side');

    // 11. Push Token Registry + Account Switch Detach + Unregister
    const sharedToken = 'fcm_test_token_1234567890_abcdef';
    const regA = await fetch(`${ctx.baseUrl}/api/v1/push/register`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userA.token}`,
      },
      body: JSON.stringify({ token: sharedToken, platform: 'android' }),
    });
    assert.equal(regA.status, 201);

    // Same device switches to User B -> token detaches from User A and moves to User B
    const regB = await fetch(`${ctx.baseUrl}/api/v1/push/register`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userB.token}`,
      },
      body: JSON.stringify({ token: sharedToken, platform: 'android' }),
    });
    assert.equal(regB.status, 201);

    const statusA = (await (
      await fetch(`${ctx.baseUrl}/api/v1/push/status`, {
        headers: { authorization: `Bearer ${userA.token}` },
      })
    ).json()) as { registeredTokensCount: number; fcmConfigured: boolean };
    assert.equal(statusA.registeredTokensCount, 0, 'Token must be detached from old UID on account switch');
    assert.equal(statusA.fcmConfigured, false);

    const unregB = await fetch(`${ctx.baseUrl}/api/v1/push/unregister`, {
      method: 'DELETE',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${userB.token}`,
      },
      body: JSON.stringify({ token: sharedToken }),
    });
    assert.equal(unregB.status, 200);

    // 12. Delete post -> User B gets 404
    const delRes = await fetch(`${ctx.baseUrl}/api/v1/vlogs/${audioPost.id}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${userA.token}` },
    });
    assert.equal(delRes.status, 200);
    const getDeletedB = await fetch(`${ctx.baseUrl}/api/v1/vlogs/${audioPost.id}`, {
      headers: { authorization: `Bearer ${userB.token}` },
    });
    assert.equal(getDeletedB.status, 404, 'Deleted post must return 404 to User B');

    console.log('✅ Social Platform Two-User E2E Suite PASSED (12/12 assertions groups).');
  } finally {
    await ctx.close();
  }
}

runSocialPlatformE2E().catch((err) => {
  console.error('❌ Social Platform E2E failed:', err);
  process.exit(1);
});
