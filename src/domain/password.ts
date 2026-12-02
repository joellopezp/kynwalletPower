import { MESSAGES } from './messages';

/** Política de contraseña del registro (FR-005 · CR-01, research.md R12). */
export const REGISTER_PASSWORD_MIN_LENGTH = 10;
export const REGISTER_PASSWORD_MAX_LENGTH = 128;

export type PasswordStrength = 'weak' | 'medium' | 'strong';

type Rule = { test: (password: string) => boolean; message: string };

/** Reglas en el orden en que se informan al usuario. */
const RULES: readonly Rule[] = [
  {
    test: (password) => password.length >= REGISTER_PASSWORD_MIN_LENGTH,
    message: MESSAGES.PASSWORD_MIN_10,
  },
  { test: (password) => /\p{Lu}/u.test(password), message: MESSAGES.PASSWORD_NEEDS_UPPER },
  { test: (password) => /\p{N}/u.test(password), message: MESSAGES.PASSWORD_NEEDS_NUMBER },
  // Símbolo: cualquier carácter que no sea letra ni número (incluye el espacio).
  { test: (password) => /[^\p{L}\p{N}]/u.test(password), message: MESSAGES.PASSWORD_NEEDS_SYMBOL },
];

/** Devuelve el mensaje de la primera regla que falta, o undefined si la contraseña es válida. */
export function passwordPolicyError(password: string): string | undefined {
  if (password === '') return MESSAGES.PASSWORD_REQUIRED;
  if (password.length > REGISTER_PASSWORD_MAX_LENGTH) return MESSAGES.PASSWORD_TOO_LONG;
  return RULES.find((rule) => !rule.test(password))?.message;
}

/** Fortaleza según las reglas cumplidas: 0–2 Débil, 3 Media, 4 Fuerte (FR-025). */
export function passwordStrength(password: string): PasswordStrength | null {
  if (password === '') return null;
  const met = RULES.filter((rule) => rule.test(password)).length;
  if (met === RULES.length) return 'strong';
  return met === RULES.length - 1 ? 'medium' : 'weak';
}
