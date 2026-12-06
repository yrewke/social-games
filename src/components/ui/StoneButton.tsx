import type { ButtonHTMLAttributes } from 'react';

type Shape = 'horizontal' | 'compact';
type Tone = 'action' | 'attention' | 'active';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** horizontal: a 2-3 word command. compact: one word or an icon. */
  shape?: Shape;
  tone?: Tone;
}

/** IREWAK interface stone. Never stretch it for a long label; use QuietButton. */
export function StoneButton({ shape = 'horizontal', tone = 'action', className = '', type = 'button', ...rest }: Props) {
  const toneClass = tone === 'action' ? '' : `irewak-action--${tone}`;
  return <button type={type} className={`irewak-action irewak-action--${shape} ${toneClass} ${className}`} {...rest} />;
}
