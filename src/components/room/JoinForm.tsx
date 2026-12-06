import { useState } from 'react';
import { useSavedName } from '../../hooks/useSavedName';
import { useLang } from '../../i18n/LangContext';
import { StoneButton } from '../ui/StoneButton';
import { TextField } from '../ui/TextField';

export function JoinForm({ onJoin }: { onJoin: (name: string) => Promise<void> }) {
  const { t } = useLang();
  const [name, setName] = useSavedName();
  const [busy, setBusy] = useState(false);

  return (
    <form className="flex flex-col gap-6" onSubmit={async (e) => { e.preventDefault(); setBusy(true); await onJoin(name); setBusy(false); }}>
      <TextField label={t('yourName')} value={name} maxLength={24} required onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
      <StoneButton type="submit" tone="attention" disabled={busy || !name.trim()}>{t('joinRoom')}</StoneButton>
    </form>
  );
}
