import type { Player } from '../../game/engine';
import { useLang } from '../../i18n/LangContext';
import { StoneButton } from '../ui/StoneButton';
import { InviteLink } from './InviteLink';
import { PlayerList } from './PlayerList';

interface Props {
  roomName: string;
  link: string;
  players: Player[];
  me: string;
  onStart: () => void;
}

/** Before the game: share the link and wait. Any member can start. */
export function Lobby({ roomName, link, players, me, onStart }: Props) {
  const { t } = useLang();
  return (
    <section className="lobby-layout">
      {roomName && <h2 className="font-heading text-[2rem] font-bold">{roomName}</h2>}
      <InviteLink url={link} title={roomName || t('appName')} />
      <PlayerList players={players} me={me} />
      <div className="lobby-start flex flex-col items-center gap-2">
        <StoneButton tone="attention" disabled={players.length < 2} onClick={onStart}>{t('start')}</StoneButton>
        {players.length < 2 && <p className="text-sm text-ink-muted">{t('waitingPlayers')}</p>}
      </div>
    </section>
  );
}
