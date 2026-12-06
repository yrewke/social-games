import { useLang } from '../../i18n/LangContext';
import type { JoinRequest } from '../../services/rooms';
import { StoneButton } from '../ui/StoneButton';

/** Late arrivals waiting at the door. Any member can let them in. */
export function JoinRequests({ requests, onApprove }: { requests: JoinRequest[]; onApprove: (r: JoinRequest) => void }) {
  const { t } = useLang();
  if (!requests.length) return null;
  return (
    <ul aria-live="polite" className="flex flex-col gap-3">
      {requests.map((r) => (
        <li key={r.uid} className="flex items-center justify-between gap-3">
          <span><strong>{r.name}</strong> {t('wantsToJoin')}</span>
          <StoneButton shape="compact" tone="active" onClick={() => onApprove(r)}>{t('letIn')}</StoneButton>
        </li>
      ))}
    </ul>
  );
}
