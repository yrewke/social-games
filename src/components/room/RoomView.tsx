import { useRoomGame } from '../../hooks/useRoomGame';
import { useLang } from '../../i18n/LangContext';
import { roomLink } from '../../services/rooms';
import { GameScreen } from '../game/GameScreen';
import { StatusMessage } from '../ui/StatusMessage';
import { JoinForm } from './JoinForm';
import { JoinRequests } from './JoinRequests';
import { Lobby } from './Lobby';

/** One online room, from the door to the last card. */
export function RoomView({ roomId, uid }: { roomId: string; uid: string }) {
  const { t } = useLang();
  const r = useRoomGame(roomId, uid);

  if (r.status === 'loading') return <StatusMessage>{t('loading')}</StatusMessage>;
  if (r.status === 'notFound') return <StatusMessage action={{ label: t('newRoom'), href: '/room/' }}>{t('roomNotFound')}</StatusMessage>;
  if (r.status === 'error') return <StatusMessage tone="error" action={{ label: t('retry'), onClick: () => location.reload() }}>{t('somethingWrong')}</StatusMessage>;
  if (r.status === 'requested') return <StatusMessage>{t('requestSent')}</StatusMessage>;
  if (r.status === 'outsider') return <><JoinForm onJoin={r.join} />{r.error && <p role="alert" className="text-red-500">{t('somethingWrong')}</p>}</>;

  const room = r.room!;
  if (room.phase !== 'lobby' && !r.game.state) return r.error
    ? <StatusMessage tone="error" action={{ label: t('retry'), onClick: () => location.reload() }}>{t('somethingWrong')}</StatusMessage>
    : <StatusMessage>{t('loading')}</StatusMessage>;
  const players = room.order.map((id) => ({ id, name: room.members[id], avatar: room.avatars?.[id] }));

  return (
    <div className="flex flex-1 flex-col gap-8">
      <JoinRequests requests={r.requests} onApprove={r.approve} />
      {room.phase === 'lobby'
        ? <Lobby roomName={room.name} link={roomLink(roomId)} players={players} me={uid} onStart={() => r.game.start([])} />
        : <GameScreen game={r.game} />}
      {r.error && <p role="alert" className="text-sm text-red-500">{t('somethingWrong')}</p>}
    </div>
  );
}
