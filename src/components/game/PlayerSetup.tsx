import { useState } from 'react';
import { XIcon } from '@phosphor-icons/react';
import type { Player } from '../../game/engine';
import { useLang } from '../../i18n/LangContext';
import { StoneButton } from '../ui/StoneButton';
import { TextField } from '../ui/TextField';

const MAX_NAME = 24;

interface Props {
  onStart: (players: Player[]) => void;
}

/** Collects player names, then hands them to whoever starts the game. */
export function PlayerSetup({ onStart }: Props) {
  const { t } = useLang();
  const [players, setPlayers] = useState<Player[]>([]);
  const [name, setName] = useState('');

  const add = () => {
    const clean = name.trim().slice(0, MAX_NAME);
    if (!clean) return;
    setPlayers((p) => [...p, { id: crypto.randomUUID(), name: clean }]);
    setName('');
  };

  return (
    <section className="player-setup">
      <form className="flex items-end gap-3" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <TextField className="flex-1" label={t('playerName')} value={name} maxLength={MAX_NAME} onChange={(e) => setName(e.target.value)} autoComplete="off" />
        <StoneButton type="submit" shape="compact" disabled={!name.trim()}>{t('add')}</StoneButton>
      </form>

      {players.length > 0 && (
        <ul aria-live="polite" className="flex flex-wrap justify-center gap-2">
          {players.map((p) => (
            <li key={p.id} className="flex items-center gap-1 rounded-full bg-surface-subtle ps-4 pe-1">
              {p.name}
              <button type="button" aria-label={`${t('remove')} ${p.name}`} className="grid min-h-11 min-w-11 cursor-pointer place-items-center text-ink-muted"
                onClick={() => setPlayers((all) => all.filter((x) => x.id !== p.id))}>
                <XIcon size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col items-center gap-2">
        <StoneButton tone="attention" disabled={players.length < 2} onClick={() => onStart(players)}>{t('start')}</StoneButton>
        {players.length < 2 && <p className="text-sm text-ink-muted">{t('needTwo')}</p>}
      </div>
    </section>
  );
}
