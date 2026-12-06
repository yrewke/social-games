import type { ButtonHTMLAttributes } from 'react';

/** Low-consequence or secondary action, drawn as text with a full touch target. */
export function QuietButton({ className = '', type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center gap-2 text-sm text-link underline underline-offset-4 disabled:opacity-55 ${className}`}
      {...rest}
    />
  );
}
