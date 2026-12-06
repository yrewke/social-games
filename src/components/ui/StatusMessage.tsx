import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  tone?: 'info' | 'error';
  action?: { label: string; href: string };
}

/** Full-screen state: loading, waiting, not found, error. */
export function StatusMessage({ children, tone = 'info', action }: Props) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className="flex flex-col items-start gap-4">
      <p className={tone === 'error' ? 'text-red-500' : 'text-ink-muted'}>{children}</p>
      {action && <a href={action.href} className="irewak-action irewak-action--horizontal">{action.label}</a>}
    </div>
  );
}
