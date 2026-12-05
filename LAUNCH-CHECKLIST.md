# Lokpriya Samachar launch checklist

## Before local preview
- [ ] Extract the ZIP and open the folder containing `package.json` in VS Code.
- [ ] Use Node.js 22 or 24 LTS.
- [ ] Run `npm install`.
- [ ] Copy `.env.example` to `.env.local` and fill Firebase Web App config.
- [ ] Enable Email/Password in Firebase Authentication.
- [ ] Create Firestore and Storage.
- [ ] Run `npm run dev` and visit `http://localhost:3000`.

## Configure the first newsroom administrator
- [ ] Create the first account in Firebase Authentication.
- [ ] Copy its UID and create Firestore `users/{UID}`.
- [ ] Set `role: "super_admin"` from Firebase Console only.
- [ ] Deploy `firestore.rules` and `storage.rules`.
- [ ] Test admin sign-in, denied non-editorial access, and upload rules.

## Verify publishing
- [ ] Create bilingual draft and published article.
- [ ] Verify breaking-news label/ticker.
- [ ] Upload cover image and verify it appears on homepage/article.
- [ ] Upload a small MP4 or YouTube link and verify `/videos` playback.
- [ ] Upload a test PDF and verify `/epaper` opens it.
- [ ] Test edit, publish/unpublish and delete with correct roles.
- [ ] Test Hindi/English switching and refresh persistence.
- [ ] Test mobile layout and all navigation links.

## Production readiness
- [ ] Run `npm run lint` and `npm run build` on the deployment machine.
- [ ] Test Firestore/Storage rules with Firebase Emulator Suite.
- [ ] Add App Check, abuse controls, monitoring and backups.
- [ ] Confirm billing, Storage availability, video delivery costs and PDF privacy.
- [ ] Add legal pages, editorial policies, contact details and content rights checks.
- [ ] Do not sell subscriptions or promise paid e-paper access until payment webhooks and server-side entitlements exist.
