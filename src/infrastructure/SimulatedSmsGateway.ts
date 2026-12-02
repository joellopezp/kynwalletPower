import type { SmsGateway } from '@/application/ports/SmsGateway';

/** Código fijo de la simulación (FR-027). Un proveedor real lo generaría en el backend. */
export const SIMULATED_CODE = '123456';
const DEFAULT_DELAY_MS = 1000;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Envío de SMS simulado (research.md R10). No envía nada ni registra el código; para producción
 * se reemplaza por un adaptador hacia un backend que use un proveedor (Twilio Verify, AWS SNS).
 */
export class SimulatedSmsGateway implements SmsGateway {
  private readonly delayMs: number;

  constructor(options: { delayMs?: number } = {}) {
    this.delayMs = options.delayMs ?? DEFAULT_DELAY_MS;
  }

  // La simulación no usa el número ni lo registra.
  async sendCode(): Promise<void> {
    await wait(this.delayMs);
  }

  async verifyCode(_phone: string, code: string): Promise<boolean> {
    await wait(this.delayMs);
    return code === SIMULATED_CODE;
  }
}
