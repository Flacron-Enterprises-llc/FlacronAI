# FlacronAI Mobile — Store Release Readiness (Phase 10)

> Prepared 2026-10-07. **Drafts only — nothing here has been submitted, published, or entered
> into App Store Connect / Play Console.** Everything is derived from the code in this branch
> and from copy already published on flacronai.com. Items marked **DECISION** or **ACCESS**
> are blocked on the client; they are not guesses.
> Status tracking lives in `MOBILE_DEVELOPMENT_PHASES.md` (§1, §3 Phase 10, §10).

---

## 1. Identity & build configuration (current state)

| Item | Value | Source |
|---|---|---|
| App name | FlacronAI | `app.config.ts` |
| iOS bundle ID / Android package | `com.flacronenterprises.flacronai` (both) | client-confirmed, §2 |
| EAS project | `@flacron-enterprises-llc/flacronai` (`c8227fa0-…`) | owner: Flacron Enterprises LLC |
| Marketing version | `1.0.0` | `app.config.ts` |
| Build numbers | EAS remote (`appVersionSource: remote`), `autoIncrement` on `production` | `eas.json` |
| Runtime version | `fingerprint` policy | `app.config.ts` |
| Store build profile | `production` → AAB (Android) / App Store IPA (iOS), API `https://api.flacronai.com/api/v1` | `eas.json` |
| Submit profile | `production`: Android `internal` track, `draft` release; iOS default (TestFlight upload) | `eas.json` (added Phase 10) |
| Android signing | EAS-managed keystore already exists (used by the 2026-09-10 and 2026-10-07 dev builds) | EAS credentials |
| iOS signing | **ACCESS** — no Apple Developer / App Store Connect access in this environment yet | — |
| Tablet | `ios.supportsTablet: true`; Android: no restrictions | `app.config.ts` |

