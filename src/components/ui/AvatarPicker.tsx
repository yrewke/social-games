import { auth } from '../../services/firebase';
import { avatarLabel, ZODIAC } from '../../lib/avatars';
import { useLang } from '../../i18n/LangContext';
import { Avatar } from './Avatar';

/** Google photo (when signed in) plus the twelve zodiac animals. */
export function AvatarPicker({ value, onChange }: { value: string; onChange: (avatar: string) => void }) {
  const { t, lang } = useLang();
  const photo = auth.currentUser?.photoURL;
  const options = [...(photo ? [photo] : []), ...ZODIAC.map((z) => z.id)];
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm text-ink-muted">{t('pickAvatar')}</legend>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
        {options.map((a) => (
          <label
            key={a}
            title={avatarLabel(a, lang) || t('googlePhoto')}
            className={`grid cursor-pointer place-items-center rounded-full p-1 ${value === a ? 'bg-active' : ''}`}
          >
            <input type="radio" name="avatar" className="sr-only" checked={value === a} onChange={() => onChange(a)}
              aria-label={avatarLabel(a, lang) || t('googlePhoto')} />
            <Avatar avatar={a} name="" size={48} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
