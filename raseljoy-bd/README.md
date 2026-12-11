# Raseljoy BD — community app

## Included and checked in this release
- Branded home page with the supplied portrait app logo, welcome banner and Rasel Fan's Group folder logo.
- Eight group folders; folder 1 is **Rasel Fan's Group**.
- The original 18 preloaded member profiles in `member-data.js`, including their supplied roles, locations, photos and TikTok links.
- Google sign-in using Firebase Authentication redirect flow (no password field).
- Super-admin controls for the running notice, banner image URL, gifters and folder-admin assignments.
- Public member directory, a basic posts feed and a basic gallery that use Firestore.
- PWA manifest and service worker for browser installation / home-screen use.

## Firebase setup that must be completed in the Firebase Console
1. Enable Authentication → Sign-in method → Google.
2. Add the GitHub Pages domain to Authentication → Settings → Authorized domains.
3. Create Firestore Database.
4. Publish the contents of `firestore.rules` in Firestore → Rules. GitHub Pages does not publish Firestore Rules automatically.
5. Check that the three super-admin email addresses in `app.js` and `firestore.rules` are the intended accounts before using the admin panel.

## Image and content limitations
- Super Admin can select banner, app-logo and folder-logo images from the phone gallery. Images are resized/compressed in the browser and saved as small data URLs in Firestore, avoiding Firebase Storage billing. Each compressed image is limited to about 700 KB; this uses Firestore storage and read quotas, so it is intended for occasional small images, not large photo libraries.
- Gallery entries currently use direct HTTPS image URLs.
- Posts currently support text and a like counter. Real-time chat, push notifications, AI, and the planned games/points/leaderboard are not implemented in this release.
- The first folder's 18 member profiles are static records; folders 2–8 use Firestore records added by their folder admins.

## Install
Open the site in Chrome → ⋮ → Install app (or Add to Home screen). This is a Progressive Web App, not a Play Store APK.
