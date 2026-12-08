import { useLang } from '../../i18n/LangContext';
import { useState } from 'react';
import { HourglassIcon } from '@phosphor-icons/react';
import type { JoinRequest } from '../../services/rooms';
import { Avatar } from '../ui/Avatar';
import { StoneButton } from '../ui/StoneButton';

/** Late arrivals waiting at the door. Any member can let them in. */
export function JoinRequests({ requests, onApprove }: { requests: JoinRequest[]; onApprove: (r: JoinRequest) => unknown }) {
  const { t } = useLang();
  const [busy, setBusy] = useState<string | null>(null);
  const [approved, setApproved] = useState('');
  if (!requests.length && !approved) return null;
  return (
    <div className="join-requests">
    {approved && <p role="status" className="text-sm">{approved} · {t('approved')}</p>}
    <ul aria-live="polite" className="flex flex-col gap-3">
      {requests.map((r) => (
        <li key={r.uid} className="flex items-center justify-between gap-3">
          <Avatar avatar={r.avatar} name={r.name} size={32} />
          <span className="flex-1"><strong>{r.name}</strong> {t('wantsToJoin')}</span>
          <StoneButton shape="compact" tone="active" disabled={busy !== null} onClick={async () => {
            setBusy(r.uid);
            try { const result = await onApprove(r); if (result === true) setApproved(r.name); } finally { setBusy(null); }
          }}>{busy === r.uid ? <HourglassIcon size={24} aria-label={t('working')} /> : t('letIn')}</StoneButton>
        </li>
      ))}
    </ul>
    </div>
  );
}
