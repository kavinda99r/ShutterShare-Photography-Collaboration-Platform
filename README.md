# ShutterShare

Photography collaboration frontend built with React, Vite, Tailwind CSS and Firebase.

## Setup

Requires Node.js 22.12+.

1. In your Firebase project, enable **Authentication → Sign-in method → Email/Password**. Add localhost and your production host to Authorized domains. Enable email enumeration protection and configure a password policy requiring 12 characters, uppercase, lowercase, a number and a symbol. Password policy must be enforced in Firebase because browser validation can be bypassed.
2. Create a **Cloud Firestore** database in production mode. In **Firestore → Rules**, paste the contents of `project/firestore.rules` and click **Publish**. These rules allow only the owner to create/read their profile and restrict role values to client/photographer. Roles cannot change. After a recent password check, the owner can remove their name and mark the profile for deletion. All other document access is denied. Publish the updated rules before using account deletion. Do not enable test-mode public access.
3. Copy `project/.env.example` to `project/.env` if needed. Fill only `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, and `VITE_FIREBASE_PROJECT_ID` from Firebase Project settings → Your apps → web app config. These are public project identifiers. No service account, Admin SDK, GOOGLE_APPLICATION_CREDENTIALS, Google Cloud CLI login, or Node API is required.
4. In `project/`, run `npm ci` then `npm run dev`. Open `http://localhost:5173`.
5. Create an account with a client or photographer role, and open the corresponding dashboard immediately. Email verification is not required. Log in later with the same email and password. You will be redirected to your role's dashboard. Existing accounts from the previous Admin implementation need an owner-created `users/{uid}` Firestore profile with a valid role and displayName; roles are no longer read from custom claims.

To publish rules with an already-configured Firebase CLI instead, run `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID` from `project/`. This interactive deployment does not require a service account JSON.

## Authentication and security

Firebase Authentication handles email/password signup, password validation and token refresh. Firestore stores account roles, creation time and photographer listing details, never passwords. Both roles are public signup categories, not administrator privileges or proof of photographer vetting.

