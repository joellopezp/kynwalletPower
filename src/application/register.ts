import type { RegistrationRequest, RegistrationResult } from '@/domain/registration';
import { normalizeEmail, validateRegistration } from '@/domain/validation';
import type { RegistrationGateway } from './ports/RegistrationGateway';

export type Register = (request: RegistrationRequest) => Promise<RegistrationResult>;

/** Caso de uso: valida, normaliza y delega el registro en el puerto. */
export function createRegister(gateway: RegistrationGateway): Register {
  return async (request) => {
    // Defensa en profundidad (Constitución 5.1): la UI ya valida antes de llamar.
    if (Object.keys(validateRegistration(request)).length > 0) return { kind: 'unavailable' };
    try {
      return await gateway.register({
        displayName: request.fullName.trim(),
        email: normalizeEmail(request.email),
        password: request.password,
      });
    } catch {
      return { kind: 'unavailable' };
    }
  };
}
