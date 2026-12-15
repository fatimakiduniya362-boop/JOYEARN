/**
 * Standalone Public HTML Legal Pages & Account Deletion Web Portal
 * Shared across Node.js/Express (server.ts) and Cloudflare Worker (worker.ts)
 * so Google Play Console URLs work without requiring client-side JS or sign-in.
 */

export const JOYEARN_OWNER_EMAIL = 'joyearnlearner@gmail.com';
export const JOYEARN_PUBLIC_ORIGIN = 'https://joyearn.fatimakiduniya362.workers.dev';
export const JOYEARN_PACKAGE_ID = 'com.joyearn.rewards.learning';

export type AccountDeletionRequestStatus = 'pending' | 'in_progress' | 'completed' | 'rejected';

export interface WebAccountDeletionRequest {
  id: string;
  email: string;
  uid?: string;
  reason?: string;
  source: 'web_portal' | 'in_app';
  status: AccountDeletionRequestStatus;
  createdAt: string;
  updatedAt: string;
  reviewedBy?: string;
  resolutionNote?: string;
}

export interface LegalComplianceState {
  deletionRequests: WebAccountDeletionRequest[];
}

export function createInitialLegalComplianceState(): LegalComplianceState {
  return { deletionRequests: [] };
}

export interface LegalStorageAdapter {
  readState(): Promise<LegalComplianceState>;
  writeState(state: LegalComplianceState): Promise<void>;
}

