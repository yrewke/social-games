import type { User } from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { useEffect, useState } from 'react';
import { ensureUser, signInWithGoogle, signOutToGuest } from '../services/firebase';
import { NAME_KEY } from './useSavedName';

/** Firebase user: a silent guest first, optionally upgraded to Google. */
export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  // Linking keeps the same User object, so a counter forces the re-render.
  const [, setVersion] = useState(0);
  const [error, setError] = useState<Error | null>(null);
  useEffect(() => {
    ensureUser().then(setUser, setError);
  }, []);

  const apply = (u: User) => { setUser(u); setVersion((v) => v + 1); };

  const signIn = () => signInWithGoogle().then((u) => {
    if (u.displayName && !localStorage.getItem(NAME_KEY)) localStorage.setItem(NAME_KEY, u.displayName.slice(0, 24));
    apply(u);
  }, (e) => {
    // Closing the popup is a choice, not an error.
    if (!(e instanceof FirebaseError && /popup-closed|cancelled-popup/.test(e.code))) setError(e);
  });
  const signOut = () => signOutToGuest().then(apply, setError);

  return { user, error, signIn, signOut };
}
