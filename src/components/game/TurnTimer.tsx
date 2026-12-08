import { useEffect, useState } from 'react';
import { useLang } from '../../i18n/LangContext';

/** Local countdown to a stored deadline. Never writes anything. */
export function TurnTimer({ deadline }: { deadline: number }) {
  const { t } = useLang();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const left = Math.max(0, Math.ceil((deadline - now) / 1000));
  const mm = String(Math.floor(left / 60)).padStart(1, '0');
  const ss = String(left % 60).padStart(2, '0');

  return (
    <p role={left === 0 ? 'status' : 'timer'} className={`turn-timer text-sm ${left === 0 ? 'text-red-500' : 'text-ink-muted'}`}>
      <span>{left === 0 ? t('timeUp') : t('turnTimer')}</span>
      {left > 0 && <span dir="ltr">{mm}:{ss}</span>}
    </p>
  );
}
