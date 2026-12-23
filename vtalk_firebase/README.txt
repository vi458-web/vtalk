VTalk Firebase Web App

This version includes the Firebase Web SDK configuration for project vtalk-8817.
It adds:
- Firebase Email/Password login + signup UI
- Firebase Auth state handling
- Firestore realtime posts feed
- Create-post writes to Firestore when logged in
- Original VTalk demo UI (search, explore, messages, profile, theme)

IMPORTANT SETUP IN FIREBASE CONSOLE
1. Firebase Console -> vtalk -> Authentication -> Sign-in method -> enable Email/Password.
2. Firebase Console -> Firestore Database -> Create database -> choose a location -> start in test mode for initial development only.
3. After testing, replace test-mode rules with secure rules before public launch.

RUN LOCALLY
Because this uses ES modules, do not open index.html directly with file://.
From the extracted folder run a local server, for example:
  python -m http.server 5500
Then open:
  http://localhost:5500

DEPLOY
You can deploy the folder to Netlify or Firebase Hosting. Add the deployed domain to Firebase Authentication -> Settings -> Authorized domains if Firebase asks for it.

The Firebase web config is safe to include in client-side code; do not put service-account private keys or passwords in the website.
