interface Props {
  text: string;
}

/** The revealed prompt. Sunlight 200 with dark ink: the one emitting moment. */
export function PromptCard({ text }: Props) {
  return (
    <div role="status" className="rounded-md bg-[var(--irewak-brand-sunlight-200)] p-6 font-heading text-2xl font-bold text-[var(--irewak-ink-dark)] leading-[1.8]">
      {text}
    </div>
  );
}
