import { useState } from 'react';
import { avatarLabel, avatarSrc } from '../../lib/avatars';
import { useLang } from '../../i18n/LangContext';

/** Round player picture: a zodiac animal or a Google photo, else the first letter. */
export function Avatar({ avatar, name, size = 40 }: { avatar?: string; name: string; size?: number }) {
  const { lang } = useLang();
  const [broken, setBroken] = useState(false);
  const box = { width: size, height: size };
  if (!avatar || broken) {
    return (
      <span aria-hidden="true" style={box} className="grid shrink-0 place-items-center rounded-full bg-surface-subtle font-bold">
        {name.trim().charAt(0) || '?'}
      </span>
    );
  }
  return (
    <img
      src={avatarSrc(avatar)}
      alt={avatarLabel(avatar, lang)}
      width={size}
      height={size}
      style={box}
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
      className="shrink-0 rounded-full bg-surface-subtle object-cover"
    />
  );
}
