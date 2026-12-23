import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Mock minimal browser globals for Node tsx runtime BEFORE importing services
const memoryStorage = new Map<string, string>();
const mockLocalStorage = {
  getItem: (k: string) => memoryStorage.get(k) ?? null,
  setItem: (k: string, v: string) => {
    memoryStorage.set(k, String(v));
  },
  removeItem: (k: string) => {
    memoryStorage.delete(k);
  },
  clear: () => memoryStorage.clear(),
};

if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = globalThis;
}
if (typeof (globalThis as any).localStorage === 'undefined') {
  (globalThis as any).localStorage = mockLocalStorage;
}
if (typeof (globalThis as any).navigator === 'undefined') {
  (globalThis as any).navigator = { onLine: true, language: 'en-US', userAgent: 'node-test' };
}

import {
  VlogItem,
  checkVlogContentSafety,
  fetchApprovedVlogsPage,
  getApprovedVlogs,
  getPlayableVlogUrl,
  getUserVlogs,
  updateVlogCommentPrivacy,
  getVlogComments,
  addVlogComment,
  deleteVlogComment,
  toggleReelLike,
  getLikedReelIds,
  getEffectiveReelLikeCount,
  blockCreator,
} from '../src/services/vlogService';
import {
  setPlatformApiSessionToken,
  clearPlatformApiSession,
} from '../src/services/platformApiService';

const USER_A = {
  uid: 'uid_user_a_creator',
  name: 'User A Creator',
  photoURL: 'https://example.com/avatars/user-a.jpg',
};

const USER_B = {
  uid: 'uid_user_b_viewer',
  name: 'User B Viewer',
  photoURL: 'https://example.com/avatars/user-b.jpg',
};

const USER_C = {
  uid: 'uid_user_c_other',
  name: 'User C Other',
  photoURL: 'https://example.com/avatars/user-c.jpg',
};

function seedMirrorVlogs(items: VlogItem[]) {
  mockLocalStorage.setItem('joyearn_local_mirror_vlogs', JSON.stringify(items));
  mockLocalStorage.removeItem('joyearn_vlogs_feed_cache');
  mockLocalStorage.removeItem('joyearn_vlogs_feed_cache_time');
}

