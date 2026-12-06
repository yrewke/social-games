import { useState } from 'react';
import { Copy, ShareNetwork } from '@phosphor-icons/react';
import { useLang } from '../../i18n/LangContext';
import { QuietButton } from '../ui/QuietButton';

/** Native share where the phone has it, copy everywhere. */
export function InviteLink({ url, title }: { url: string; title: string }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const canShare = typeof navigator.share === 'function';

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-ink-muted">{t('invite')}</p>
      <code className="block overflow-x-auto rounded-md bg-surface-subtle p-3 text-sm" dir="ltr">{url}</code>
      <div className="flex gap-4">
        <QuietButton onClick={copy}><Copy size={18} />{copied ? t('copied') : t('copyLink')}</QuietButton>
        {canShare && <QuietButton onClick={() => navigator.share({ title, url }).catch(() => {})}><ShareNetwork size={18} />{t('share')}</QuietButton>}
      </div>
    </div>
  );
}
