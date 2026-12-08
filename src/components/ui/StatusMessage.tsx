import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  tone?: 'info' | 'error';
  action?: { label: string; href?: string; onClick?: () => void };
}

/** Full-screen state: loading, waiting, not found, error. */
export function StatusMessage({ children, tone = 'info', action }: Props) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className="status-screen">
      <p className={tone === 'error' ? 'text-red-500' : 'text-ink-muted'}>{children}</p>
      {action && (action.href
        ? <a href={action.href} className="irewak-action irewak-action--horizontal">{action.label}</a>
        : <button type="button" onClick={action.onClick} className="irewak-action irewak-action--horizontal">{action.label}</button>)}
    </div>
  );
}