The browser uses Firebase local persistence: login survives page reloads, closing tabs and browser restarts until the user logs out, clears site storage, or Firebase invalidates the session. Login and logout synchronize across tabs on the same origin; logout does not revoke sessions on other devices. Firebase manages token refresh without storing passwords. This implementation uses Firebase browser tokens rather than HttpOnly server cookies. Deploy on HTTPS and protect against XSS; never render untrusted HTML. See [Firebase persistence guidance](https://firebase.google.com/docs/auth/web/auth-state-persistence). Users with a previous tab-only session should log in once after this update to establish persistent login.

Dashboard route guards wait for authentication and load the role from Firestore on the server, rather than trusting local role storage. Missing profiles or failed reads deny dashboard access. Firestore Security Rules enforce profile ownership and prevent users from changing their roles even through direct SDK calls. See [Firebase field access rules](https://firebase.google.com/docs/firestore/security/rules-fields). Publishing those rules is required; frontend redirects alone cannot protect data. Rules are included locally but are not automatically deployed by Vite.

The client dashboard lists registered photographers in real time. Cards show only names, event-type chips and availability; search still matches names or email addresses. Clicking a card opens `/photographers/{uid}`, a client-only details page with the photographer's name, email, phone number, event types, availability, brief introduction and full package details. Direct URLs work after authentication, deleted profiles show an unavailable state, and the back option returns to the client dashboard.

The profile sidebar is plain text with Account details, Photography profile (photographers only), Password & security and Log out. Logout uses a neutral text color and opens a confirmation dialog. Cancel or Escape keeps the session; Confirm logout signs out. Account details provides directly editable name and phone fields without edit icons; leaving a field keeps the unsaved draft. Only Save Changes saves those drafts; leaving a field never saves automatically. Email and account type are read-only. The separate Password & security sidebar section contains password change and account deletion together. Photography profile contains up to 10 event tags, a brief introduction (180 characters), detailed package information (6,000 characters) and the availability switch. Contact fields are saved separately so changing photography details cannot overwrite the phone number. The selected section appears on the right; on small screens the menu stacks above the content. Profile sections preserve drafts when switched. The availability switch saves immediately and updates client cards and detail pages in real time. The photographer dashboard currently shows Coming soon. Older profiles default to no tags and not available until updated. Headers and content share the same centered width and gutters. Profile navigation and forms use compact spacing, inputs have 4px corners, and Back to dashboard is right-aligned.

The header profile icon opens `/profile` with the current user's details, password change, logout and account deletion. Returning to another browser tab does not trigger a profile fetch or a loading screen. Firebase auth-state events handle sign-in and sign-out. Uploads and bookings remain under development. All other Firestore access stays denied until each feature has ownership and role rules. Firebase Storage needs separate rules when uploads are implemented. Never rely on hiding UI controls to protect future data operations.

Publish the latest `project/firestore.rules` to enable directory access and profile editing. Only active clients can query photographer profiles, using the role filter. Clients cannot list client profiles or change another user's data. Account owners can change their own name (2–80 characters) and phone number. Photographers can additionally edit approved listing fields with server-enforced types and size limits; roles, creation times and email assignment remain protected. Photographer contact and descriptive fields are part of the listing record and can be read by signed-in clients even though cards show only a summary. Keep future private fields in separate owner-only documents because Firestore reads return full documents. Deleted profiles are excluded from cards, and all added listing details are removed during account deletion. New photographer accounts save their email automatically. Older photographer emails become searchable after that photographer signs in once to synchronize their own Auth email. Search runs locally over subscribed records and does not issue a new database query per keystroke.

## Commands

Run inside `project/`:

- `npm run dev` — Local frontend.
- `npm run build` — Production build.
- `npm run preview` — Preview production build.
- `npm test` — Authentication UI and profile tests with mocked Firebase.

Deploy `dist/` to an HTTPS static host with SPA fallback to index.html. No API proxy is needed. Tests do not connect to a live Firebase project or evaluate deployed Firestore rules. Validate both roles, signup without email verification, password reset, reload, wrong-role URLs, logout and profile permission denial against your configured project before release.

Account-page photograph: [Vladimir Wang on Unsplash](https://unsplash.com/photos/silhouette-of-a-person-photographing-a-vast-mountainous-landscape-J6lLHzZm-_8).
Hero photograph: [Vignesh chandran on Unsplash](https://unsplash.com/photos/a-camera-in-the-dark-with-a-black-background-0lvKUNlJteE).

Password fields have independent show/hide controls. Use Forgot password? on the login page to request a Firebase password reset email. The Firebase-hosted reset page handles the new password and validates the action code; no verification email is sent during signup. See [Firebase password reset guidance](https://firebase.google.com/docs/auth/web/manage-users#send_a_password_reset_email).

## Profile security and account deletion

Password changes reauthenticate with the current password before updating it. Account deletion requires the current password and typing DELETE. The Firestore rules require sign-in within the last five minutes and permit removing displayName and setting a deletion marker only; roles and creation times cannot change.

Deletion removes the profile name and directory email, then deletes the Firebase Authentication account including its email/password credentials. A minimal Firestore record containing UID, immutable role, creation time and deletion marker is retained to prevent role reassignment if Auth deletion fails. These two services cannot be deleted atomically from the browser. If Auth deletion fails, the app asks the user to retry. A later login or reload routes pending deletions to the profile page to finish. Other application data is not currently stored; extend deletion when adding new data features.

All components use Tailwind utilities, with Plus Jakarta Sans headings and Inter body text. MUI and Emotion have been removed. See [Tailwind Vite setup](https://tailwindcss.com/docs/installation/using-vite) and [Firebase account management](https://firebase.google.com/docs/auth/web/manage-users).

Profile sections show a heading without an introductory subtitle. Save operations, availability changes, password changes, deletion and sign-out use dismissible notifications with contextual messages. Toasts appear at the top right, show success/error styles, pause dismissal while hovered or focused, and survive route navigation. Field validation stays inline, and logout errors remain inside its confirmation dialog. The availability switch track and thumb are fully rounded; other UI corners remain 4px.
