import packJson from '../content/packs/friends-starter.json';
import type { Pack } from '../game/engine';
import { useLocalGame } from '../hooks/useLocalGame';
import { LangProvider } from '../i18n/LangContext';
import { AppShell } from './app/AppShell';
import { GameScreen } from './game/GameScreen';

const pack = packJson as Pack;

function LocalGame() {
  const game = useLocalGame(pack);
  return <GameScreen game={game} />;
}

/** Island entry point: one device, everyone passes the phone. */
export default function LocalGameApp() {
  return (
    <LangProvider>
      <AppShell>
        <LocalGame />
      </AppShell>
    </LangProvider>
  );
}
