import { useState } from 'react';
import { useSavedAvatar } from '../../hooks/useSavedAvatar';
import { useSavedName } from '../../hooks/useSavedName';
import { useLang } from '../../i18n/LangContext';
import { createRoom, DEFAULT_TURN_SECONDS } from '../../services/rooms';
import { getPack, PACKS } from '../../content/packs';
import { PackPicker } from '../game/PackPicker';
import { AvatarPicker } from '../ui/AvatarPicker';
import { StoneButton } from '../ui/StoneButton';
import { TextField } from '../ui/TextField';

const TIMER_CHOICES = [0, 180, 300, 600];

export function CreateRoom({ uid, onCreated }: { uid: string; onCreated: (roomId: string) => void }) {
  const { t, lang } = useLang();
  const [name, setName] = useSavedName();
  const [avatar, setAvatar] = useSavedAvatar();
  const [roomName, setRoomName] = useState('');
  const [packId, setPackId] = useState(PACKS[0].id);
  const [turnSeconds, setTurnSeconds] = useState(DEFAULT_TURN_SECONDS);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const submit = async () => {
    setBusy(true);
    setFailed(false);
    try {
      onCreated(await createRoom({ uid, playerName: name, avatar, roomName, lang, pack: getPack(packId), turnSeconds }));
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  return (
    <form className="room-setup" aria-busy={busy} onSubmit={(e) => { e.preventDefault(); if (!busy && name.trim()) submit(); }}>
      <h1 className="setup-intro">{t('createTitle')}</h1>
      <div className="identity-fields">
      <TextField label={t('yourName')} value={name} maxLength={24} required onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
      <AvatarPicker value={avatar} onChange={setAvatar} />
      <TextField label={t('roomName')} value={roomName} maxLength={40} onChange={(e) => setRoomName(e.target.value)} />
      </div>

      <div className="room-options">
      <PackPicker value={packId} onChange={setPackId} />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm text-ink-muted">{t('turnTimer')}</legend>
        <div className="flex flex-wrap gap-2">
          {TIMER_CHOICES.map((s) => (
            <label key={s} className={`flex min-h-11 cursor-pointer items-center rounded-full px-4 ${turnSeconds === s ? 'bg-active text-[var(--irewak-surface-dark)]' : 'bg-surface-subtle'}`}>
              <input type="radio" name="timer" className="sr-only" checked={turnSeconds === s} onChange={() => setTurnSeconds(s)} />
              {s === 0 ? t('timerOff') : `${s / 60} ${t('minutes')}`}
            </label>
          ))}
        </div>
      </fieldset>
      </div>

      <div className="setup-submit"><StoneButton type="submit" tone="attention" disabled={busy || !name.trim()}>{busy ? t('working') : t('createRoom')}</StoneButton></div>
      {failed && <p role="alert" className="text-sm text-red-500">{t('somethingWrong')}</p>}
    </form>
  );
}
