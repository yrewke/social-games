import type { Question } from '../../game/engine';
import { useState } from 'react';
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
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <ol className={`card-grid ${nextOnly ? 'card-grid--ordered' : ''}`}>
      {deck.map((q, i) => {
        if (nextOnly && q.id !== nextOnly) return null;
        const isUsed = used.includes(q.id);
        const locked = disabled || isUsed || !playable.has(q.id) || (nextOnly !== undefined && nextOnly !== q.id);
        return (
          <li key={q.id}>
            <button
              type="button"
              disabled={locked}
              aria-label={`${t('card')} ${i + 1}`}
              aria-current={nextOnly === q.id ? 'step' : undefined}
              onClick={() => { setPicked(q.id); onPick(q.id); }}
              className={`talisman-card ${picked === q.id ? 'talisman-card--picked' : ''} ${isUsed ? 'talisman-card--used' : ''} ${nextOnly === q.id ? 'talisman-card--next' : ''}`}
            >
              <span className="talisman-number">{isUsed ? '' : i + 1}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