async function runVlogTwoUserE2ESuite() {
  console.log('Running Public Vlog Feed, Real Likes & Comment Privacy Two-User E2E Suite...');
  const root = process.cwd();
  memoryStorage.clear();

  // Seed User A's public vlog plus excluded private, pending, rejected, blocked, and reported vlogs
  const publicVlogA: VlogItem = {
    id: 'vlog_user_a_public_1',
    uid: USER_A.uid,
    creatorName: USER_A.name,
    creatorPhotoURL: USER_A.photoURL,
    title: 'User A Morning Herb Garden Tour',
    description: 'Fresh mint, basil, and coriander growing in sunny pots.',
    category: 'gardening',
    videoType: 'upload',
    videoUrl: 'https://firebasestorage.googleapis.com/v0/b/test/o/public_vlogs%2Fgarden.mp4?alt=media',
    thumbnail: 'https://example.com/thumbs/garden.jpg',
    duration: '0:42',
    isShort: true,
    status: 'approved',
    visibility: 'public',
    commentPrivacy: 'public',
    reportCount: 0,
    likeCount: 0,
    commentCount: 0,
    createdAt: '2026-11-29T08:00:00.000Z',
  };

  const privateVlogA: VlogItem = {
    ...publicVlogA,
    id: 'vlog_user_a_private_hidden',
    title: 'User A Private Draft Vlog',
    visibility: 'private',
    createdAt: '2026-11-29T07:50:00.000Z',
  };

  const pendingVlogA: VlogItem = {
    ...publicVlogA,
    id: 'vlog_user_a_pending_hidden',
    title: 'User A Pending Vlog',
    status: 'pending',
    createdAt: '2026-11-29T07:40:00.000Z',
  };

  const rejectedVlogA: VlogItem = {
    ...publicVlogA,
    id: 'vlog_user_a_rejected_hidden',
    title: 'User A Rejected Vlog',
    status: 'rejected',
    createdAt: '2026-11-29T07:30:00.000Z',
  };

  const reportedOutVlog: VlogItem = {
    ...publicVlogA,
    id: 'vlog_reported_auto_hidden',
    title: 'Auto Hidden Reported Vlog',
    reportCount: 3,
    createdAt: '2026-11-29T07:20:00.000Z',
  };

  const blockedCreatorVlog: VlogItem = {
    ...publicVlogA,
    id: 'vlog_blocked_creator_hidden',
    uid: 'uid_blocked_creator_xyz',
    creatorName: 'Blocked Creator',
    title: 'Blocked Creator Video',
    createdAt: '2026-11-29T07:10:00.000Z',
  };

  seedMirrorVlogs([
    publicVlogA,
    privateVlogA,
    pendingVlogA,
    rejectedVlogA,
    reportedOutVlog,
    blockedCreatorVlog,
  ]);
  blockCreator('uid_blocked_creator_xyz');

  // -------------------------------------------------------------------------
  // TEST 1 & 2: User A uploads public vlog -> User B sees it in public feed;
  // private, pending, rejected, blocked, and >=3-reported vlogs are excluded.
  // -------------------------------------------------------------------------
  {
    const userBFeed = await getApprovedVlogs(true);
    const seenA = userBFeed.find((v) => v.id === publicVlogA.id);
    assert.ok(seenA, 'User B must see User A uploaded public vlog in the main feed');
    assert.equal(seenA.creatorName, USER_A.name);
    assert.equal(seenA.creatorPhotoURL, USER_A.photoURL);
    assert.equal(seenA.title, publicVlogA.title);
    assert.equal(seenA.description, publicVlogA.description);
    assert.equal(seenA.visibility, 'public');
    assert.equal(seenA.commentPrivacy, 'public');

    assert.equal(userBFeed.some((v) => v.id === privateVlogA.id), false, 'Private vlog must not appear to User B');
    assert.equal(userBFeed.some((v) => v.id === pendingVlogA.id), false, 'Pending vlog must not appear in public feed');
    assert.equal(userBFeed.some((v) => v.id === rejectedVlogA.id), false, 'Rejected vlog must not appear in public feed');
    assert.equal(userBFeed.some((v) => v.id === reportedOutVlog.id), false, '3+ reported vlog must not appear in public feed');
    assert.equal(userBFeed.some((v) => v.id === blockedCreatorVlog.id), false, 'Blocked creator vlog must not appear');

    // Pagination loader still includes User A's vlog cleanly
    const page1 = await fetchApprovedVlogsPage({ pageSize: 10, forceRefresh: true });
    assert.ok(page1.vlogs.some((v) => v.id === publicVlogA.id));

    // User A still sees all their own submissions (approved, private, pending, rejected) in My Vlogs
    const userAOwn = await getUserVlogs(USER_A.uid);
    assert.ok(userAOwn.some((v) => v.id === publicVlogA.id));
    assert.ok(userAOwn.some((v) => v.id === pendingVlogA.id));
    console.log('PASS: Tests 1-2 User A public vlog visible to User B; private/pending/rejected/blocked/reported excluded');
  }

  // -------------------------------------------------------------------------
  // TEST 3: User B resolves playable video URL cleanly
  // -------------------------------------------------------------------------
  {
    const playableUrl = await getPlayableVlogUrl(publicVlogA);
    assert.equal(playableUrl, publicVlogA.videoUrl);
    console.log('PASS: Test 3 Playable HTTPS video URL resolves cleanly for User B');
  }

  // -------------------------------------------------------------------------
  // TEST 4: Per-user Likes & Unlikes persist cleanly across accounts/sessions
  // -------------------------------------------------------------------------
  {
    assert.equal(getLikedReelIds(USER_B.uid).includes(publicVlogA.id), false);
    const likeRes = toggleReelLike(publicVlogA, USER_B.uid);
    assert.equal(likeRes.liked, true);
    assert.equal(likeRes.count, 1);
    assert.equal(getLikedReelIds(USER_B.uid).includes(publicVlogA.id), true);
    // Switching to User C must NOT inherit User B's liked state
    assert.equal(getLikedReelIds(USER_C.uid).includes(publicVlogA.id), false);
    assert.equal(getEffectiveReelLikeCount(publicVlogA), 1);

    // Re-login User B still shows liked, then unlike returns to 0
    assert.equal(getLikedReelIds(USER_B.uid).includes(publicVlogA.id), true);
    const unlikeRes = toggleReelLike(publicVlogA, USER_B.uid);
    assert.equal(unlikeRes.liked, false);
    assert.equal(unlikeRes.count, 0);
    assert.equal(getEffectiveReelLikeCount(publicVlogA), 0);
    console.log('PASS: Test 4 Real per-user Like/Unlike tracking isolated across accounts and persists');
  }

  // -------------------------------------------------------------------------
  // TEST 5: User B posts a comment when commentPrivacy === 'public';
  // empty, duplicate spam, and unsafe comments are rejected.
  // Backed by an in-memory stub matching the real /api/v1/vlogs/:id/comments contract
  // (production vlogService no longer falls back to fake localStorage comments).
  // -------------------------------------------------------------------------
  let postedCommentId = '';
  const origFetch = globalThis.fetch;
  let activeMockUid = USER_B.uid;
  const mockCommentsStore: Array<{
    id: string;
    vlogId: string;
    uid: string;
    authorName: string;
    authorPhotoURL: string;
    text: string;
    createdAt: string;
  }> = [];
  const getMirrorPrivacy = (vlogId: string): 'public' | 'private' => {
    try {
      const arr = JSON.parse(mockLocalStorage.getItem('joyearn_local_mirror_vlogs') || '[]') as VlogItem[];
      return arr.find((v) => v.id === vlogId)?.commentPrivacy === 'private' ? 'private' : 'public';
    } catch {
      return 'public';
    }
  };
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const method = (init?.method || 'GET').toUpperCase();
    const listMatch = urlStr.match(/\/api\/v1\/vlogs\/([^/?]+)\/comments$/);
    const itemMatch = urlStr.match(/\/api\/v1\/vlogs\/([^/?]+)\/comments\/([^/?]+)$/);
    const jsonResp = (status: number, body: unknown) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });

    if (listMatch && method === 'GET') {
      const vId = decodeURIComponent(listMatch[1]);
      const privacy = getMirrorPrivacy(vId);
      const isOwner = activeMockUid === USER_A.uid;
      if (privacy === 'private' && !isOwner) {
        return jsonResp(403, { error: 'Comments are private for this vlog.' });
      }
      const rows = mockCommentsStore.filter((c) => c.vlogId === vId);
      return jsonResp(200, {
        privacy,
        canView: true,
        canPost: true,
        comments: rows,
        totalCount: rows.length,
      });
    }

    if (listMatch && method === 'POST') {
      const vId = decodeURIComponent(listMatch[1]);
      const privacy = getMirrorPrivacy(vId);
      if (privacy === 'private' && activeMockUid !== USER_A.uid) {
        return jsonResp(403, { error: 'Comments are private for this vlog.' });
      }
      const body = init?.body ? JSON.parse(String(init.body)) : {};
      const comment = {
        id: `cmt_mock_${mockCommentsStore.length + 1}`,
        vlogId: vId,
        uid: activeMockUid,
        authorName: String(body.authorName || 'User'),
        authorPhotoURL: String(body.authorPhotoURL || ''),
        text: String(body.text || ''),
        createdAt: new Date().toISOString(),
      };
      mockCommentsStore.push(comment);
      const total = mockCommentsStore.filter((c) => c.vlogId === vId).length;
      return jsonResp(201, { comment, commentCount: total });
    }

    if (itemMatch && method === 'DELETE') {
      const vId = decodeURIComponent(itemMatch[1]);
      const cId = decodeURIComponent(itemMatch[2]);
      const idx = mockCommentsStore.findIndex((c) => c.vlogId === vId && c.id === cId);
      if (idx === -1) return jsonResp(404, { error: 'Comment not found.' });
      const target = mockCommentsStore[idx];
      if (activeMockUid !== USER_A.uid && activeMockUid !== target.uid) {
        return jsonResp(403, { error: 'Not allowed to delete this comment.' });
      }
      mockCommentsStore.splice(idx, 1);
      const total = mockCommentsStore.filter((c) => c.vlogId === vId).length;
      return jsonResp(200, { ok: true, deleted: true, commentCount: total });
    }

    return jsonResp(404, { error: 'Not found' });
  }) as typeof fetch;

  const origLocation = (globalThis as any).window.location;
  (globalThis as any).window.location = {
    origin: 'https://joyearn.fatimakiduniya362.workers.dev',
    hostname: 'joyearn.fatimakiduniya362.workers.dev',
    protocol: 'https:',
  };
  const setMockActor = (uid: string) => {
    activeMockUid = uid;
    setPlatformApiSessionToken(`test-token-${uid}`, uid);
  };

  try {
    {
      setMockActor(USER_B.uid);
      const beforeComments = await getVlogComments(publicVlogA.id, USER_B.uid, publicVlogA);
      assert.equal(beforeComments.privacy, 'public');
      assert.equal(beforeComments.canView, true);
      assert.equal(beforeComments.canPost, true);

      const emptyAttempt = await addVlogComment({
        vlogId: publicVlogA.id,
        uid: USER_B.uid,
        authorName: USER_B.name,
        authorPhotoURL: USER_B.photoURL,
        text: '   ',
        vlogHint: publicVlogA,
      });
      assert.equal(emptyAttempt.success, false, 'Empty comment must be rejected');

      const unsafeAttempt = await addVlogComment({
        vlogId: publicVlogA.id,
        uid: USER_B.uid,
        authorName: USER_B.name,
        text: 'You should try this casino gambling trick',
        vlogHint: publicVlogA,
      });
      assert.equal(unsafeAttempt.success, false, 'Prohibited safety keyword must be rejected');
      assert.equal(checkVlogContentSafety('gamble now', '').isSafe, false);

      const postRes = await addVlogComment({
        vlogId: publicVlogA.id,
        uid: USER_B.uid,
        authorName: USER_B.name,
        authorPhotoURL: USER_B.photoURL,
        text: 'Your balcony mint looks so fresh and healthy!',
        vlogHint: publicVlogA,
      });
      assert.equal(postRes.success, true);
      assert.ok(postRes.comment?.id);
      postedCommentId = postRes.comment!.id;
      assert.equal(postRes.comment?.authorName, USER_B.name);
      assert.equal(postRes.comment?.authorPhotoURL, USER_B.photoURL);
      assert.equal(postRes.commentCount, 1);

      // Immediate rapid duplicate spam attempt must be blocked
      const spamRes = await addVlogComment({
        vlogId: publicVlogA.id,
        uid: USER_B.uid,
        authorName: USER_B.name,
        text: 'Your balcony mint looks so fresh and healthy!',
        vlogHint: publicVlogA,
      });
      assert.equal(spamRes.success, false, 'Rapid duplicate spam submission must be blocked');

      setMockActor(USER_C.uid);
      const afterComments = await getVlogComments(publicVlogA.id, USER_C.uid);
      assert.equal(afterComments.canView, true);
      assert.equal(afterComments.comments.length, 1);
      assert.equal(afterComments.comments[0].id, postedCommentId);
      console.log('PASS: Test 5 Public comments created with avatar/name; empty/spam/unsafe blocked');
    }

    // -------------------------------------------------------------------------
    // TEST 6, 7, 8, 9: User A switches comments to Private; User B CANNOT read/post,
    // User A STILL reads/deletes private comments, AND the public vlog ITSELF stays Public!
    // -------------------------------------------------------------------------
    {
      // Non-owner User B cannot flip User A's commentPrivacy
      const nonOwnerToggle = await updateVlogCommentPrivacy({
        vlogId: publicVlogA.id,
        ownerUid: USER_B.uid,
        commentPrivacy: 'private',
      });
      assert.equal(nonOwnerToggle.success, false, 'Non-owner must be denied commentPrivacy changes');

      // Owner User A switches comments to private
      const ownerToggle = await updateVlogCommentPrivacy({
        vlogId: publicVlogA.id,
        ownerUid: USER_A.uid,
        commentPrivacy: 'private',
      });
      assert.equal(ownerToggle.success, true);
      assert.equal(ownerToggle.commentPrivacy, 'private');

      // Public vlog ITSELF MUST remain visible in User B's feed!
      const feedAfterPrivateComments = await getApprovedVlogs(true);
      const stillPublic = feedAfterPrivateComments.find((v) => v.id === publicVlogA.id);
      assert.ok(stillPublic, 'Public vlog must stay public in feed even when commentPrivacy is private');
      assert.equal(stillPublic.commentPrivacy, 'private');

      // User B is blocked from reading private comments and gets the exact private notice
      setMockActor(USER_B.uid);
      const userBPrivateCheck = await getVlogComments(publicVlogA.id, USER_B.uid);
      assert.equal(userBPrivateCheck.privacy, 'private');
      assert.equal(userBPrivateCheck.canView, false);
      assert.equal(userBPrivateCheck.canPost, false);
      assert.equal(userBPrivateCheck.comments.length, 0);
      assert.equal(userBPrivateCheck.deniedMessage, 'Comments are private for this vlog.');

      // User B is also blocked from posting when commentPrivacy is private
      const userBPostWhilePrivate = await addVlogComment({
        vlogId: publicVlogA.id,
        uid: USER_B.uid,
        authorName: USER_B.name,
        text: 'Trying to bypass private comment lock',
      });
      assert.equal(userBPostWhilePrivate.success, false);
      assert.equal(userBPostWhilePrivate.error, 'Comments are private for this vlog.');

      // User A (the owner) CAN still view existing private comments!
      setMockActor(USER_A.uid);
      const userAOwnerView = await getVlogComments(publicVlogA.id, USER_A.uid);
      assert.equal(userAOwnerView.privacy, 'private');
      assert.equal(userAOwnerView.canView, true);
      assert.equal(userAOwnerView.canPost, true);
      assert.equal(userAOwnerView.comments.length, 1);
      assert.equal(userAOwnerView.comments[0].id, postedCommentId);

      // Unrelated User C cannot delete User B's comment on User A's vlog
      setMockActor(USER_C.uid);
      const unauthorizedDelete = await deleteVlogComment({
        vlogId: publicVlogA.id,
        commentId: postedCommentId,
        requesterUid: USER_C.uid,
      });
      assert.equal(unauthorizedDelete.success, false);

      // Owner User A can delete User B's comment and decrements commentCount cleanly
      setMockActor(USER_A.uid);
      const ownerDelete = await deleteVlogComment({
        vlogId: publicVlogA.id,
        commentId: postedCommentId,
        requesterUid: USER_A.uid,
      });
      assert.equal(ownerDelete.success, true);

      const userAOwnerAfterDelete = await getVlogComments(publicVlogA.id, USER_A.uid);
      assert.equal(userAOwnerAfterDelete.comments.length, 0);
      console.log('PASS: Tests 6-9 Private comments enforced while vlog stays public; owner reads & deletes cleanly');
    }
  } finally {
    globalThis.fetch = origFetch;
    (globalThis as any).window.location = origLocation;
    clearPlatformApiSession();
  }

  // -------------------------------------------------------------------------
  // TEST 10: Firestore Rules, Blueprint, and UI Component Wiring Verification
  // -------------------------------------------------------------------------
  {
    const rulesSrc = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
    // Verify comment privacy enforcement exists directly in firestore.rules
    assert.ok(rulesSrc.includes("match /comments/{commentId}"), 'firestore.rules must match /vlogs/{vlogId}/comments/{commentId}');
    assert.ok(
      rulesSrc.includes("get(/databases/$(database)/documents/vlogs/$(vlogId)).data.uid == request.auth.uid"),
      'firestore.rules must restrict private comments read/create to vlog owner'
    );
    assert.ok(
      rulesSrc.includes("resource.data.diff(resource.data).affectedKeys().hasOnly(['commentPrivacy'])") ||
        rulesSrc.includes("request.resource.data.diff(resource.data).affectedKeys().hasOnly(['commentPrivacy'])"),
      'firestore.rules must permit owner-only commentPrivacy toggle'
    );
    assert.ok(
      rulesSrc.includes("existsAfter(/databases/$(database)/documents/vlogs/$(vlogId)/likes/$(request.auth.uid))"),
      'firestore.rules must enforce atomic 1-like-per-user via exists/existsAfter'
    );
    assert.ok(
      rulesSrc.includes("request.auth.token.email.lower() == 'joyearnlearner@gmail.com'"),
      'Admin rule email joyearnlearner@gmail.com must remain intact'
    );
    assert.ok(rulesSrc.includes('match /withdrawals/{withdrawalId}'), 'Withdrawals rules must remain untouched');
    assert.ok(rulesSrc.includes('match /users/{userId}'), 'User wallet rules must remain untouched');

    // Verify all upload & viewer components wire commentPrivacy and creatorPhotoURL
    const requiredUiChecks: Array<[string, string[]]> = [
      ['firebase-blueprint.json', ['commentPrivacy', 'VlogComment', 'creatorPhotoURL']],
      ['src/components/WatchPage.tsx', ['fetchApprovedVlogsPage', 'getVlogComments', 'addVlogComment', 'updateVlogCommentPrivacy', 'Comments are private for this vlog.']],
      ['src/components/VlogsSection.tsx', ['getVlogComments', 'addVlogComment', 'updateVlogCommentPrivacy', 'creatorPhotoURL', 'Comments are private for this vlog.']],
      ['src/components/ReelsViewer.tsx', ['getVlogComments', 'addVlogComment', 'updateVlogCommentPrivacy', 'Comments are private for this vlog.']],
      ['src/components/VlogShortsModal.tsx', ['fetchApprovedVlogsPage', 'toggleVlogLike', 'getVlogComments', 'commentPrivacy', 'Comments are private for this vlog.']],
      ['src/components/GalleryUploadModal.tsx', ['commentPrivacy', "useState<'public' | 'private' | 'unlisted'>('public')", 'visibility,']],
      ['src/components/CameraStudioModal.tsx', ['commentPrivacy', 'Public Comments', 'Private (Only Me)']],
      ['src/App.tsx', ['handlePublishCameraVlog', 'creatorPhotoURL', 'commentPrivacy']],
    ];

    for (const [relPath, markers] of requiredUiChecks) {
      const content = fs.readFileSync(path.join(root, relPath), 'utf8');
      for (const marker of markers) {
        assert.ok(content.includes(marker), `${relPath} missing expected wiring: ${marker}`);
      }
    }

    console.log('PASS: Test 10 firestore.rules, blueprint, and all 7 UI components verified');
  }

  console.log('\nALL TWO-USER VLOG FEED, LIKES & COMMENT PRIVACY E2E TESTS PASSED!');
}

runVlogTwoUserE2ESuite()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
