import type { User } from 'firebase/auth';
import { useLang } from '../../i18n/LangContext';
import { Avatar } from '../ui/Avatar';
import { QuietButton } from '../ui/QuietButton';

/** Guest by default; one tap links the device to a Google account. */
export function AccountBar({ user, onSignIn, onSignOut }: { user: User; onSignIn: () => void; onSignOut: () => void }) {
  const { t } = useLang();
  if (user.isAnonymous) {
    return (
      <div className="flex items-center justify-between gap-4 text-sm text-ink-muted">
        <span>{t('playingAsGuest')}</span>
        <QuietButton onClick={onSignIn}>{t('signInGoogle')}</QuietButton>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-between gap-4 text-sm text-ink-muted">
      <span className="flex min-w-0 items-center gap-2">
        <Avatar avatar={user.photoURL ?? undefined} name={user.displayName ?? ''} size={28} />
        <span className="truncate">{user.displayName ?? user.email}</span>
      </span>
      <QuietButton onClick={onSignOut}>{t('signOut')}</QuietButton>
    </div>
  );
}
