import type { ReactNode } from 'react';
import { BrandPanel, type BrandPanelProps } from '@/ui/layout/BrandPanel/BrandPanel';
import styles from './AuthLayout.module.css';

type AuthLayoutProps = {
  brand?: BrandPanelProps;
  children: ReactNode;
};

/** Distribución compartida por login y registro: panel de marca + formulario (FR-016). */
export function AuthLayout({ brand, children }: AuthLayoutProps) {
  return (
    <div className={styles.screen}>
      <BrandPanel {...brand} />
      <main className={styles.formPanel}>
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}
