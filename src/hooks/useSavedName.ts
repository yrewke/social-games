import { useState } from 'react';

export const NAME_KEY = 'qgames.name';

/** Last display name, prefilled on the next visit. */
export function useSavedName() {
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) ?? '');
  const save = (value: string) => {
    setName(value);
    localStorage.setItem(NAME_KEY, value.trim());
  };
  return [name, save] as const;
}
