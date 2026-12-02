import type { Availability, NewAccount, RegistrationResult } from '@/domain/registration';

/** Puerto de registro (contracts/registration-gateway.md, contracts/verification.md). */
export interface RegistrationGateway {
  /** CR-01: comprueba correo y celular antes de enviar el código (FR-012, FR-024). */
  checkAvailability(email: string, phone: string): Promise<Availability>;
  register(account: NewAccount): Promise<RegistrationResult>;
}
