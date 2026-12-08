import type { Player } from '../../game/engine';
import { useLang } from '../../i18n/LangContext';
import { Avatar } from '../ui/Avatar';

export function PlayerList({ players, me }: { players: Player[]; me: string }) {
  const { t } = useLang();
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-ink-muted">{t('players')} · {players.length}</p>
      <ul aria-live="polite" className="flex flex-wrap justify-center gap-2">
        {players.map((p) => (
          <li key={p.id} className={`flex items-center gap-2 rounded-full py-1 ps-1 pe-4 ${p.id === me ? 'bg-active text-[var(--irewak-surface-dark)]' : 'bg-surface-subtle'}`}>
            <Avatar avatar={p.avatar} name={p.name} size={32} />
            {p.name}
            {p.id === me && <span className="text-xs">({t('you')})</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
