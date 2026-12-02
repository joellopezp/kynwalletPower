import type { SmsGateway } from '@/application/ports/SmsGateway';
import { SimulatedSmsGateway, SIMULATED_CODE } from './SimulatedSmsGateway';

describe('SimulatedSmsGateway · FR-027 [AGREGA · CR-01]', () => {
  const gateway: SmsGateway = new SimulatedSmsGateway({ delayMs: 0 });

  it('FR-027: el código válido es 123456', async () => {
    expect(SIMULATED_CODE).toBe('123456');
    await expect(gateway.verifyCode('+51912345678', '123456')).resolves.toBe(true);
  });

  it('FR-027: cualquier otro código es inválido', async () => {
    await expect(gateway.verifyCode('+51912345678', '654321')).resolves.toBe(false);
  });

  it('el envío se simula sin registrar el código en la consola', async () => {
    const log = vi.spyOn(console, 'log');
    await expect(gateway.sendCode('+51912345678')).resolves.toBeUndefined();
    expect(log).not.toHaveBeenCalled();
    log.mockRestore();
  });

  it('simula la espera de red con el retraso por defecto', async () => {
    vi.useFakeTimers();
    try {
      const promise = new SimulatedSmsGateway().verifyCode('+51912345678', '123456');
      await vi.advanceTimersByTimeAsync(1000);
      await expect(promise).resolves.toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
});
