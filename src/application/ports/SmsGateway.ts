/**
 * Puerto de envío y verificación de códigos por SMS (contracts/verification.md, research.md R10).
 * Hoy lo implementa una simulación; en producción, un adaptador hacia un backend propio.
 */
export interface SmsGateway {
  sendCode(phone: string): Promise<void>;
  verifyCode(phone: string, code: string): Promise<boolean>;
}
