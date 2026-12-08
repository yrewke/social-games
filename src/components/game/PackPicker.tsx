import { PACKS } from '../../content/packs';
import { useLang } from '../../i18n/LangContext';

/** Choose a question pack. Ordered packs are journeys revealed card by card. */
export function PackPicker({ value, onChange }: { value: string; onChange: (packId: string) => void }) {
  const { t, lang } = useLang();
  return (
    <fieldset className="pack-picker flex flex-col gap-2">
      <legend className="mb-2 text-sm text-ink-muted">{t('pickPack')}</legend>
      {PACKS.map((p) => (
        <label
          key={p.id}
          className={`pack-option ${value === p.id ? 'is-selected' : ''}`}
        >
          <input type="radio" name="pack" checked={value === p.id} onChange={() => onChange(p.id)} />
          <span className="pack-description">
          <span className="flex flex-wrap items-baseline justify-center gap-2">
            <strong>{p.title[lang]}</strong>
            <span className="text-xs">{p.mode === 'ordered' ? t('packOrdered') : t('packShuffle')} · {p.questions.length}</span>
          </span>
          {p.description && <span className="text-sm">{p.description[lang]}</span>}
          </span>
        </label>
      ))}
      <a href={lang === 'ar' ? '/about/#packs' : '/en/about/#packs'} className="text-sm">{t('aboutPacks')}</a>
    </fieldset>
  );
}
