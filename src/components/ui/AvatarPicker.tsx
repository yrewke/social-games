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
    <fieldset className="avatar-picker">
      <legend className="mb-2 text-sm text-ink-muted">{t('pickAvatar')}</legend>
      <details>
        <summary className="avatar-summary"><Avatar avatar={value} name="" size={64} /><span>{avatarLabel(value, lang) || t('googlePhoto')}<span className="avatar-change">{t('changeAvatar')}</span></span></summary>
      <div className="avatar-options">
        {options.map((a) => (
          <label
            key={a}
            title={avatarLabel(a, lang) || t('googlePhoto')}
            className={`avatar-option ${value === a ? 'is-selected' : ''}`}
          >
            <input type="radio" name="avatar" className="sr-only" checked={value === a} onChange={() => onChange(a)}
              aria-label={avatarLabel(a, lang) || t('googlePhoto')} />
            <Avatar avatar={a} name="" size={48} />
            <span>{avatarLabel(a, lang) || t('googlePhoto')}</span>
            {value === a && <span className="sr-only">{t('selected')}</span>}
          </label>
        ))}
      </div>
      </details>
    </fieldset>
  );
}
