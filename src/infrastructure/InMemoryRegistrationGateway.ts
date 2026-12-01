import type { RegistrationGateway } from '@/application/ports/RegistrationGateway';
import type { DemoAccount } from '@/domain/auth';
import type { NewAccount, RegistrationResult } from '@/domain/registration';
import { normalizeEmail } from '@/domain/validation';

const DEFAULT_DELAY_MS = 1000;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Registro simulado en memoria (research.md R4). Agrega las cuentas a la misma lista que usa
 * InMemoryAuthGateway, de modo que la cuenta creada sirve para iniciar sesión (FR-021).
 */
export class InMemoryRegistrationGateway implements RegistrationGateway {
  private readonly accounts: DemoAccount[] | null;
  private readonly delayMs: number;

  constructor(accounts: DemoAccount[] | null, options: { delayMs?: number } = {}) {
    this.accounts = accounts;
    this.delayMs = options.delayMs ?? DEFAULT_DELAY_MS;
  }

  async register(account: NewAccount): Promise<RegistrationResult> {
    await wait(this.delayMs);
    if (!this.accounts) return { kind: 'unavailable' };
    const email = normalizeEmail(account.email);
    const exists = this.accounts.some((candidate) => normalizeEmail(candidate.email) === email);
    if (exists) return { kind: 'email-taken' };
    this.accounts.push({ ...account, email });
    return { kind: 'success', email };
  }
}
