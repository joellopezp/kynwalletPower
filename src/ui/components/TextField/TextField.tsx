import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import styles from './TextField.module.css';

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  label: string;
  error?: string;
  /** Contenido fijo antes del input, p. ej. el prefijo "+51" (CR-01, FR-022). */
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  ref?: Ref<HTMLInputElement>;
};

export function TextField({
  label,
  error,
  startAdornment,
  endAdornment,
  ref,
  className,
  ...inputProps
}: TextFieldProps) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const startId = `${inputId}-start`;
  const describedBy =
    [startAdornment ? startId : null, error ? errorId : null].filter(Boolean).join(' ') ||
    undefined;
  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <div className={[styles.control, error && styles.invalid].filter(Boolean).join(' ')}>
        {startAdornment && (
          <span id={startId} className={styles.start}>
            {startAdornment}
          </span>
        )}
        <input
          {...inputProps}
          id={inputId}
          ref={ref}
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
        {endAdornment}
      </div>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
