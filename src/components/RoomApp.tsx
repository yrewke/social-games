import { useEffect, useState } from 'react';
import packJson from '../content/packs/friends-starter.json';
import type { Pack } from '../game/engine';
import { useUser } from '../hooks/useUser';
import { LangProvider, useLang } from '../i18n/LangContext';
import { AccountBar } from './app/AccountBar';
import { AppShell } from './app/AppShell';
import { CreateRoom } from './room/CreateRoom';
import { RoomView } from './room/RoomView';
import { StatusMessage } from './ui/StatusMessage';

const pack = packJson as Pack;
// The room id lives in the hash, so it never reaches a server log or the sitemap.
const readRoomId = () => location.hash.slice(1).replace(/[^a-z0-9]/g, '') || null;

function Rooms() {
  const { t } = useLang();
  const { user, error, signIn, signOut } = useUser();
  const [roomId, setRoomId] = useState(readRoomId);

  useEffect(() => {
    const onHash = () => setRoomId(readRoomId());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  if (error) return <StatusMessage tone="error">{t('somethingWrong')}</StatusMessage>;
  if (!user) return <StatusMessage>{t('loading')}</StatusMessage>;
  return (
    // Keyed by account so forms pick up a Google name and room hooks re-subscribe.
    <div key={`${user.uid}:${user.isAnonymous}`} className="flex flex-1 flex-col gap-8">
      <AccountBar user={user} onSignIn={signIn} onSignOut={signOut} />
      {roomId
        ? <RoomView key={roomId} roomId={roomId} uid={user.uid} pack={pack} />
        : <CreateRoom uid={user.uid} pack={pack} onCreated={(id) => { location.hash = id; }} />}
    </div>
  );
}

/** Island entry point for online rooms. */
export default function RoomApp() {
  return (
    <LangProvider>
      <AppShell>
        <Rooms />
      </AppShell>
    </LangProvider>
  );
}
