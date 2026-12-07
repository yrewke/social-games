import { useState } from 'react';
import { useSavedAvatar } from '../../hooks/useSavedAvatar';
import { useSavedName } from '../../hooks/useSavedName';
import { useLang } from '../../i18n/LangContext';
import { AvatarPicker } from '../ui/AvatarPicker';
import { StoneButton } from '../ui/StoneButton';
import { TextField } from '../ui/TextField';

export function JoinForm({ onJoin }: { onJoin: (name: string, avatar: string) => Promise<void> }) {
  const { t } = useLang();
  const [name, setName] = useSavedName();
  const [avatar, setAvatar] = useSavedAvatar();
  const [busy, setBusy] = useState(false);

  return (
    <form className="flex flex-col gap-6" onSubmit={async (e) => { e.preventDefault(); setBusy(true); await onJoin(name, avatar); setBusy(false); }}>
      <TextField label={t('yourName')} value={name} maxLength={24} required onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
      <AvatarPicker value={avatar} onChange={setAvatar} />
      <StoneButton type="submit" tone="attention" disabled={busy || !name.trim()}>{t('joinRoom')}</StoneButton>
    </form>
  );
}
