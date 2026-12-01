import type { ReactNode } from 'react';
import styles from './Alert.module.css';

type Tone = 'error' | 'info' | 'success';

type AlertProps = {
  tone: Tone;
  children: ReactNode;
};

/** Mensaje global anunciado por tecnologías de asistencia (FR-015; 002: FR-013, FR-015). */
export function Alert({ tone, children }: AlertProps) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`${styles.alert} ${styles[tone]}`}>
      {/* Icono decorativo dibujado con CSS: no forma parte del texto anunciado. */}
      <span className={styles.icon} aria-hidden="true" />
      <span className={styles.message}>{children}</span>
    </div>
  );
}
