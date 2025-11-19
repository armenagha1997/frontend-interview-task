import type { Theme } from '../../types/abTest';
import styles from './ThemeToggle.module.css';

interface ThemeToggleProps {
  value: Theme;
  onChange: (theme: Theme) => void;
}

export const ThemeToggle = ({ value, onChange }: ThemeToggleProps) => {
  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={() => onChange(value === 'light' ? 'dark' : 'light')}
      aria-label={`Switch to ${value === 'light' ? 'dark' : 'light'} theme`}
      title={`Switch to ${value === 'light' ? 'dark' : 'light'} theme`}
    >
      <span className={styles.icon}>{value === 'light' ? '🌙' : '☀️'}</span>
      <span className={styles.label}>{value === 'light' ? 'Dark' : 'Light'}</span>
    </button>
  );
};


