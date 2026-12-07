import { PACKS } from '../../content/packs';
import { useLang } from '../../i18n/LangContext';

/** Choose a question pack. Ordered packs are journeys revealed card by card. */
export function PackPicker({ value, onChange }: { value: string; onChange: (packId: string) => void }) {
  const { t, lang } = useLang();
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm text-ink-muted">{t('pickPack')}</legend>
      {PACKS.map((p) => (
        <label
          key={p.id}
          className={`flex cursor-pointer flex-col gap-1 rounded-md p-4 ${value === p.id ? 'bg-active text-[var(--irewak-surface-dark)]' : 'bg-surface-subtle'}`}
        >
          <input type="radio" name="pack" className="sr-only" checked={value === p.id} onChange={() => onChange(p.id)} />
          <span className="flex items-baseline justify-between gap-2">
            <strong>{p.title[lang]}</strong>
            <span className="text-xs">{p.mode === 'ordered' ? t('packOrdered') : t('packShuffle')} · {p.questions.length}</span>
          </span>
          {p.description && <span className="text-sm">{p.description[lang]}</span>}
        </label>
      ))}
      <a href={lang === 'ar' ? '/about/#packs' : '/en/about/#packs'} className="text-sm">{t('aboutPacks')}</a>
    </fieldset>
  );
}
