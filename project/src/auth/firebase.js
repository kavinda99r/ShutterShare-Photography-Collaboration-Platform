import { initializeApp } from 'firebase/app';
import { initializeAuth, browserLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

let auth;
export function getClientAuth() {
  if (auth) return auth;
  const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  };
  if (Object.values(config).some(value => !value)) throw new Error('Account access is not configured yet. Please contact the site administrator.');
  auth = initializeAuth(initializeApp(config), { persistence: browserLocalPersistence });
  return auth;
}
export function getDatabase() { return getFirestore(getClientAuth().app); }
