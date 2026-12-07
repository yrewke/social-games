// The only module that knows Firebase is configured. Everything else imports
// `auth` and `db` from here, so a later provider change touches one file.
import { initializeApp } from 'firebase/app';
import {
  getAuth, GoogleAuthProvider, linkWithPopup, onAuthStateChanged, signInAnonymously, signInWithCredential, signInWithPopup, signOut,
  type User,
} from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Firebase web config is public by design (it ships in every page); access is
// enforced by firestore.rules. .env values override it, e.g. for another project.
const app = initializeApp({
  apiKey: import.meta.env.PUBLIC_FIREBASE_API_KEY || "AIzaSyAvXQyFMBpB5BFlW3v8U9cBcYZjKRUWstI",
  authDomain: import.meta.env.PUBLIC_FIREBASE_AUTH_DOMAIN || "q-games-9f8a2.firebaseapp.com",
  projectId: import.meta.env.PUBLIC_FIREBASE_PROJECT_ID || "q-games-9f8a2",
  storageBucket: import.meta.env.PUBLIC_FIREBASE_STORAGE_BUCKET || "q-games-9f8a2.firebasestorage.app",
  messagingSenderId: import.meta.env.PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "19039001665",
  appId: import.meta.env.PUBLIC_FIREBASE_APP_ID || "1:19039001665:web:8b56edecc1e4de0ee0bac0",
});

export const auth = getAuth(app);
export const db = getFirestore(app);

/** Resolves with a stable anonymous user, signing in silently the first time. */
export function ensureUser(): Promise<User> {
  return new Promise((resolve, reject) => {
    const stop = onAuthStateChanged(auth, (user) => {
      stop();
      if (user) resolve(user);
      else signInAnonymously(auth).then((c) => resolve(c.user), reject);
    }, reject);
  });
}

/**
 * Google sign-in. A guest is upgraded in place (same uid, so room seats stay);
 * if that Google account already exists, this device switches to it instead.
 */
export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  const current = auth.currentUser;
  if (!current?.isAnonymous) return (await signInWithPopup(auth, provider)).user;
  try {
    const { user } = await linkWithPopup(current, provider);
    await user.reload();
    return auth.currentUser ?? user;
  } catch (e) {
    const credential = e instanceof FirebaseError && e.code === 'auth/credential-already-in-use' && GoogleAuthProvider.credentialFromError(e);
    if (!credential) throw e;
    return (await signInWithCredential(auth, credential)).user;
  }
}

/** Back to a fresh guest. */
export async function signOutToGuest(): Promise<User> {
  await signOut(auth);
  return (await signInAnonymously(auth)).user;
}
