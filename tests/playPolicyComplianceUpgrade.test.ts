import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createJoyEarnServer, issueVerifiedSessionToken } from '../server';
import {
  buildTaskCallbackCanonicalString,
  computeHmacSha256Hex,
} from '../shared/taskMarketplaceApi';
import { handleAdMobWorkerRequest, WorkerEnv, WorkerKvNamespace } from '../worker';
import { APP_VERSION, APP_VERSION_CODE } from '../src/config/appVersion';

async function httpRequest(
  url: string,
  options: { method?: string; headers?: Record<string, string>; body?: unknown } = {}
) {
  const headers: Record<string, string> = { ...(options.headers || {}) };
  let body: string | undefined;
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }
  const resp = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body,
  });
  const text = await resp.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-JSON (HTML/plain text)
  }
  return {
    status: resp.status,
    contentType: resp.headers.get('content-type') || '',
    text,
    json,
  };
}

function createMemoryKv(): WorkerKvNamespace {
  const store = new Map<string, string>();
  return {
    async get(key: string) {
      return store.get(key) ?? null;
    },
    async put(key: string, value: string) {
      store.set(key, value);
    },
  };
}

async function runPlayPolicyComplianceTests() {
  const root = process.cwd();
  const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

  // -------------------------------------------------------------------------
  // 1. Static Production Identity, Target SDK 35 & Policy UI Contracts
  // -------------------------------------------------------------------------
  {
    assert.equal(APP_VERSION, '1.2.1', 'APP_VERSION must remain 1.2.1');
    assert.equal(APP_VERSION_CODE, 3, 'APP_VERSION_CODE must remain 3');

    const gradle = read('android-studio-project/app/build.gradle');
    assert.ok(gradle.includes('applicationId "com.joyearn.rewards.learning"'), 'Package ID preserved');
    assert.ok(gradle.includes('compileSdk 35'), 'compileSdk upgraded to 35');
    assert.ok(gradle.includes('targetSdk 35'), 'targetSdk upgraded to 35');
    assert.ok(gradle.includes('versionCode 3') && gradle.includes('versionName "1.2.1"'), 'Android version preserved');

    const crashlytics = read('src/services/crashlytics.ts');
    assert.ok(crashlytics.includes('targetSdk: 35'), 'Crashlytics customKeys targetSdk updated to 35');

    const admobModal = read('src/components/AdMobRewardedModal.tsx');
    assert.ok(
      admobModal.includes('Decline / Continue Without Ad'),
      'AdMob modal must always show Decline / Continue Without Ad button'
    );
    assert.ok(
      admobModal.includes('Ads never grant wallet points or cash rewards ($0.00)') &&
        admobModal.includes('0 Wallet Pts / $0.00 Cash'),
      'AdMob modal must clearly disclose 0 cash / 0 wallet points'
    );
    assert.equal(
      admobModal.includes('{onDecline && ('),
      false,
      'Decline button must not be gated conditionally'
    );

    const privacyModal = read('src/components/PrivacyPolicyModal.tsx');
    assert.equal(privacyModal.includes('$0.002'), false, 'Legacy $0.002 cash conversion claim removed');
    assert.ok(privacyModal.includes('/delete-account'), 'Privacy modal references /delete-account');
    assert.ok(
      privacyModal.includes('Automated keyword filtering assists moderation and is not 100% accurate'),
      'Privacy modal includes moderation accuracy honesty disclosure'
    );

    const settingsModal = read('src/components/SettingsModal.tsx');
    assert.ok(settingsModal.includes('Target SDK 35'), 'Settings shows Target SDK 35');
    assert.ok(settingsModal.includes('href="/privacy"'), 'Settings links to /privacy');
    assert.ok(settingsModal.includes('href="/terms"'), 'Settings links to /terms');
    assert.ok(settingsModal.includes('href="/delete-account"'), 'Settings links to /delete-account');

    const walletPage = read('src/components/WalletPage.tsx');
    assert.ok(
      walletPage.includes('JoyPoints Loyalty Perks Store'),
      'Wallet includes Non-Cash JoyPoints Loyalty Perks Store'
    );
    assert.ok(
      walletPage.includes('MIN_WITHDRAW_USD'),
      'Wallet preserves existing MIN_WITHDRAW_USD ($100) threshold for legacy USD balance'
    );

    for (const gatedFile of [
      'src/components/CommunitySafetyModal.tsx',
      'src/components/GalleryUploadModal.tsx',
      'src/components/CameraStudioModal.tsx',
      'src/components/VlogsSection.tsx',
      'src/components/TasksPage.tsx',
    ]) {
      const content = read(gatedFile);
      assert.ok(
        content.includes('acceptUgcTerms') || content.includes('hasAcceptedUgcTerms'),
        `${gatedFile} enforces versioned UGC Terms acceptance`
      );
    }

    for (const ugcModerationFile of [
      'src/components/CommunitySafetyModal.tsx',
      'src/components/GalleryUploadModal.tsx',
      'src/components/CameraStudioModal.tsx',
      'src/components/VlogsSection.tsx',
      'src/components/AdminWithdrawalModal.tsx',
    ]) {
      const content = read(ugcModerationFile);
      assert.ok(
        content.includes('not 100% accurate'),
        `${ugcModerationFile} discloses automated moderation limitations`
      );
    }

    console.log('✓ 1. Production identities, Target SDK 35, AdMob decline firewall, Privacy, Wallet & UGC gates verified');
  }

  // -------------------------------------------------------------------------
  // 2. Express Server Integration: Public Legal HTML, Deletion Flow, Erasure & Task Marketplace
  // -------------------------------------------------------------------------
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'joyearn_policy_server_'));
  const callbackSecret = 'test_task_callback_hmac_secret_2026';

  try {
    const { app, store } = await createJoyEarnServer({
      dataDir: tmpDir,
      attachVite: false,
      disableGcpMetadata: true,
      taskCallbackSecret: callbackSecret,
    });

    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = (server.address() as { port: number }).port;
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      const ownerToken = issueVerifiedSessionToken({
        uid: 'uid_owner',
        email: 'joyearnlearner@gmail.com',
        emailVerified: true,
        name: 'JoyEarn Owner',
      });
      const userToken = issueVerifiedSessionToken({
        uid: 'uid_learner_1',
        email: 'learner1@example.com',
        emailVerified: true,
        name: 'Learner One',
      });

      // A. Standalone Public Legal HTML Routes
      for (const route of ['/privacy', '/terms', '/delete-account']) {
        const res = await httpRequest(`${baseUrl}${route}`);
        assert.equal(res.status, 200, `${route} must return 200`);
        assert.ok(res.contentType.includes('text/html'), `${route} must return text/html`);
        assert.ok(res.text.includes('JoyEarn'), `${route} must include JoyEarn branding`);
        assert.ok(res.text.includes('joyearnlearner@gmail.com'), `${route} must include owner contact`);
      }
      const delHtml = await httpRequest(`${baseUrl}/delete-account`);
      assert.ok(delHtml.text.includes('/api/v1/account/delete-request'), '/delete-account wires deletion request API');
      assert.ok(
        delHtml.text.includes('What Data Is Deleted vs. Retained') &&
          delHtml.text.includes('Retained (Minimized / Legal Compliance)')
      );

      // B. Unauthenticated Web Deletion Queue + Owner Lifecycle
      const badDelReq = await httpRequest(`${baseUrl}/api/v1/account/delete-request`, {
        method: 'POST',
        body: { email: 'not-an-email' },
      });
      assert.equal(badDelReq.status, 400);

      const goodDelReq = await httpRequest(`${baseUrl}/api/v1/account/delete-request`, {
        method: 'POST',
        body: { email: 'Learner.Delete@example.com', reason: 'Closing my account' },
      });
      assert.equal(goodDelReq.status, 201);
      assert.equal(goodDelReq.json.ok, true);
      const reqId = goodDelReq.json.request.id;

      const dupDelReq = await httpRequest(`${baseUrl}/api/v1/account/delete-request`, {
        method: 'POST',
        body: { email: 'learner.delete@example.com', reason: 'Retry' },
      });
      assert.equal(dupDelReq.status, 200);
      assert.equal(dupDelReq.json.duplicate, true);

      // Non-owner cannot view queue
      const nonOwnerDelList = await httpRequest(`${baseUrl}/api/v1/account/delete-requests`, {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      assert.equal(nonOwnerDelList.status, 403);

      // Owner views & completes deletion request
      const ownerDelList = await httpRequest(`${baseUrl}/api/v1/account/delete-requests`, {
        headers: { Authorization: `Bearer ${ownerToken}` },
      });
      assert.equal(ownerDelList.status, 200);
      assert.equal(ownerDelList.json.requests.length, 1);

      const ownerDelPatch = await httpRequest(`${baseUrl}/api/v1/account/delete-requests/${reqId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${ownerToken}` },
        body: { status: 'completed', resolutionNote: 'Processed cleanly' },
      });
      assert.equal(ownerDelPatch.status, 200);
      assert.equal(ownerDelPatch.json.request.status, 'completed');

      // C. Authenticated Account Erasure deletes user media/vlogs/notifications while retaining ledger records
      store.writeCollection('vlogs', [
        { id: 'vlog_u1', uid: 'uid_learner_1', title: 'My Vlog', comments: [] },
        { id: 'vlog_other', uid: 'uid_other', title: 'Other Vlog', comments: [] },
      ]);
      const eraseRes = await httpRequest(`${baseUrl}/api/v1/account`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${userToken}` },
      });
      assert.equal(eraseRes.status, 200);
      assert.equal(eraseRes.json.deleted, true);
      const remainingVlogs = store.readCollection<any[]>('vlogs', []);
      assert.equal(remainingVlogs.length, 1);
      assert.equal(remainingVlogs[0].id, 'vlog_other');

      // D. Repeat-Offender Flagging + Honesty Note on Moderation Endpoint
      for (const reason of ['Spam', 'Misleading', 'Abuse']) {
        await httpRequest(`${baseUrl}/api/v1/safety/report`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${userToken}` },
          body: { vlogId: 'vlog_other', reason },
        });
      }
      const modRes = await httpRequest(`${baseUrl}/api/v1/admin/moderation`, {
        headers: { Authorization: `Bearer ${ownerToken}` },
      });
      assert.equal(modRes.status, 200);
      assert.ok(modRes.json.flaggedCreators.some((c: any) => c.uid === 'uid_other' && c.flagCount >= 3));
      assert.ok(modRes.json.automatedFilterNote.includes('not 100% accurate'));

      // E. Genuine Task Marketplace Lifecycle (Express)
      // 1) Non-owner rejected from creating campaign
      const nonOwnerCreate = await httpRequest(`${baseUrl}/api/v1/tasks/owner/campaigns`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
        body: { advertiserName: 'Acme', title: 'Test', description: 'Desc' },
      });
      assert.equal(nonOwnerCreate.status, 403);

      // 2) Owner creates hmac_callback campaign scoped to US & PK, maxCompletions=1
      const createCmp = await httpRequest(`${baseUrl}/api/v1/tasks/owner/campaigns`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${ownerToken}` },
        body: {
          advertiserName: 'Khan Academy Partner',
          title: 'Complete Algebra Partner Quiz',
          description: 'Visit the partner page and complete module 1.',
          instructions: 'Complete module 1 and return confirmation code.',
          taskType: 'educational',
          destinationUrl: 'https://example.org/algebra-quiz',
          verificationMethod: 'hmac_callback',
          rewardJoyPoints: 250,
          budgetUsd: 5,
          maxCompletions: 1,
          countryEligibility: ['PK', 'US'],
          startDate: '2025-01-01',
          endDate: '2028-12-31',
          paymentStatus: 'manually_verified',
          invoicePaidUsd: 5,
        },
      });
      assert.equal(createCmp.status, 201);
      const taskId = createCmp.json.campaign.id;

      // 3) Country eligibility check
      const listDe = await httpRequest(`${baseUrl}/api/v1/tasks/marketplace?country=DE`);
      assert.equal(listDe.status, 200);
      assert.equal(listDe.json.campaigns.length, 0);

      const listPk = await httpRequest(`${baseUrl}/api/v1/tasks/marketplace?country=PK`);
      assert.equal(listPk.status, 200);
      assert.equal(listPk.json.campaigns.length, 1);

      // 4) Start task
      const startRes = await httpRequest(`${baseUrl}/api/v1/tasks/marketplace/${taskId}/start`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
        body: { country: 'PK' },
      });
      assert.equal(startRes.status, 201);
      assert.equal(startRes.json.submission.state, 'STARTED');

      // 5) Submit without termsAccepted fails (400)
      const submitNoTerms = await httpRequest(`${baseUrl}/api/v1/tasks/marketplace/${taskId}/submit`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
        body: { proofNote: 'Finished module 1', country: 'PK', termsAccepted: false },
      });
      assert.equal(submitNoTerms.status, 400);

      // 6) Submit with termsAccepted succeeds -> PENDING_VERIFICATION
      const submitOk = await httpRequest(`${baseUrl}/api/v1/tasks/marketplace/${taskId}/submit`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
        body: { proofNote: 'Finished module 1 score 9/10', country: 'PK', termsAccepted: true },
      });
      assert.equal(submitOk.status, 200);
      assert.equal(submitOk.json.submission.state, 'PENDING_VERIFICATION');

      // 7) Invalid HMAC callback -> 401 + logs fraudAlert
      const badCb = await httpRequest(`${baseUrl}/api/v1/tasks/callback`, {
        method: 'POST',
        body: {
          taskId,
          uid: 'uid_learner_1',
          idempotencyKey: 'idem_1',
          signature: '0000badbeef',
          status: 'approved',
        },
      });
      assert.equal(badCb.status, 401);

      // 8) Valid HMAC callback -> REWARD_CREDITED & auto-exhausts campaign (maxCompletions = 1)
      const canonical = buildTaskCallbackCanonicalString({
        taskId,
        uid: 'uid_learner_1',
        idempotencyKey: 'idem_1',
        status: 'approved',
        externalTxId: '',
      });
      const validSig = await computeHmacSha256Hex(callbackSecret, canonical);
      const goodCb = await httpRequest(`${baseUrl}/api/v1/tasks/callback`, {
        method: 'POST',
        body: {
          taskId,
          uid: 'uid_learner_1',
          idempotencyKey: 'idem_1',
          signature: validSig,
          status: 'approved',
        },
      });
      assert.equal(goodCb.status, 200);
      assert.equal(goodCb.json.submission.state, 'REWARD_CREDITED');
      assert.equal(goodCb.json.creditedJoyPoints, 250);
      assert.equal(goodCb.json.campaign.status, 'exhausted');

      // 9) Replay with same idempotencyKey deduplicates safely
      const replayCb = await httpRequest(`${baseUrl}/api/v1/tasks/callback`, {
        method: 'POST',
        body: {
          taskId,
          uid: 'uid_learner_1',
          idempotencyKey: 'idem_1',
          signature: validSig,
          status: 'approved',
        },
      });
      assert.equal(replayCb.status, 200);
      assert.equal(replayCb.json.duplicate, true);

      // 10) Owner overview confirms collected cash, fraud alert from bad signature & audit logs
      const ownerOverview = await httpRequest(`${baseUrl}/api/v1/tasks/owner/overview`, {
        headers: { Authorization: `Bearer ${ownerToken}` },
      });
      assert.equal(ownerOverview.status, 200);
      assert.equal(ownerOverview.json.stats.verifiedCompletions, 1);
      assert.equal(ownerOverview.json.stats.collectedTaskCashUsd, 5);
      assert.ok(ownerOverview.json.fraudAlerts.length >= 1, 'Invalid HMAC logged a fraud alert');
      assert.ok(ownerOverview.json.auditLogs.length >= 2, 'Audit logs recorded lifecycle');

      console.log('✓ 2. Express server legal HTML, deletion queue, account erasure & task marketplace HMAC lifecycle verified');
    } finally {
      server.close();
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // -------------------------------------------------------------------------
  // 3. Cloudflare Worker Parity: Legal HTML Routes, Deletion Queue & Task Marketplace
  // -------------------------------------------------------------------------
  {
    const kv = createMemoryKv();
    const env: WorkerEnv = {
      ADMOB_SSV_KV: kv,
      TASK_CALLBACK_HMAC_SECRET: 'worker_secret_2026',
    };
    const deps = {
      verifyFirebaseBearerToken: async (token: string) => {
        if (token === 'owner_tok') {
          return { uid: 'uid_owner', email: 'joyearnlearner@gmail.com', emailVerified: true };
        }
        if (token === 'user_tok') {
          return { uid: 'uid_w_user', email: 'wuser@example.com', emailVerified: true };
        }
        return null;
      },
    };

    const workerPriv = await handleAdMobWorkerRequest(
      new Request('https://joyearn.fatimakiduniya362.workers.dev/privacy'),
      env,
      undefined,
      deps
    );
    assert.equal(workerPriv.status, 200);
    assert.ok((workerPriv.headers.get('content-type') || '').includes('text/html'));
    const privHtml = await workerPriv.text();
    assert.ok(privHtml.includes('Privacy Policy &amp; Data Safety Disclosure') && privHtml.includes('joyearnlearner@gmail.com'));

    const workerDelReq = await handleAdMobWorkerRequest(
      new Request('https://joyearn.fatimakiduniya362.workers.dev/api/v1/account/delete-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'workeruser@example.com', reason: 'Done using app' }),
      }),
      env,
      undefined,
      deps
    );
    assert.equal(workerDelReq.status, 201);

    // Owner creates owner_manual task campaign on Worker
    const createWorkerTask = await handleAdMobWorkerRequest(
      new Request('https://joyearn.fatimakiduniya362.workers.dev/api/v1/tasks/owner/campaigns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer owner_tok',
        },
        body: JSON.stringify({
          advertiserName: 'EcoLearn',
          title: 'Read Partner Guide',
          description: 'Read guide and summarize key takeaway.',
          instructions: 'Open link and summarize your key learning point.',
          taskType: 'sponsored_action',
          destinationUrl: 'https://example.com/guide',
          verificationMethod: 'owner_manual',
          rewardJoyPoints: 100,
          budgetUsd: 10,
          maxCompletions: 5,
          countryEligibility: ['ALL'],
          startDate: '2025-01-01',
          endDate: '2028-12-31',
          paymentStatus: 'invoice_pending',
        }),
      }),
      env,
      undefined,
      deps
    );
    assert.equal(createWorkerTask.status, 201);
    const workerCmp: any = await createWorkerTask.json();
    const wTaskId = workerCmp.campaign.id;

    // User starts and submits owner_manual task
    const wStart = await handleAdMobWorkerRequest(
      new Request(`https://joyearn.fatimakiduniya362.workers.dev/api/v1/tasks/marketplace/${wTaskId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer user_tok' },
        body: JSON.stringify({ country: 'US' }),
      }),
      env,
      undefined,
      deps
    );
    assert.equal(wStart.status, 201);

    const wSubmit = await handleAdMobWorkerRequest(
      new Request(`https://joyearn.fatimakiduniya362.workers.dev/api/v1/tasks/marketplace/${wTaskId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer user_tok' },
        body: JSON.stringify({ proofNote: 'Summary submitted!', country: 'US', termsAccepted: true }),
      }),
      env,
      undefined,
      deps
    );
    assert.equal(wSubmit.status, 200);
    const subData: any = await wSubmit.json();
    const subId = subData.submission.id;

    // Owner manually approves submission -> REWARD_CREDITED
    const wApprove = await handleAdMobWorkerRequest(
      new Request(`https://joyearn.fatimakiduniya362.workers.dev/api/v1/tasks/owner/submissions/${subId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner_tok' },
        body: JSON.stringify({ decision: 'approve' }),
      }),
      env,
      undefined,
      deps
    );
    assert.equal(wApprove.status, 200);
    const approvedBody: any = await wApprove.json();
    assert.equal(approvedBody.submission.state, 'REWARD_CREDITED');

    // Invoice was invoice_pending -> collectedTaskCashUsd must be 0, unpaidTaskInvoicesUsd = 10
    const wOverview = await handleAdMobWorkerRequest(
      new Request('https://joyearn.fatimakiduniya362.workers.dev/api/v1/tasks/owner/overview', {
        headers: { Authorization: 'Bearer owner_tok' },
      }),
      env,
      undefined,
      deps
    );
    assert.equal(wOverview.status, 200);
    const wStats: any = await wOverview.json();
    assert.equal(wStats.stats.collectedTaskCashUsd, 0);
    assert.equal(wStats.stats.unpaidTaskInvoicesUsd, 10);

    console.log('✓ 3. Cloudflare Worker legal routes, deletion queue & manual task approval parity verified');
  }

  console.log('\n🎉 ALL PLAY POLICY COMPLIANCE & TASK MARKETPLACE CHECKS PASSED!');
}

runPlayPolicyComplianceTests().catch((err) => {
  console.error('FAILED:', err);
  process.exit(1);
});