export function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderDocumentShell(title: string, badge: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — JoyEarn</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #fdf2f8;
      --surface: #ffffff;
      --text: #0f172a;
      --muted: #475569;
      --accent: #ec0078;
      --accent-dark: #9d174d;
      --border: #fbcfe8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: linear-gradient(180deg, #fff1f2 0%, #fdf2f8 100%);
      color: var(--text);
      line-height: 1.6;
      padding: 24px 16px 56px;
    }
    .container {
      max-width: 780px;
      margin: 0 auto;
    }
    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 20px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--accent);
      font-weight: 900;
      font-size: 20px;
    }
    .nav {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .nav a {
      text-decoration: none;
      color: var(--accent-dark);
      background: #fff;
      border: 1px solid var(--border);
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 700;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 24px;
      box-shadow: 0 10px 30px rgba(236, 0, 120, 0.06);
      margin-bottom: 18px;
    }
    .badge {
      display: inline-block;
      background: #fce7f3;
      color: var(--accent-dark);
      font-weight: 800;
      font-size: 12px;
      padding: 4px 12px;
      border-radius: 999px;
      margin-bottom: 10px;
    }
    h1 { margin: 0 0 8px; font-size: 26px; line-height: 1.25; }
    h2 { margin: 22px 0 8px; font-size: 17px; color: var(--accent-dark); }
    p, li { font-size: 14px; color: var(--muted); }
    ul { padding-left: 20px; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
      font-size: 13px;
    }
    th, td {
      border: 1px solid #e2e8f0;
      padding: 10px;
      text-align: left;
      vertical-align: top;
    }
    th {
      background: #fdf2f8;
      color: var(--accent-dark);
      font-weight: 800;
    }
    label {
      display: block;
      font-size: 13px;
      font-weight: 700;
      color: var(--text);
      margin: 12px 0 4px;
    }
    input, textarea, select {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      font-size: 14px;
      font-family: inherit;
    }
    button {
      margin-top: 16px;
      background: var(--accent);
      color: #fff;
      border: none;
      padding: 12px 20px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 800;
      cursor: pointer;
    }
    button:disabled { opacity: 0.6; cursor: wait; }
    .notice {
      margin-top: 14px;
      padding: 12px 14px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 700;
      display: none;
    }
    .notice.ok { display: block; background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; }
    .notice.err { display: block; background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; }
    .footer {
      text-align: center;
      font-size: 12px;
      color: #64748b;
      margin-top: 24px;
    }
    code { background: #f1f5f9; padding: 2px 6px; border-radius: 6px; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="topbar">
      <a class="brand" href="/">JoyEarn</a>
      <nav class="nav" aria-label="Legal navigation">
        <a href="/privacy">Privacy Policy</a>
        <a href="/terms">Terms &amp; Guidelines</a>
        <a href="/delete-account">Account Deletion</a>
      </nav>
    </div>
    <div class="card">
      <div class="badge">${escapeHtml(badge)}</div>
      <h1>${escapeHtml(title)}</h1>
      ${bodyHtml}
    </div>
    <div class="footer">
      JoyEarn (<code>${JOYEARN_PACKAGE_ID}</code>) • Support &amp; Data Protection Contact:
      <a href="mailto:${JOYEARN_OWNER_EMAIL}">${JOYEARN_OWNER_EMAIL}</a>
    </div>
  </div>
</body>
</html>`;
}

export function renderPrivacyPolicyHtml(): string {
  return renderDocumentShell(
    'Privacy Policy & Data Safety Disclosure',
    'Google Play Compliant • Effective 2026',
    `
    <p>
      JoyEarn (package <code>${JOYEARN_PACKAGE_ID}</code>) is a family-friendly entertainment, short-video/vlog, educational quiz, casual gaming, and verified task rewards platform operated under owner contact <a href="mailto:${JOYEARN_OWNER_EMAIL}">${JOYEARN_OWNER_EMAIL}</a>.
    </p>

    <h2>1. Information We Collect</h2>
    <ul>
      <li><strong>Account Information:</strong> Google Sign-In display name, email address, profile photo URL, and Firebase UID when you choose to sign in.</li>
      <li><strong>User-Generated Content (UGC):</strong> Videos, vlogs, thumbnails, captions, titles, comments, and safety reports that you explicitly choose to publish or submit.</li>
      <li><strong>Activity &amp; Rewards Records:</strong> JoyPoints balances, non-cash perk redemptions, task verification submissions, quiz progress, learning streaks, and payout/withdrawal requests.</li>
      <li><strong>Camera, Microphone &amp; Media Storage:</strong> Accessed only after explicit runtime permission prompts when you open Creator Camera Studio or pick a video from your gallery.</li>
      <li><strong>Advertising &amp; Consent Data:</strong> Google AdMob SDK and Google UMP consent status, ad placement impression/click counters, and optional non-cash rewarded ad SSV verification tokens.</li>
      <li><strong>Sponsor &amp; Task Verification Metadata:</strong> Business enquiry details and third-party task callback verification IDs used solely to prevent fraud and duplicate rewards.</li>
    </ul>

    <h2>2. How Data Is Used &amp; Shared</h2>
    <ul>
      <li>We <strong>never sell</strong> user personal data to third-party data brokers.</li>
      <li>All API and cloud traffic is transmitted over HTTPS TLS encryption.</li>
      <li>Firebase Authentication, Firestore, Cloudflare Workers, and Google Mobile Ads SDK process service requests strictly within their respective platform security scopes.</li>
    </ul>

    <h2>3. JoyPoints Loyalty vs. Legacy USD Payouts</h2>
    <ul>
      <li><strong>JoyPoints</strong> earned from ongoing educational quizzes, videos, and non-cash tasks can be redeemed inside the JoyPoints Loyalty Perks Store (themes, badges, profile frames, study perks) and are non-transferable and non-cash.</li>
      <li><strong>Optional Ads:</strong> Watching or interacting with AdMob or direct sponsor ads grants <strong>0 wallet points and $0.00 cash</strong>. Rewarded ads may unlock optional non-cash in-app perks only.</li>
      <li><strong>Legacy Cash Balances:</strong> Existing saved user balances (10,000 legacy eligible points = $1.00 USD; minimum $100.00 USD withdrawal with manual verification) remain preserved and are never wiped.</li>
    </ul>

    <h2>4. Family-Friendly UGC Safety &amp; Moderation</h2>
    <p>
      Creators must accept our Community Guidelines and Terms of Use before publishing vlogs or sponsored task submissions. Automated keyword filtering assists moderation and is not 100% accurate; all users can report videos, comments, users, or ads and block creators immediately, with human review and appeal workflows handled by moderation.
    </p>

    <h2>5. Account &amp; Data Deletion</h2>
    <p>
      You can delete your account directly inside the JoyEarn app (Settings &rarr; Delete Account) or submit a web deletion request without signing in at
      <a href="/delete-account">${JOYEARN_PUBLIC_ORIGIN}/delete-account</a>.
    </p>
    `
  );
}

export function renderTermsHtml(): string {
  return renderDocumentShell(
    'Terms of Service & Community Guidelines',
    'JoyEarn Governance & Safety Rules',
    `
    <p>
      By accessing JoyEarn (<code>${JOYEARN_PACKAGE_ID}</code>), publishing content, or participating in verified tasks, you agree to these Terms of Service and Community Guidelines.
    </p>

    <h2>1. Acceptable Use &amp; Family-Friendly Standard</h2>
    <ul>
      <li>All uploaded videos, vlogs, titles, comments, advertisements, and task submissions must be safe for general family audiences.</li>
      <li>Sexually explicit content, graphic violence, hate speech, harassment, scams, malware, illegal gambling, or unauthorized copyrighted media are strictly prohibited.</li>
      <li>Only upload content you created yourself or have clear permission to share.</li>
    </ul>

    <h2>2. Moderation Accuracy &amp; User Safety Controls</h2>
    <p>
      Automated keyword filtering assists moderation and is not 100% accurate. Users should report any inappropriate video, comment, user, or advertisement and can block any creator. Accounts accumulating repeated verified violations may be flagged or restricted. Creators who believe content was hidden in error may submit an appeal for human review.
    </p>

    <h2>3. Advertising &amp; Task Marketplace Fairness</h2>
    <ul>
      <li>Viewing ads never earns cash or withdrawable points (0 wallet points / $0.00 USD).</li>
      <li>Sponsored, survey, or educational marketplace tasks are only credited after meeting published campaign eligibility (including country/dates), anti-fraud checks, and verification requirements.</li>
      <li>Automated bots, duplicate accounts, VPN spoofing, or falsified submissions result in task rejection and suspension of offending accounts.</li>
    </ul>

    <h2>4. Loyalty Perks &amp; Legacy Withdrawals</h2>
    <p>
      JoyPoints loyalty redemptions are digital non-cash in-app items. Existing saved USD balances remain protected and subject to manual anti-fraud review prior to payout ($100.00 USD minimum).
    </p>

    <h2>5. Contact</h2>
    <p>
      Questions, copyright notices, or deletion help: <a href="mailto:${JOYEARN_OWNER_EMAIL}">${JOYEARN_OWNER_EMAIL}</a>.
    </p>
    `
  );
}

export function renderDeleteAccountHtml(): string {
  return renderDocumentShell(
    'Request Account & Data Deletion',
    'Google Play User Data Policy Portal',
    `
    <p>
      This public page lets JoyEarn users permanently delete their account or request data deletion even if you have already uninstalled the app.
    </p>

    <h2>Option A: Delete Immediately Inside the JoyEarn App</h2>
    <p>
      Open <strong>JoyEarn &rarr; Profile / Settings &rarr; Delete Account &amp; Data</strong> and confirm permanent deletion.
    </p>

    <h2>Option B: Submit a Web Account Deletion Request</h2>
    <p>
      If you uninstalled JoyEarn or cannot sign in, submit the registered email address below. Our privacy team processes verified web deletion requests within 7 days.
    </p>

    <form id="deleteForm" novalidate>
      <label for="email">Registered Account Email *</label>
      <input id="email" name="email" type="email" required placeholder="your-email@example.com" />

      <label for="uid">Firebase UID / User ID (Optional)</label>
      <input id="uid" name="uid" type="text" placeholder="Optional — helps speed up verification" />

      <label for="reason">Additional Notes (Optional)</label>
      <textarea id="reason" name="reason" rows="3" maxlength="500" placeholder="Reason or confirmation details..."></textarea>

      <button id="submitBtn" type="submit">Submit Deletion Request</button>
      <div id="statusBox" class="notice" role="status"></div>
    </form>

    <h2>What Data Is Deleted vs. Retained</h2>
    <table>
      <thead>
        <tr>
          <th>Data Category</th>
          <th>Action on Deletion</th>
          <th>Retention Period &amp; Reason</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Profile, Google Sign-In link, Bio &amp; Preferences</td>
          <td>Permanently Deleted</td>
          <td>Removed immediately in-app or within 7 days of web request.</td>
        </tr>
        <tr>
          <td>Drafts, Bookmarks, Notifications, Creator Channel &amp; Uploaded Vlogs</td>
          <td>Permanently Deleted</td>
          <td>Removed from active feeds and media storage.</td>
        </tr>
        <tr>
          <td>Non-cash JoyPoints &amp; Loyalty Perks</td>
          <td>Permanently Erased</td>
          <td>Cannot be recovered once account deletion finishes.</td>
        </tr>
        <tr>
          <td>Verified Payouts, Withdrawal History &amp; Fraud Audit Logs</td>
          <td>Retained (Minimized / Legal Compliance)</td>
          <td>Retained for up to 5 years where required for financial accounting, tax auditing, and anti-abuse enforcement.</td>
        </tr>
      </tbody>
    </table>

    <script>
      (function () {
        var form = document.getElementById('deleteForm');
        var btn = document.getElementById('submitBtn');
        var box = document.getElementById('statusBox');
        if (!form) return;
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          box.className = 'notice';
          box.textContent = '';
          var email = (document.getElementById('email').value || '').trim();
          var uid = (document.getElementById('uid').value || '').trim();
          var reason = (document.getElementById('reason').value || '').trim();
          if (!email || email.indexOf('@') < 1) {
            box.className = 'notice err';
            box.textContent = 'Please enter a valid registered email address.';
            return;
          }
          btn.disabled = true;
          fetch('/api/v1/account/delete-request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email, uid: uid, reason: reason, source: 'web_portal' })
          })
            .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
            .then(function (res) {
              if (res.ok && res.data && res.data.request) {
                box.className = 'notice ok';
                box.textContent = 'Request received (Reference: ' + res.data.request.id + '). We will process deletion and contact ' + res.data.request.email + ' if verification is needed.';
                form.reset();
              } else {
                box.className = 'notice err';
                box.textContent = (res.data && res.data.error) || 'Could not submit deletion request.';
              }
            })
            .catch(function () {
              box.className = 'notice err';
              box.textContent = 'Network error. Email joyearnlearner@gmail.com directly for immediate assistance.';
            })
            .finally(function () {
              btn.disabled = false;
            });
        });
      })();
    </script>
    `
  );
}

export function matchPublicLegalHtmlPage(pathname: string): { html: string; title: string } | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/privacy' || normalized === '/privacy-policy') {
    return { html: renderPrivacyPolicyHtml(), title: 'Privacy Policy' };
  }
  if (normalized === '/terms' || normalized === '/terms-of-service') {
    return { html: renderTermsHtml(), title: 'Terms & Guidelines' };
  }
  if (normalized === '/delete-account' || normalized === '/account-deletion') {
    return { html: renderDeleteAccountHtml(), title: 'Account Deletion' };
  }
  return null;
}

export async function dispatchLegalComplianceApi(params: {
  pathname: string;
  method: string;
  body: any;
  caller: { uid: string; email: string | null; emailVerified?: boolean } | null;
  adapter: LegalStorageAdapter;
}): Promise<{ status: number; body: any } | null> {
  const { pathname, method, body, caller, adapter } = params;
  const upperMethod = method.toUpperCase();
  const isOwner = Boolean(
    caller?.emailVerified !== false &&
      caller?.email &&
      caller.email.trim().toLowerCase() === JOYEARN_OWNER_EMAIL
  );

  // Public unauthenticated web portal deletion intake
  if (pathname === '/api/v1/account/delete-request' && upperMethod === 'POST') {
    const email = String(body?.email || '').trim().toLowerCase().slice(0, 180);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { status: 400, body: { error: 'A valid registered email address is required.' } };
    }
    const uid = typeof body?.uid === 'string' ? body.uid.trim().slice(0, 128) : undefined;
    const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0, 500) : undefined;
    const source = body?.source === 'in_app' ? 'in_app' : 'web_portal';

    const state = await adapter.readState();
    const now = new Date().toISOString();
    const duplicatePending = state.deletionRequests.find(
      (r) => r.email === email && (r.status === 'pending' || r.status === 'in_progress')
    );
    if (duplicatePending) {
      return {
        status: 200,
        body: {
          ok: true,
          duplicate: true,
          request: duplicatePending,
          message: 'An active deletion request for this email is already queued.',
        },
      };
    }

    const request: WebAccountDeletionRequest = {
      id: `del_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      email,
      uid: uid || undefined,
      reason: reason || undefined,
      source,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    state.deletionRequests = [request, ...state.deletionRequests].slice(0, 500);
    await adapter.writeState(state);
    return { status: 201, body: { ok: true, request } };
  }

  // Owner: list deletion requests
  if (pathname === '/api/v1/account/delete-requests' && upperMethod === 'GET') {
    if (!isOwner) {
      return { status: 403, body: { error: 'Owner authorization required.' } };
    }
    const state = await adapter.readState();
    return { status: 200, body: { requests: state.deletionRequests } };
  }

  // Owner: update deletion request status
  const patchMatch = pathname.match(/^\/api\/v1\/account\/delete-requests\/([^/]+)$/);
  if (patchMatch && upperMethod === 'PATCH') {
    if (!isOwner) {
      return { status: 403, body: { error: 'Owner authorization required.' } };
    }
    const reqId = decodeURIComponent(patchMatch[1]);
    const valid = new Set<AccountDeletionRequestStatus>(['pending', 'in_progress', 'completed', 'rejected']);
    if (!valid.has(body?.status)) {
      return { status: 400, body: { error: 'Invalid deletion request status.' } };
    }
    const state = await adapter.readState();
    const idx = state.deletionRequests.findIndex((r) => r.id === reqId);
    if (idx < 0) return { status: 404, body: { error: 'Deletion request not found.' } };
    state.deletionRequests[idx] = {
      ...state.deletionRequests[idx],
      status: body.status,
      reviewedBy: caller!.email!,
      resolutionNote: typeof body?.resolutionNote === 'string' ? body.resolutionNote.trim().slice(0, 300) : undefined,
      updatedAt: new Date().toISOString(),
    };
    await adapter.writeState(state);
    return { status: 200, body: { ok: true, request: state.deletionRequests[idx] } };
  }

  return null;
}
