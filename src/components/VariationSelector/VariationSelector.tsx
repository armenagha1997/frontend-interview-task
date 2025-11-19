import type { Variation, VariationId } from '../../types/abTest';
import styles from './VariationSelector.module.css';

interface VariationSelectorProps {
  variations: Variation[];
  selected: VariationId[];
  onToggle: (id: VariationId) => void;
}

export const VariationSelector = ({ variations, selected, onToggle }: VariationSelectorProps) => {
  const isLastActive = selected.length === 1;

  return (
    <div className={styles.selector}>
      {variations.map((variation) => {
        const active = selected.includes(variation.id);
        const disableToggle = active && isLastActive;

        return (
          <button
            key={variation.id}
            type="button"
            className={`${styles.option} ${active ? styles.active : ''}`.trim()}
            aria-pressed={active}
            disabled={disableToggle}
            onClick={() => onToggle(variation.id)}
          >
            <span
              className={styles.swatch}
              aria-hidden="true"
              style={{ backgroundColor: variation.color }}
            />
            <span className={styles.meta}>
              <span className={styles.name}>{variation.name}</span>
              <span className={styles.state}>{active ? 'Visible' : 'Hidden'}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
};




