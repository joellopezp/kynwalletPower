import type { ConfirmRegistrationResult, NewAccount } from '@/domain/registration';
import type { RegistrationGateway } from './ports/RegistrationGateway';
import type { SmsGateway } from './ports/SmsGateway';

export type ConfirmRegistration = (
  pending: NewAccount,
  code: string,
) => Promise<ConfirmRegistrationResult>;

/** Caso de uso: verifica el código y recién entonces crea la cuenta (US6-2, FR-021, SC-007). */
export function createConfirmRegistration(
  registration: RegistrationGateway,
  sms: SmsGateway,
): ConfirmRegistration {
  return async (pending, code) => {
    try {
      const valid = await sms.verifyCode(pending.phone, code);
      if (!valid) return { kind: 'invalid-code' };
      return await registration.register(pending);
    } catch {
      return { kind: 'unavailable' };
    }
  };
}
