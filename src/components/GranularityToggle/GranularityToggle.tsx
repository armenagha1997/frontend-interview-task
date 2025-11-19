import type { Granularity } from '../../types/abTest';
import styles from './GranularityToggle.module.css';

const labels: Record<Granularity, string> = {
  day: 'Day',
  week: 'Week',
};
const options: Granularity[] = ['day', 'week'];

interface GranularityToggleProps {
  value: Granularity;
  onChange: (value: Granularity) => void;
}

export const GranularityToggle = ({ value, onChange }: GranularityToggleProps) => (
  <div className={styles.toggle} role="group" aria-label="Granularity">
    {options.map((option) => (
      <button
        key={option}
        type="button"
        className={`${styles.button} ${value === option ? styles.active : ''}`.trim()}
        aria-pressed={value === option}
        onClick={() => onChange(option)}
      >
        {labels[option]}
      </button>
    ))}
  </div>
);

