import { useId, type InputHTMLAttributes } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

/** Labelled text input. The label stays visible: placeholders are not labels. */
export function TextField({ label, className = '', ...rest }: Props) {
  const id = useId();
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="text-sm text-ink-muted">{label}</label>
      <input
        id={id}
        className="min-h-11 rounded-md border border-ink-muted/40 bg-surface px-3 text-base text-ink focus-visible:border-focus"
        {...rest}
      />
    </div>
  );
}
