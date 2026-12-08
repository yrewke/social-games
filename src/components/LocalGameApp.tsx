import { useState } from 'react';
import { getPack, PACKS } from '../content/packs';
import { useLocalGame } from '../hooks/useLocalGame';
import { LangProvider, useLang } from '../i18n/LangContext';
import { AppShell } from './app/AppShell';
import { GameScreen } from './game/GameScreen';
import { PackPicker } from './game/PackPicker';

function LocalGame() {
  const [packId, setPackId] = useState(PACKS[0].id);
  const game = useLocalGame(getPack(packId));
  const { t } = useLang();
  return (
    <div className={`local-game ${!game.state ? 'local-setup' : ''}`}>
      {!game.state && <header className="setup-intro"><h1>{t('setupTitle')}</h1><p>{t('setupHelp')}</p></header>}
      {!game.state && <PackPicker value={packId} onChange={setPackId} />}
      <GameScreen game={game} />
    </div>
  );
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
