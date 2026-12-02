import type { DemoAccount } from '@/domain/auth';
import { toE164, validatePhone } from '@/domain/phone';
import {
  isValidEmail,
  isValidPasswordLength,
  NAME_MAX_LENGTH,
  normalizeEmail,
} from '@/domain/validation';

function toAccount(value: unknown): DemoAccount | null {
  if (typeof value !== 'object' || value === null) return null;
  const { email, password, displayName, phone } = value as Record<string, unknown>;
  if (typeof email !== 'string' || typeof password !== 'string') return null;
  if (typeof displayName !== 'string') return null;

  const name = displayName.trim();
  const validName = name.length >= 1 && name.length <= NAME_MAX_LENGTH;
  if (!isValidEmail(email) || !isValidPasswordLength(password) || !validName) return null;

  const account: DemoAccount = { email: normalizeEmail(email), password, displayName: name };
  if (phone === undefined) return account;
  // CR-01: celular opcional; si viene, debe ser válido (research.md R13).
  if (typeof phone !== 'string' || validatePhone(phone)) return null;
  return { ...account, phone: toE164(phone) };
}

/**
 * Lee las cuentas de demostración de la configuración externa (VITE_DEMO_USERS).
 * Devuelve null si la configuración falta o es inválida (contracts/auth-gateway.md).
 */
export function loadDemoAccounts(raw: string | undefined): DemoAccount[] | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parsed) || parsed.length === 0) return null;

  const accounts: DemoAccount[] = [];
  for (const item of parsed) {
    const account = toAccount(item);
    if (!account) return null;
    accounts.push(account);
  }
  const uniqueEmails = new Set(accounts.map((account) => account.email));
  return uniqueEmails.size === accounts.length ? accounts : null;
}
