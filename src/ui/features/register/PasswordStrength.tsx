import { passwordStrength, type PasswordStrength as Level } from '@/domain/password';
import styles from './PasswordStrength.module.css';

const LABELS: Record<Level, string> = { weak: 'Débil', medium: 'Media', strong: 'Fuerte' };

/** Indicador de fortaleza que se actualiza mientras se escribe (FR-025 · CR-01). */
export function PasswordStrength({ password }: { password: string }) {
  const level = passwordStrength(password);
  return (
    <div className={styles.strength} aria-live="polite">
      {level && (
        <>
          <div className={styles.bar} data-level={level} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p className={`${styles.label} ${styles[level]}`}>
            Seguridad de la contraseña: {LABELS[level]}
          </p>
        </>
      )}
    </div>
  );
}