**EAS environments — RESOLVED 2026-10-07 (client-approved):** the 8 `EXPO_PUBLIC_FIREBASE_*` /
`EXPO_PUBLIC_GOOGLE_*` variables now belong to `development`, `preview` and `production` (the existing
variables were attached to the extra environments with `eas env:update`; no value was copied or
printed). There is only one Firebase project, `flacronai-c8dab` (also the live web app's), so every
build environment uses its existing iOS/Web OAuth client IDs. Still per-environment:
`EXPO_PUBLIC_API_BASE_URL` — `production` = `https://api.flacronai.com/api/v1` (in `eas.json`);
`preview` has none, and **no staging backend exists**, so a preview build can only target production
(which does not yet include the mobile APIs) until a staging service is approved (tracker §10.1/§10.34).
Google Sign-In on Play-distributed builds additionally needs the **Play App Signing SHA-1** added to the
Firebase Android app (console, after the first Play upload).

`eas.json` channels are set but `expo-updates` is not installed — harmless (EAS warns); install
it only if over-the-air updates are wanted (**DECISION**, not required for v1).

## 1a. Business rules inherited from the website (source of truth, verified 2026-10-07)

| Rule | Website evidence | Mobile/store mapping |
|---|---|---|
| Plans & prices | `frontend/src/data/plans.js` (Pricing page): Starter free; Professional **$39.99/mo**; Agency **$99.99/mo**; annual = 20% off → **$31.99/mo = $383.88/yr** and **$79.99/mo = $959.88/yr**; report limits 5/50/200/unlimited (`backend/config/tiers.js`) | 4 auto-renewing subscriptions in one App Store subscription group / Play products with monthly + annual base plans, mapped via `APPLE_IAP_PRODUCT_{PROFESSIONAL,PROFESSIONAL_ANNUAL,AGENCY,AGENCY_ANNUAL}` and `GOOGLE_PLAY_PRODUCT_*` (`product:basePlan`). The app shows only the store's localized `displayPrice` (no hardcoded prices). |
| Enterprise | Pricing CTA "Talk to Sales" (Contact Sales modal) | Not sold in-app (already enforced, §10.20). |
| Free trial | None in code or Pricing page; Refund Policy §6 still shows a "[CLIENT TO CONFIRM]" placeholder | No introductory offers in the stores. Placeholder fix proposed in `POLICY_CORRECTIONS_PROPOSED.md`. |
| Refunds | Refund Policy §4: subscription fees non-refundable except listed discretionary cases | Store purchases: refunds by Apple/Google (store rules apply); proposed policy sentence in `POLICY_CORRECTIONS_PROPOSED.md` §3. Account deletion issues no refund (matches §4). |
| Failed payments / debts | Refund Policy §5: "we do not pursue collection of the unpaid amount" | Basis for the outstanding-invoice behaviour after deletion (see tracker §10.28 update). |
| Admin entitlements | `routes/sales.js` admin tier → own `adminTier` source; highest source wins (§10.21) | Unchanged; store purchases never overwrite Stripe/admin records. |
| Photo add-on packs | Web-only Stripe purchase (prices still placeholders per `planConfig.js`) | Not sold or linked in the app (Apple 3.1.1); server capacity message says only "upgrade your plan". |
| Retention / deletion | Privacy Policy §5 promises a 90-day recovery window + automatic expiries that do not exist | Corrections drafted for approval: `POLICY_CORRECTIONS_PROPOSED.md`. Store privacy answers must follow the corrected text. |
| EULA | Terms of Service have no app-store provisions (no Apple third-party-beneficiary / store-billing clauses) | Recommendation: Apple **standard EULA** + in-app links to Terms & Privacy (decision §10.23). |

**Store price points (decision needed):** Google Play accepts the exact web prices. Apple uses fixed
price points: $39.99 and $99.99 exist; check in App Store Connect whether $383.88 / $959.88 are
available — if not, choose the nearest point (e.g. $379.99/$384.99 and $949.99/$959.99). Store fees
(15–30%) are not passed on unless you decide otherwise.

**Listing classification (draft — company to confirm):** primary category **Business**, secondary
**Productivity**; age rating **4+ / Everyone** (no objectionable content, no public user-generated
content, no gambling, no unrestricted web browsing — legal pages open in the system browser);
keywords: inspection report, insurance claim, adjuster, damage photos, property inspection, claim
report, field inspection, PDF report. Data-collection answers: §6 below (after the policy correction).

## 2. Assets

| Asset | Status |
|---|---|
| App icon `assets/images/icon.png` | 1024×1024, opaque (App Store requires no alpha) ✔ |
| Android adaptive icon foreground | 1024×1024 transparent on `#FFFFFF` ✔ |
| Splash `splash-icon.png` | 1024×1024 transparent, 220 pt wide on white ✔ |
| Android notification small icon | **New:** `notification-icon.png`, 96×96 white FA silhouette on transparent, tinted `#FD4403` ✔ (wired via `expo-notifications` plugin, confirmed in resolved manifest) |
| Play feature graphic (1024×500) | Not produced — needs a brand-approved layout (**DECISION**: reuse `frontend/public/og-image.png` style?) |
| Store screenshots | **Not captured.** Must come from the real app on a device/emulator with safe demo data; no device was available. Never mock these. Required sizes: iPhone 6.9"/6.5", iPad 13" (tablet supported), Android phone + 7"/10" tablet. |

## 3. Store listing drafts (based on published flacronai.com copy)

**Subtitle (iOS, ≤30):** `Draft inspection reports`
**Short description (Play, ≤80):** `Turn inspection photos and notes into draft reports for professional review.`

**Full description:**

> FlacronAI turns inspection documentation into professional draft reports.
>
> Enter claim details, field notes and damage photos — taken with your camera or picked from
> your library — and FlacronAI's Super Intelligence organizes them into a structured draft report.
> A qualified professional reviews, edits and approves every report before it is finalized;
> nothing drafted by Super Intelligence is treated as a final determination.
>
> • Guided 5-step report creation: claim, property or vehicle, loss details, photos, review
> • Photo uploads straight from the field, with clear status for each photo
> • Review every photo observation: accept, edit, exclude or add a note
> • Edit the draft, comment, approve with your signature, and see version history
> • Export reports as PDF (DOCX and HTML on paid plans) and share them from your device
> • Secure share links with view, comment or review access
> • Dashboard, analytics, saved templates and a notification inbox
> • Secure sign-in with email, Google or Apple, plus optional two-factor authentication
> • Manage your profile, security and subscription in the app; delete your account at any time
>
> Use the same FlacronAI account on the web at flacronai.com.

Rules applied (Golden Rule #1/#2): no statistics, accuracy %, testimonials, partner names or
compliance badges; Super Intelligence described as drafting for human review only (company
terminology 2026-10-22; brand name FlacronAI unchanged). Keywords / category
(suggest *Business* or *Productivity*) / age rating questionnaire: **DECISION** (client).

### Discoverability & deep links (recommendation, 2026-10-30 — not applied to any live listing)

- Keep the listing title "FlacronAI" and the same short description on both stores; use the web's
  plain-language feature names (Generate Report, My Reports, Usage & Billing) in screenshots.
- Screenshot set (phone + tablet): Dashboard, Generate Report wizard, report preview, photo review,
  export options, notifications. Capture from the next QA build with staging demo data only.
- The app only registers the `flacronai://` scheme today. Verified links (`https://flacronai.com/...`
  opening the app) need Android App Links (`intentFilters` with `autoVerify` + a
  `/.well-known/assetlinks.json` holding the EAS signing-key SHA-256) and iOS Universal Links
  (`associatedDomains` + `apple-app-site-association`). Both need the store signing fingerprints and a
  production web deploy, so they are listed as a client decision, not implemented.
- Web pages that are sign-in only are `noindex` (robots.txt + per-route meta); the public pages already
  carry canonical/OG/JSON-LD via `<Seo>`.

## 4. URLs & contacts

| Purpose | URL |
|---|---|
| Privacy policy | https://flacronai.com/privacy-policy |
| Terms of service | https://flacronai.com/terms-of-service |
| Support / marketing | https://flacronai.com/contact · support@flacronenterprises.com |
| Account deletion (Play "web link" requirement) | **https://flacronai.com/account-deletion** — public information page (implemented 2026-10-07; **live only after the frontend is deployed**). Explains in-app + web deletion, deleted vs. kept data, subscriptions, and the existing support route for people who can't sign in. Web Settings deletion now supports Google/Apple accounts (provider re-sign-in). |
| EULA | **DECISION** §10.23 (Apple standard EULA vs. Terms as custom EULA) |

(Paths match `mobile/src/features/legal/links.ts`, which mirrors `frontend/src/App.jsx` routes.)

## 5. Permissions (resolved `expo config --type introspect`, production profile)

| Platform | Permission | Why | Prompt text |
|---|---|---|---|
| iOS | Camera | photograph damage into a report | "FlacronAI needs access to your camera so you can photograph damage directly into a report." |
| iOS | Photo library | attach existing inspection photos | "FlacronAI needs access to your photos so you can attach inspection photos to a report." |
| iOS | Notifications | report/account activity (asked in-app, not at launch) | system prompt |
| iOS | Local network (`NSLocalNetworkUsageDescription`) | added by `expo-dev-client` for dev builds | Expo default — expected in store builds; acceptable |
| iOS | Face ID | **removed in Phase 10** (`faceIDPermission: false`; never used) | — |
| Android | INTERNET, VIBRATE | networking / notifications | — |
| Android | READ/WRITE_EXTERNAL_STORAGE | `maxSdkVersion 32` only (legacy picker on Android ≤12) | — |
| Android | CAMERA, POST_NOTIFICATIONS, BILLING | merged from `expo-image-picker`, `expo-notifications`, `expo-iap` library manifests | runtime |
| Android | RECORD_AUDIO | **removed** (`tools:node="remove"`; stills only) | — |
| Android | SYSTEM_ALERT_WINDOW | **removed in Phase 10** (`blockedPermissions`) | — |

No location, contacts, microphone, Bluetooth, health or advertising-ID access is requested. No
analytics, advertising or crash-reporting SDK is installed (crash reporting is an open
**DECISION**, §10).

## 6. Privacy disclosures (Apple App Privacy / Google Data safety) — derived from code

Collected and **linked to the user's account**, used for **app functionality** (and account
security where noted). None is used for tracking or advertising; none is sold.

| Data type (Apple / Google category) | What exactly | Where in code |
|---|---|---|
| Contact info — name, email, phone, physical address | Account email; profile display/first/last name, company, phone, address | auth, `profileValidation.ts`, `PUT /users/profile` |
| User content — photos | Inspection photos uploaded to a report | wizard Photos step → Firebase Storage (private) |
| User content — other | Report content: claim numbers, **insured person's name, email, property address**, loss details, comments | wizard, report detail |
| Identifiers — user ID | Firebase uid | everywhere |
| Identifiers — device ID | Expo push token + per-sign-in binding id (only if notifications allowed) | `pushRegistration.ts`, `pushDevices` |
| Purchases | Store transaction / subscription state for in-app subscriptions | `routes/billing.js`, `storeSubscriptions` |
| Other / security | IP address + user agent in security audit logs and new-device sign-in alerts | `auditLogService.js`, `emailService.js` |

Notes for the forms:
- **Third-party data:** report content includes information about insured third parties —
  state this in the privacy policy review (**DECISION**/legal).
- **Processors:** Google Firebase (Auth, Firestore, Storage), AWS (API hosting, SES email),
  Anthropic Claude and IBM watsonx (AI drafting from report content and photos), Expo push
  service (notification delivery), Stripe (web billing only), Apple / Google (store billing).
  Play's "shared" definition excludes service providers acting on our behalf — confirm.
- **Encrypted in transit:** yes (HTTPS only; `env.ts` rejects non-HTTPS for preview/production).
- **Deletion:** in-app (Settings → Delete account) — deletes profile, reports, photos, exports,
  drafts, notifications, push devices; Stripe subscriptions cancelled; retained: audit logs,
  billing/purchase records, tombstone (documented in `routes/users.js`).
- **Optional vs required:** profile phone/company/address optional; email required; photos and
  report content required for the core feature; push token optional.
- Before submitting, re-check the live privacy policy covers every row above (Golden Rule #1:
  no compliance claims beyond what is true).

## 7. Reviewer access (draft instructions — account not yet created)

> Sign in with the demo account below (email + password). Two-factor authentication is off for
> this account. Tap **New report** to create a report: enter any claim details, add a photo
> (camera or library), and generate the draft. Open the report to review, approve, and export
> it as PDF. Subscriptions: in-app purchases are processed in the sandbox for this account.
> Settings → Delete account shows the deletion flow (please do not complete it on this account).

**Reviewer account plan (uses existing infrastructure only — no bypass):** create a normal
**Starter** account on production through the regular sign-up (email/password, MFA off), verify its
email, generate one sample report with synthetic data (demo claim, demo photos). Apple/Google **sandbox**
purchases are accepted for every account (stored as test purchases; since Dec 2026, because App Review
also buys from accounts it creates itself, e.g. Sign in with Apple). Starter's 5 reports/month cover the review; purchases upgrade it in sandbox only. No admin
grant (it would hide the purchase flow), no shared password in the repo — the credentials go only into
the App Store Connect / Play Console "sign-in required" fields. Needs: production deployment first,
then whoever creates the account (a production write — awaiting authorization).

## 8. Readiness checklist

| # | Item | Status |
|---|---|---|
| 1 | Code/static checks (tsc, lint, jest, backend tests, rules emulator, expo-doctor) | ✔ 2026-10-07 |
| 2 | Native Android compile (EAS dev build `5df37167…`) | ✔ FINISHED 2026-10-07 (APK not installed anywhere — no device) |
| 2b | Backend API end-to-end on local emulators (real routes, real AI, mobile's exact contract) | ✔ 36/36 (not a device test) |
| 3 | Android/iOS runtime matrix | **Partial (cloud emulator/simulator, 2026-10-08):** sign-in, wizard, photo upload, AI draft, review, approve, export → PDF → share, account isolation ✔ on Android 34 emulator AND iOS simulator; profile-save feedback ✔ Android. NOT device-tested: in-app deletion completion (CI minutes exhausted until 2026-11-01; API-level verified), push, store purchases, camera, permission denial, poor network, tablet, VoiceOver/TalkBack |
| 4 | EAS preview/production env vars (Firebase/Google public config) | ✔ done 2026-10-07 |
| 5 | Backend with mobile APIs deployed (ECS) + new env vars | ✖ authorization needed (§9) |
| 6 | Firestore rules deployed | ✖ authorization needed (§9) |
| 7 | APNs key + FCM V1 credentials in EAS; `EXPO_ACCESS_TOKEN`, `PUSH_NOTIFICATIONS_ENABLED` on ECS | ✖ Apple/Firebase console access |
| 8 | App Store Connect app record, subscription group + products, ASN V2 URL, API key | ✖ ACCESS + prices DECISION |
| 9 | Play Console app, subscriptions, service account, RTDN Pub/Sub topic + push subscription | ✖ ACCESS + prices DECISION |
| 10 | Screenshots, feature graphic | ✖ needs device + design decision |
| 11 | Privacy forms, EULA, age rating, category | drafts here; ✖ client DECISION |
| 12 | Internal track / TestFlight build installed on a real device (Phase 10 completion criterion) | ✖ |

## 9. Production deployment + submission steps awaiting authorization (do NOT run without approval)

1. **Backend (AWS ECS):** deploy this branch's backend (new: `/api/v1/billing/*`, push routes,
   account-deletion changes + cleanup sweeper). Set on the task definition (secrets via the
   existing secret store, never the repo): `EXPO_ACCESS_TOKEN`, `PUSH_NOTIFICATIONS_ENABLED`,
   `APPLE_IAP_*`, `APPLE_ROOT_CA_CERT_PATHS`, `GOOGLE_PLAY_*` (`STORE_BILLING_ACCEPT_SANDBOX` unset =
   sandbox purchases accepted for every account; `allowlist` + `STORE_SANDBOX_TESTER_EMAILS` or `false` to restrict), optional
   `ACCOUNT_DELETION_SWEEP_*` / `STRIPE_ACCOUNT_DELETE_TIMEOUT_MS`, and **`TRUST_PROXY_HOPS`** = the
   number of proxies in front of the task (1 for an ALB only; confirm whether CloudFront or another
   layer sits in front) — without it every per-IP rate limit sees the load balancer's IP. Verify `GET /health`, then
   `GET /api/v1/billing/status` returns 401 (deployed) not 404.
1b. **Frontend (AWS Amplify):** deploy this branch's frontend so `/account-deletion` (store deletion
   link) and the Google/Apple-capable delete flow in Settings go live; then open the URL logged out and
   confirm it renders. Deploy the backend first or together — the web Google/Apple path uses the
   recent-sign-in deletion that only this branch's backend accepts.
