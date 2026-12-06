import type { Player } from '../../game/engine';
import { useLang } from '../../i18n/LangContext';

export function PlayerList({ players, me }: { players: Player[]; me: string }) {
  const { t } = useLang();
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-ink-muted">{t('players')} · {players.length}</p>
      <ul className="flex flex-wrap gap-2">
        {players.map((p) => (
          <li key={p.id} className={`rounded-full px-4 py-2 ${p.id === me ? 'bg-active text-[var(--irewak-surface-dark)]' : 'bg-surface-subtle'}`}>
            {p.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
