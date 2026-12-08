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
  const [failed, setFailed] = useState(false);

  return (
    <form className="join-form" aria-busy={busy} onSubmit={async (e) => { e.preventDefault(); if (busy || !name.trim()) return; setBusy(true); setFailed(false); try { await onJoin(name, avatar); } catch { setFailed(true); } finally { setBusy(false); } }}>
      <h1>{t('joinTitle')}</h1>
      <TextField label={t('yourName')} value={name} maxLength={24} required onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
      <AvatarPicker value={avatar} onChange={setAvatar} />
      <StoneButton type="submit" tone="attention" disabled={busy || !name.trim()}>{busy ? t('working') : t('joinRoom')}</StoneButton>
      {failed && <p role="alert" className="text-red-500">{t('somethingWrong')}</p>}
    </form>
  );
}
