import type { LineStyle } from '../../types/abTest';
import styles from './LineStyleSelector.module.css';

interface LineStyleSelectorProps {
  value: LineStyle;
  onChange: (style: LineStyle) => void;
}

const options: { value: LineStyle; label: string }[] = [
  { value: 'line', label: 'Line' },
  { value: 'smooth', label: 'Smooth' },
  { value: 'area', label: 'Area' },
];

export const LineStyleSelector = ({ value, onChange }: LineStyleSelectorProps) => {
  return (
    <div className={styles.selector}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`${styles.button} ${value === option.value ? styles.active : ''}`}
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};


