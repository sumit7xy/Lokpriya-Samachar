# Lokpriya Samachar — newsroom CMS foundation

A bilingual Hindi/English newspaper website built with Next.js 15, React 19, TypeScript and Firebase. This is an upgraded working foundation, not a claim of feature parity with a large national newspaper or a finished, audited production system.

## Implemented in this release

- Responsive public newspaper front page with sample stories and live published Firestore stories.
- Hindi/English language preference selector and working interface/headline/summary language switching where bilingual content is available.
- Firebase Authentication email/password sign-in for the newsroom.
- Editorial role check against `users/{uid}.role` before dashboard access.
- Admin story publishing form with bilingual headlines, summaries and article bodies; draft/published state; category; breaking-news flag; image upload.
- Video-news publishing by uploading a video (100 MB maximum) or supplying a YouTube/direct video URL.
- E-paper PDF upload (100 MB maximum), edition date/title, public edition listing and browser PDF reading.
- Story list, publish/unpublish and delete-record controls (management actions are restricted by Firestore rules).
- Public search, category pages, article pages, breaking ticker, video page and e-paper page backed by published Firestore records.
- Firestore and Storage security rules that prevent public users from granting themselves editorial roles.

## Requirements

- Node.js 20.9+ (use Node.js 22 or 24 LTS; avoid non-LTS releases for deployment).
- A Firebase project with Authentication (Email/Password), Firestore Database and Storage enabled.
- Firebase CLI for deploying rules/hosting: `npm install -g firebase-tools`.

## Local setup

1. Extract this project ZIP.
2. Open PowerShell in the folder containing `package.json`.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local` and fill every value from Firebase Console → Project settings → Your apps → Web app config.
5. In Firebase Console → Authentication → Sign-in method, enable Email/Password.
6. Create Firestore Database and Storage.
7. Start the app: `npm run dev`, then open `http://localhost:3000`.

Do not share `.env.local`, passwords, service-account JSON or private keys. The Firebase browser config is designed for client use, but apply API key restrictions and quotas.

## Create the first super administrator

1. Create the first trusted newsroom account in Firebase Console → Authentication → Users → Add user.
2. Copy that account's UID.
3. In Firestore, create a document in the `users` collection with the document ID exactly equal to that UID.
4. Add fields: `role` = `super_admin`, `displayName` = your admin's name, and `email` = the account email.
5. Sign in at `/admin` using that account.

Only a trusted Firebase project owner should assign the initial privileged role. Do not add public sign-up or let a user choose their own role. Add further roles only after verifying the staff member.

Supported roles: `super_admin`, `admin`, `editor`, `journalist`, `reporter`. Current role enforcement is strongest at the Firestore/Storage rules layer. The UI is a convenience, not the security boundary.

## Deploy Firebase rules

Copy `.firebaserc.example` to `.firebaserc` and replace `YOUR_FIREBASE_PROJECT_ID` with the real project ID. Then:

```bash
firebase login
firebase use YOUR_FIREBASE_PROJECT_ID
firebase deploy --only firestore:rules,storage
```

## Deploy the Next.js website

Recommended simple path: deploy the Next.js app to a Next.js-compatible host (for example, Vercel) and keep Firebase for Auth, Firestore and Storage. Add the same `NEXT_PUBLIC_FIREBASE_*` environment variables in the hosting dashboard, then deploy the connected Git repository.

If you specifically choose Firebase Hosting's Next.js framework integration, check the current Firebase framework-support and billing/region requirements first. The included `firebase.json` is a starting point; first deployment may provision a Cloud Run backend and enable billable Google Cloud services. Review prompts and billing before accepting.

## File upload limits and cost notes

- Cover images: max 15 MB; image MIME types only.
- Uploaded videos: max 100 MB; video MIME types only. For larger newsroom video libraries, use a dedicated video platform/CDN rather than Firebase Storage.
- E-paper PDFs: max 100 MB; public read in this release. Do not upload paid/subscriber-only PDFs until private storage and server-side subscription entitlement checks are implemented.
- Firebase Storage availability and billing requirements depend on the Firebase project and current plan. Confirm the project's Storage setup and billing status before launch.

## Not yet implemented — do not advertise these as live

- Online payments, paid subscriptions, entitlement checks and protected subscriber-only e-paper.
- AdSense approval/placement reporting, advertiser self-service, paid classifieds and invoices.
- Real-time collaborative live blogs, push notifications, advanced analytics, AI editorial assistant, multilingual automatic translation, newsroom audit logs and advanced journalist assignment workflows.
- Comment submission/moderation UI, newsletter provider integration, password reset UI, two-factor authentication, rate limiting, malware scanning and formal backup/restore automation.
- A complete interactive page-turn e-paper reader. PDF editions currently open in the browser's PDF viewer.

## Before public launch

- Deploy rules and test them with Firebase Emulator Suite, including unauthorized and cross-user access attempts.
- Test image/video/PDF uploads, download URLs, browser playback, PDF access and account role restrictions.
- Add App Check, rate limiting, spam protection, upload moderation, audit logging, backups and monitoring.
- Add a privacy policy, terms, cookie/ad disclosures, editorial corrections policy and contact details.
- Confirm all content/images/video rights and verify news before publishing. Never publish AI-generated claims without human fact-checking.
- Run `npm run lint` and `npm run build` in the target environment before production deployment.
