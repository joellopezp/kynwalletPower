import type { SmsGateway } from './ports/SmsGateway';

export type ResendCode = (phone: string) => Promise<boolean>;

/** Caso de uso: reenvía el código (US6-7). Devuelve false si el envío falla, sin lanzar. */
export function createResendCode(sms: SmsGateway): ResendCode {
  return async (phone) => {
    try {
      await sms.sendCode(phone);
      return true;
    } catch {
      return false;
    }
  };
}