2. **Firestore rules:** `firebase deploy --only firestore:rules --project <prod>` from
   `backend/` (closes the self-tier-escalation hole the old rules allow; emulator suite 5/5).
3. **Store webhooks:** App Store Server Notifications V2 →
   `https://api.flacronai.com/api/v1/billing/store/notifications/apple` (production + sandbox);
   Play RTDN Pub/Sub push subscription →
   `https://api.flacronai.com/api/v1/billing/store/notifications/google` with OIDC audience =
   `GOOGLE_PLAY_RTDN_AUDIENCE`.
4. **EAS:** add Firebase/Google public vars to `preview` + `production`; upload APNs key + FCM V1
   service account (`eas credentials`).
5. **Builds:** `eas build -p all --profile production`, then
   `eas submit -p android --profile production` (internal track, draft) and
   `eas submit -p ios --profile production` (TestFlight). Install from the internal track /
   TestFlight on real devices and run the §8 row 3 matrix.
6. **Public release / review submission:** separate explicit approval — not part of Phase 10.

## 10. Device QA evidence + private Android QA APK

### 10.1 Verified on cloud devices (2026-10-08) — real screenshots
Android 34 emulator (EAS Workflows, nested virtualization) and iOS simulator (iPhone 17, macOS job), app
built from this branch, against an **emulator-backed local test backend** (no production data). Full
results: tracker §4 "Phase 10 session 5". Screenshots: `docs/qa-screenshots/`.

