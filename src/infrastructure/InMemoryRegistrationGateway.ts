import type { RegistrationGateway } from '@/application/ports/RegistrationGateway';
import type { DemoAccount } from '@/domain/auth';
import type { Availability, NewAccount, RegistrationResult } from '@/domain/registration';
import { normalizeEmail } from '@/domain/validation';

const DEFAULT_DELAY_MS = 1000;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Registro simulado en memoria (research.md R4). Agrega las cuentas a la misma lista que usa
 * InMemoryAuthGateway, de modo que la cuenta creada sirve para iniciar sesión (FR-021).
 * CR-01: correo y celular deben ser únicos (FR-012, FR-024).
 */
export class InMemoryRegistrationGateway implements RegistrationGateway {
  private readonly accounts: DemoAccount[] | null;
  private readonly delayMs: number;

  constructor(accounts: DemoAccount[] | null, options: { delayMs?: number } = {}) {
    this.accounts = accounts;
    this.delayMs = options.delayMs ?? DEFAULT_DELAY_MS;
  }

  async checkAvailability(email: string, phone: string): Promise<Availability> {
    await wait(this.delayMs);
    return this.availability(normalizeEmail(email), phone);
  }

  async register(account: NewAccount): Promise<RegistrationResult> {
    await wait(this.delayMs);
    const email = normalizeEmail(account.email);
    // Se vuelve a comprobar: otro registro pudo ocupar el dato durante la verificación (R9).
    const availability = this.availability(email, account.phone);
    if (availability !== 'available') return { kind: availability };
    this.accounts?.push({ ...account, email });
    return { kind: 'success', email };
  }

  private availability(email: string, phone: string): Availability {
    if (!this.accounts) return 'unavailable';
    if (this.accounts.some((candidate) => normalizeEmail(candidate.email) === email)) {
      return 'email-taken';
    }
    if (this.accounts.some((candidate) => candidate.phone === phone)) return 'phone-taken';
    return 'available';
  }
}
