import { useState } from 'react';
import { CopyIcon, ShareNetworkIcon } from '@phosphor-icons/react';
import { useLang } from '../../i18n/LangContext';
import { QuietButton } from '../ui/QuietButton';

/** Native share where the phone has it, copy everywhere. */
export function InviteLink({ url, title }: { url: string; title: string }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const canShare = typeof navigator.share === 'function';

  const copy = async () => {
    setFailed(false);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch { setFailed(true); }
  };

  return (
    <div className="invite-panel">
      <p className="text-sm text-ink-muted">{t('invite')}</p>
      <input aria-label={t('invite')} className="invite-url" dir="ltr" value={url} readOnly onFocus={(e) => e.target.select()} />
      <div className="flex justify-center gap-4" aria-live="polite">
        <QuietButton onClick={copy}><CopyIcon size={18} />{copied ? t('copied') : t('copyLink')}</QuietButton>
        {canShare && <QuietButton onClick={() => navigator.share({ title, url }).catch(() => {})}><ShareNetworkIcon size={18} />{t('share')}</QuietButton>}
      </div>
      {failed && <p role="alert" className="text-sm text-red-500">{t('copyFailed')}</p>}
    </div>
  );
}
