import type { User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { ensureUser } from '../services/firebase';

/** Anonymous Firebase user; signs in silently on first use. */
export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<Error | null>(null);
  useEffect(() => {
    ensureUser().then(setUser, setError);
  }, []);
  return { user, error };
}
