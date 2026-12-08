import { useEffect, useRef } from 'react';

interface Props {
  text: string;
  number?: number;
}

/** The revealed prompt. Sunlight 200 with dark ink: the one emitting moment. */
export function PromptCard({ text, number }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, [text]);
  return (
    <div className="card-reveal">
      <div className="card-flip">
        <div className="talisman-card card-flip-back" aria-hidden="true"><span className="talisman-number">{number}</span></div>
        <div ref={ref} tabIndex={-1} role="status" className="prompt-card">{text}</div>
      </div>
    </div>
  );
}
