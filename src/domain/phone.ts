import { MESSAGES } from './messages';

/** Solo celulares de Perú en esta versión (spec, Assumptions · CR-01). */
export const PHONE_PREFIX = '+51';
const MOBILE_PATTERN = /^9\d{8}$/;

/** Quita espacios y guiones (caso borde de CR-01). */
export function normalizePhone(phone: string): string {
  return phone.replace(/[\s-]/g, '');
}

/** FR-023: 9 dígitos que empiezan en 9. */
export function validatePhone(phone: string): string | undefined {
  const digits = normalizePhone(phone);
  if (digits === '') return MESSAGES.PHONE_REQUIRED;
  if (!MOBILE_PATTERN.test(digits)) return MESSAGES.PHONE_INVALID;
  return undefined;
}

/** Formato con el que se guarda y se compara el celular: +51XXXXXXXXX. */
export function toE164(phone: string): string {
  return `${PHONE_PREFIX}${normalizePhone(phone)}`;
}

/** Oculta los dígitos centrales para mostrar a dónde se envió el código (US6-1). */
export function maskPhone(e164: string): string {
  const digits = e164.slice(PHONE_PREFIX.length);
  return `${PHONE_PREFIX} ${digits.slice(0, 1)}•• ••• ${digits.slice(-3)}`;
}
