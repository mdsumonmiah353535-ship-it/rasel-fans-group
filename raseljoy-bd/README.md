# Raseljoy BD — Firebase + Netlify starter

## Included
- Running notice ticker, followed immediately by the banner slider.
- Eight group folders and a separate Raseljoy all Gifters section.
- Google sign-in and Firestore-based roles.
- Super-admin controls for notice, banner URL and gifters.
- Folder admins can manage members in their own folder.
- No Firebase Storage, Cloud Functions, Supabase, or paid services.

## Setup
1. Create a Firebase project on the free Spark plan.
2. Enable **Authentication → Sign-in method → Google**.
3. Create a Firestore database.
4. Open `firebase-config.js` and replace all placeholder values with your Firebase Web App config.
5. In Firestore Rules, paste `firestore.rules` and publish.
6. The three approved Gmail accounts (`abkrim343434@gmail.com`, `abkarim343434@gmail.com`, `mdsumonmiah353535@gmail.com`) receive the `superAdmin` role when each account first signs in.
7. A super admin can assign a folder admin from the in-app control panel after the member has signed in once.
8. Upload the contents of this folder to Netlify or deploy the repository.

## Image handling
This free version uses HTTPS image URLs. It does not upload files to Firebase Storage.

## Important
- Never share private Firebase credentials. The web config is public by design; Firestore Rules enforce access.
- The banner appears directly under the running notice.
- Gallery, Posts, Search, and AI sections are not implemented in this package yet.

## Rasel Fan's Group
- Folder 1 is named **Rasel Fan's Group** and uses `logo.png`.
- It contains 18 preloaded member profiles with profile-photo URLs, names, roles, and locations.
- Each profile has a TikTok profile button. WhatsApp links are not displayed.
- Member data is stored in `member-data.js`.
