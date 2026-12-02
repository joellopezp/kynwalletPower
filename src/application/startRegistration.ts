import { toE164 } from '@/domain/phone';
import type { RegistrationRequest, StartRegistrationResult } from '@/domain/registration';
import { normalizeEmail, validateRegistration } from '@/domain/validation';
import type { RegistrationGateway } from './ports/RegistrationGateway';
import type { SmsGateway } from './ports/SmsGateway';

export type StartRegistration = (request: RegistrationRequest) => Promise<StartRegistrationResult>;

/**
 * Caso de uso "Crear cuenta" de CR-01: valida, normaliza, comprueba que correo y celular estén
 * libres y envía el código. NO crea la cuenta (FR-021, FR-026, research.md R9).
 */
export function createStartRegistration(
  registration: RegistrationGateway,
  sms: SmsGateway,
): StartRegistration {
  return async (request) => {
    // Defensa en profundidad (Constitución 5.1): la UI ya valida antes de llamar.
    if (Object.keys(validateRegistration(request)).length > 0) return { kind: 'unavailable' };
    const pending = {
      displayName: request.fullName.trim(),
      email: normalizeEmail(request.email),
      phone: toE164(request.phone),
      password: request.password,
    };
    try {
      const availability = await registration.checkAvailability(pending.email, pending.phone);
      if (availability !== 'available') return { kind: availability };
      await sms.sendCode(pending.phone);
      return { kind: 'code-sent', pending };
    } catch {
      return { kind: 'unavailable' };
    }
  };
}
