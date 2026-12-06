import { useState } from 'react';

const KEY = 'qgames.name';

/** Last display name, prefilled on the next visit. */
export function useSavedName() {
  const [name, setName] = useState(() => localStorage.getItem(KEY) ?? '');
  const save = (value: string) => {
    setName(value);
    localStorage.setItem(KEY, value.trim());
  };
  return [name, save] as const;
}
