import { useState } from 'react';
import { isValidAvatar, randomZodiac } from '../lib/avatars';

export const AVATAR_KEY = 'qgames.avatar';

/** Chosen avatar, kept between visits. A guest starts with a random zodiac animal. */
export function useSavedAvatar() {
  const [avatar, setAvatar] = useState(() => {
    const saved = localStorage.getItem(AVATAR_KEY) ?? undefined;
    if (isValidAvatar(saved)) return saved;
    const pick = randomZodiac();
    localStorage.setItem(AVATAR_KEY, pick);
    return pick;
  });
  const save = (value: string) => {
    setAvatar(value);
    localStorage.setItem(AVATAR_KEY, value);
  };
  return [avatar, save] as const;
}