| Flow | Android | iOS | Evidence |
|---|---|---|---|
| Sign-in → dashboard | ✔ | ✔ | `01-login`, `02-dashboard` |
| Report wizard (claim, property, loss, library photo) | ✔ | ✔ | `03`–`06` |
| Photo upload (multipart fix) → AI generation → draft review | ✔ | ✔ | `05-wizard-photo-uploaded`, `07-report-processing`, `08-report-draft` |
| Approve sheet (incomplete details blocked) → finalize | ✔ | ✔ | `09-approval-sheet`, `10-report-finalized` |
| Export → authenticated PDF download → share sheet | ✔ | ✔ | `11-export-sheet`, `12-share-sheet` |
| Account isolation (second account sees no reports) | ✔ | ✔ | `20-isolation-empty-list` |
| Settings, profile save + visible "Profile saved." | ✔ | — | `21-settings`, `22-profile-saved` |
| Delete-account screen (subscription check, DELETE, password) | ✔ reached | — | `23-delete-account` |

API-level only (not on a device): deletion submit + sign-out, Stripe cancellation at deletion (real
sandbox 19/19), deletion recovery sweeper (42/42 local E2E).

### 10.2 Still pending (device and/or setup)
- **Submitted account deletion** on a device (free CI minutes exhausted until 2026-11-01).
- **Push** (needs FCM V1 / APNs credentials in EAS + `EXPO_ACCESS_TOKEN`, `PUSH_NOTIFICATIONS_ENABLED` on the backend).
- **Store purchases / restore / plan changes** (needs App Store Connect + Play Console products, sandbox testers).
- **Camera capture**, permission denial, poor network / offline retry (real device).
- **Tablets** (iPad / Android tablet layouts) and **accessibility** (VoiceOver, TalkBack, large text).
- Google / Apple sign-in on the QA build (Google needs the build's SHA-1 in Firebase; Apple needs an iOS device).

### 10.3 Private Android QA APK — GitHub Actions + Firebase App Distribution (2026-10-12)
**Pipeline:** `.github/workflows/android-qa-apk.yml` runs on GitHub-hosted runners (free for this public
repo) only from branch `qa/android-qa-apk`, in the branch-locked `qa-android` environment. It loads the
`qa` profile env from `eas.json`, runs the QA config guards, `expo prebuild` + `gradlew assembleRelease`
(Hermes JS bundle embedded — no Metro, laptop or tunnel), signs with the existing EAS-managed company
keystore (GitHub environment secrets; cert SHA-256 `87974bb7…92a0b3`), then verifies the signature,
the embedded staging config and the absence of server secrets/test credentials, and uploads to Firebase
App Distribution (group `qa-testers`) using keyless Workload Identity Federation. The APK is **not**
attached as a workflow artifact because the repository is public. No EAS build credits are used.

**Staging backend:** Cloud Run `flacronai-staging-api` (project `flacronai-staging-qa`, `us-central1`),
`https://flacronai-staging-api-93799061110.us-central1.run.app/api/v1` — Google-managed HTTPS, min 0 /
max 1 instance, CPU always allocated (background AI pipelines). Scripts + limits:
`backend/deploy/staging-gcp/README.md`. The EC2 staging host and its resources were **deleted** on 2026-10-12.

**Verified on staging, API level with disposable accounts (2026-10-12; automated scripts — NOT device tests):**
- Register → verify (staging helper) → login; 401 without token; per-account isolation (other account: 404 on read/export, not in list, staged photos invisible).
- Photo staging upload; background report pipeline runs on Cloud Run.
- **Restart recovery:** a run left `processing` with a stale lease (simulated killed instance) is surfaced as retryable by the next status read; two concurrent Retries → one runs, the other `409 ALREADY_PROCESSING` (no duplicate processing).
- **Stripe sandbox** (company sandbox, livemode=false): checkout session created with the FlacronAI Professional price; webhook with a wrong signature → 400; valid signed `checkout.session.completed` → tier `professional`, replay is idempotent; real Stripe-delivered events → 200 at Cloud Run.
- **Account deletion** cancels the disposable subscription in Stripe (`canceled`) and removes reports, Firestore user doc and Storage objects; old token rejected.
- **Deletion cleanup recovery:** a deletion that stopped after the Stripe step (stale tombstone) is finished by the sweeper (reports + Storage removed, login 401).

- **Real AI (Claude Opus 4.8, 2026-10-12):** draft generated from a staged photo (~85 s, cautious wording, no hard verdicts) → approval blocked without a full signature, approved with one → `finalized` → clean PDF export (no draft watermark) downloaded with auth (401 without).
- **Interrupted generation (real instance kill via a new Cloud Run revision mid-run):** run flagged "interrupted — Retry"; concurrent Retries → one 200, one 409; retry redid only the unfinished generation step (photo analysis not repeated) and produced the draft.

**Blocked / not yet verified:**
- Stripe sandbox secret key (shared company sandbox) was exposed in a local terminal and needs rotating (shared company sandbox — coordinate with the other Flacron products).
- Everything on a physical device; push (FCM/APNs + Expo token); store purchases; Google sign-in (off in the QA build); camera, tablets, accessibility; annual/Enterprise billing (not configured on staging).

**Install (testers):** accept the Firebase App Distribution email invite on the Android phone → follow
the link (sign in with the invited Google account) → download FlacronAI → allow "Install unknown apps"
when prompted → install. Uninstall any older FlacronAI dev/EAS build first if Android reports a
signature conflict (same package, different signer).

**QA checklist (each tester, own disposable account):**
1. Sign up with your own email → on the "verify your email" screen, message the QA coordinator, who runs
   `backend/deploy/staging-gcp/verify-tester.sh <email>` (staging sends **no emails**) → tap the
   refresh/continue button → dashboard. Sign out/in. (Forgot-password emails are not sent on staging — skip.)
2. Optional: enable two-factor in Settings → Sign-in & security; sign in again with the code.
3. New report: claim + property + loss details; add photos from camera AND library; try a non-image/oversized file.
4. Generate → wait for "Draft — needs review" → read draft → comment → History tab.
5. Approve & finalize (try once with a field empty — must be blocked) → Export PDF → share/save.
6. Turn on airplane mode mid-upload → reconnect → retry; kill the app mid-wizard → reopen (draft resumes).
7. Settings → Profile edit → "Profile saved." shown; Legal & support links open.
8. Second tester account must not see the first account's reports.
9. Delete account (disposable account only) → signed out → cannot sign in again.
10. Staging AI and Stripe sandbox are configured (2026-10-12). Push, Google sign-in and store purchases are
    NOT yet available in the QA build (see 10.4) — skip them.
11. Note device model / Android version for every issue; screenshot + time.

### 10.4 Google sign-in, push and store purchases — QA setup status (audited 2026-10-12)

**Access verified:** GCP/Firebase `flacronai-staging-qa` — Owner (laibanoreen162@gmail.com). EAS
`@flacron-enterprises-llc/flacronai` — Admin. GitHub `qa-android` environment secrets — write. AWS
`flacron-qa` SSO — active. **Not verifiable from the CLI:** Play Console, Apple Developer, App Store
Connect (no service account / API key exists in EAS or the repo; confirm in a browser whether an
invitation was already accepted before requesting new access).

**Existing credentials (fingerprints only):** EAS default Android keystore = company signing cert,
SHA-1 `f0ab780b…5563a16c9`, SHA-256 `87974bb7…92a0b3` — both registered on the staging Firebase Android
app (a second SHA-1 `5e8f1606…` is also registered; not the company cert). EAS: no FCM V1 key, no Play
submission key, **no iOS credentials at all** (no Apple team, push key, certificate or profile).

**Push (Android) — prepared, 2 steps outstanding:**
- Done: the QA build now embeds the staging `google-services.json` (needed for the native FCM token
  behind the Expo push token). CI writes it from the `qa-android` secret `GOOGLE_SERVICES_JSON_QA_B64`;
  the QA guard fails the build unless it is the staging project's file for this package
  (`qaBuild.fcmConfigured` is stamped into the APK). Nothing committed.
- **Done 2026-10-12 (authorized):** service account `expo-fcm-sender@flacronai-staging-qa`, single role
  `roles/firebasecloudmessaging.admin` on the staging project only; one JSON key uploaded straight to EAS
  as the FCM V1 key for `com.flacronenterprises.flacronai` (local copy deleted; never in repo/logs).
  Staging sending enabled (`PUSH_NOTIFICATIONS_ENABLED=true` in the staging secret; `deploy-cloudrun.sh`
  no longer forces it off). Rebuilt QA APK: App Distribution release `03hc2qep8422o` (source c13e632, APK SHA-256 `a7ee1311…2daf1f`, company cert, `qaBuild.fcmConfigured: true`, secret scan clean); previous release `1me660bgkjtbg` kept.
- **How credentials are selected for the GitHub-built APK:** EAS Build is not involved. The device gets
  its FCM token from the embedded staging `google-services.json`; the Expo push token is minted for the
  EAS project in `extra.eas.projectId`; Expo's push service then sends using the FCM V1 key stored on
  that project's Android credentials for the package. Build profiles do not matter.
- **Verified on staging (API level, 2 disposable accounts, fake Expo token — not a device):** 16/16 —
  `deliveryEnabled: true`; 401 without auth; malformed token 400; register → bound to A, token never
  echoed; sign-out revoke → re-register with the revoked binding 409 `PUSH_BINDING_REVOKED`; account
  switch → device bound to B only; A cannot unregister B's device; B unregister removes it; accounts
  deleted. Mobile push unit tests 105/105, backend push tests 38/38. **Real delivery NOT yet tested**
  (needs a phone).
- **Business note:** EAS keeps ONE FCM V1 key per Android package. Production (same package,
  Firebase `flacronai-c8dab`) had none, so production behaviour is unchanged. When production push is
  configured, its key would replace the staging one; before the production launch choose either a
  separate EAS project for QA builds (free) or replacing the key at launch (QA push then stops).
- iOS push: blocked — no Apple team/APNs key in EAS (see access list).

**Google sign-in (Android, staging) — blocked on a console step (no public API for it):**
Google Auth Platform (consent screen + OAuth clients) can only be created in the console; the staging
project has no organization and no consent screen yet. Owner steps in `flacronai-staging-qa`:
1. Google Auth Platform → configure: app name "FlacronAI QA", **External**, user support + developer
   email = company address; keep **Testing** status; add test user `yasirshaikh55888@gmail.com`.
2. Firebase Console → Authentication → Sign-in method → **Google** → Enable (auto-creates the web OAuth
   client).
3. Keep the registered SHAs (verified: `f0ab780b…` SHA-1 / `87974bb7…` SHA-256 = the EAS company key that
   CI signs with). Check whether an Android OAuth client now exists (re-download `google-services.json`
   → `oauth_client` with `client_type: 1` and `certificate_hash` `f0ab780b…`). Only if missing: Google Auth
   Platform → Clients → Create → Android, package `com.flacronenterprises.flacronai`, SHA-1
   `F0:AB:78:0B:36:AA:57:15:2C:38:AB:A4:9C:97:07:C5:56:3A:16:C9`. Do not remove existing SHAs.
4. Put the web client ID (`93799061110-….apps.googleusercontent.com`) in `eas.json` `qa.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`
   (the guard accepts only staging client IDs) and rebuild. Production OAuth clients are untouched.

**Store purchases — blocked on access + decisions:** backend mappings are env-only
(`APPLE_IAP_PRODUCT_*`, `GOOGLE_PLAY_PRODUCT_*` = `<product>:<basePlan>`; Enterprise ignored), none set.
No Play/ASC products could be checked. Needed: store access (below), the Play app record (first AAB upload
must be done in the Play Console), product IDs matching Professional $39.99 / Agency $99.99 monthly, a
**decision on annual prices** ($383.88 / $959.88 on the website?), a Play service account
(verification + RTDN Pub/Sub on staging) and an App Store Connect API key + ASN V2 URL pointing at staging.
Stripe sandbox results (10.3) do **not** prove Play/Apple billing.

**Missing access (one request):**
| Service | Role / action | Scope | Who grants |
|---|---|---|---|
| Google Play Console | Admin (or: Release to testing tracks, Manage store presence, Manage orders and subscriptions, View financial data) + permission to invite a service account | App `com.flacronenterprises.flacronai` (create app record if absent) | Play Console account owner (Rodrigue) |
| Google Play Console | Add `yasirshaikh55888@gmail.com` as internal tester + license tester | Same app | Same |
| Apple Developer Program | Admin, or App Manager with access to Certificates, Identifiers & Profiles | Team owning `com.flacronenterprises.flacronai` | Apple Account Holder (Rodrigue) |
| App Store Connect | App Manager + create an App Store Connect API key (App Manager role) for EAS | App `com.flacronenterprises.flacronai` | Account Holder / Admin |
| App Store Connect | Sandbox tester + TestFlight internal tester for `yasirshaikh55888@gmail.com` | Same app | Same |

## 11. App Store (iOS) — status 2026-11-27

**Build pipeline:** `.github/workflows/ios-app-store.yml` (branch `release/ios-app-store`, environment `ios-app-store`).
GitHub `macos-26` runner: `npm ci` → tsc/lint/jest → `expo prebuild --platform ios` → manual Apple Distribution signing
(certificate `R7KHUMX3TR`, profile "FlacronAI App Store", team `YULB83U95Z`) on the app target → `xcodebuild archive` →
checks (bundle id, CFBundleVersion, push + Sign in with Apple entitlements, distribution signature, production API/Firebase
in `main.jsbundle`, no staging endpoints or secret material) → upload to App Store Connect with the API key. It never submits
for review and does not answer export compliance. CFBundleVersion = 100 + run number; marketing version 1.2.0 (same as Play).

**Build profile `appstore` (eas.json):** production API + Firebase `flacronai-c8dab`, iOS Google OAuth client, no
`EXPO_PUBLIC_WEB_BILLING` (no website checkout). iPhone only (`supportsTablet: false`).

**Purchases:** Apple In-App Purchase, mirroring Play Billing. App Store Connect group "FlacronAI Plans" (22629374):
`com.flacronenterprises.flacronai.agency.monthly` ($99.99, level 1), `...agency.annual` ($959.99), `...professional.monthly`
($39.99, level 2), `...professional.annual` ($384.99). The nearest Apple price points to the web's $959.88 / $383.88 are used.
**Backend (live 2026-11-28):** PR #42 merged (`e9b04ae`; bundles Apple Root CA G3/G2) and deployed to AWS ECS (task
definition `flacronai-backend:20`), Azure and IBM. Apple settings on the task definition: `APPLE_IAP_BUNDLE_ID`,
`APPLE_IAP_APP_APPLE_ID` 6808749558, `APPLE_IAP_ISSUER_ID`, `APPLE_IAP_KEY_ID` JN57XHVG79 (team In-App Purchase key, secret
`flacronai/production/apple-iap`), four `APPLE_IAP_PRODUCT_*`; App Review demo account added to `STORE_SANDBOX_TESTER_EMAILS`.
Verified: `GET /billing/store/catalog?platform=ios` returns the four products for the demo account; App Store Server
Notifications V2 (production + sandbox) → `/api/v1/billing/store/notifications/apple`; Apple's sandbox test notification
was delivered with `SUCCESS` (the route returns 200 only after verifying Apple's signature).

**Subscription review screenshot:** `.github/workflows/ios-iap-review-shot.yml` runs the real app (Release build) in the iOS
simulator with a StoreKit test session (`.github/ios-iap-shot/FlacronAI.storekit`, same product ids / group / USD prices as
App Store Connect), signs in as the demo account and captures the Subscription screen.

**Info.plist (verified in build 101):** NSCameraUsageDescription, NSPhotoLibraryUsageDescription only; URL schemes
`flacronai`, the bundle id and the Google iOS client. No local-network, location, microphone, tracking or Face ID keys.

**App Review rejection, 1.2.0 (101), 2026-12-08 — Guideline 2.1(b) "We couldn't confirm your purchase yet."**
Reviewer (iPad Air 11" M3, iPadOS 27.2.1) signed in with a new Sign in with Apple account and bought Agency Annual in the
sandbox (transaction 2000001276750180, App Store notification accepted 12:50:20 UTC). The app called
`POST /billing/store/verify` four times (12:50:24–27): 503 `STORE_NOT_CONFIGURED`. Cause: the backend asked Apple's
Production App Store Server API first, which answers 401 for an app that has never been live, and treated that as a
configuration error instead of trying Sandbox; the fresh account was also outside `STORE_SANDBOX_TESTER_EMAILS`.
Fix: backend tries Sandbox after a Production 401 and accepts sandbox purchases for every account (stored as test);
the app confirms unfinished transactions + entitlements with the server and retries ~20 s before any error (also on
Restore). Re-verified live against Apple: the reviewer's transaction now verifies (Sandbox, agency annual).
