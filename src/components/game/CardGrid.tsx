import type { Question } from '../../game/engine';
import { useLang } from '../../i18n/LangContext';

interface Props {
  deck: Question[];
  used: string[];
  /** Cards this group may pick now. Others stay in place, locked, so numbers never shift. */
  playable: Set<string>;
  /** In ordered packs only the next card can be chosen. */
  nextOnly?: string;
  /** Whole grid read-only, e.g. while another player has the turn. */
  disabled?: boolean;
  onPick: (questionId: string) => void;
}

/** Numbered face-down cards. Used cards stay in place so numbers never shift. */
export function CardGrid({ deck, used, playable, nextOnly, disabled = false, onPick }: Props) {
  const { t } = useLang();
  return (
    <ol className="grid grid-cols-4 gap-3">
      {deck.map((q, i) => {
        const isUsed = used.includes(q.id);
        const locked = disabled || isUsed || !playable.has(q.id) || (nextOnly !== undefined && nextOnly !== q.id);
        return (
          <li key={q.id}>
            <button
              type="button"
              disabled={locked}
              aria-label={`${t('card')} ${i + 1}`}
              onClick={() => onPick(q.id)}
              className={`grid aspect-[3/4] w-full cursor-pointer place-items-center rounded-md font-heading text-[1.75rem] font-bold
                transition-transform duration-(--irewak-motion-press) active:scale-95 disabled:cursor-not-allowed
                ${isUsed ? 'bg-surface-subtle text-transparent' : 'bg-action text-action-ink disabled:opacity-55'}`}
            >
              {isUsed ? '' : i + 1}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
