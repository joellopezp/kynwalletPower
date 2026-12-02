import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MESSAGES, wrongCodeMessage } from '@/domain/messages';
import type { ConfirmRegistrationResult } from '@/domain/registration';
import { expectNoA11yViolations } from '@/test/a11y';
import { createConfirmStub, createResendStub } from '@/test/registerStub';
import { VerificationForm } from './VerificationForm';

const PENDING = {
  displayName: 'Ana Pérez',
  email: 'ana@example.test',
  phone: '+51912345678',
  password: 'Secreto#2026',
};

beforeEach(() => {
  // shouldAdvanceTime: deja avanzar las promesas de React/Testing Library con relojes falsos.
  vi.useFakeTimers({ shouldAdvanceTime: true });
});

afterEach(() => {
  vi.useRealTimers();
});

function setup(result?: ConfirmRegistrationResult) {
  const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
  const confirm = createConfirmStub(result);
  const resendCode = createResendStub();
  const onVerified = vi.fn();
  const onChangePhone = vi.fn();
  const view = render(
    <VerificationForm
      pending={PENDING}
      confirmRegistration={confirm}
      resendCode={resendCode}
      onVerified={onVerified}
      onChangePhone={onChangePhone}
    />,
  );
  const code = screen.getByLabelText('Código de verificación');
  const verify = () => user.click(screen.getByRole('button', { name: 'Verificar' }));
  const enter = async (value: string) => {
    await user.clear(code);
    await user.type(code, value);
    await verify();
  };
  const advance = (ms: number) =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(ms);
    });
  return {
    user,
    confirm,
    resendCode,
    onVerified,
    onChangePhone,
    code,
    verify,
    enter,
    advance,
    ...view,
  };
}

describe('VerificationForm · US6 [AGREGA · CR-01]', () => {
  it('US6-1: muestra título, número oculto, campo de código y "Verificar"', () => {
    const { code } = setup();
    expect(screen.getByRole('heading', { level: 1, name: 'Verifica tu celular' })).toBeVisible();
    expect(screen.getByText(/enviamos al/)).toHaveTextContent('enviamos al +51 9•• ••• 678');
    expect(code).toHaveAttribute('autocomplete', 'one-time-code');
    expect(code).toHaveAttribute('inputmode', 'numeric');
    expect(screen.getByRole('button', { name: 'Verificar' })).toBeEnabled();
  });

  it('FR-027: el código no se muestra en la pantalla', () => {
    const { container } = setup();
    expect(container).not.toHaveTextContent('123456');
  });

  it('US6-2: con 123456 confirma la cuenta y avisa el correo', async () => {
    const { confirm, onVerified, enter } = setup();
    await enter('123456');
    expect(confirm).toHaveBeenCalledWith(PENDING, '123456');
    expect(onVerified).toHaveBeenCalledWith(PENDING.email);
  });

  it('US6-3: un código incompleto no cuenta como intento', async () => {
    const { confirm, code, enter } = setup();
    await enter('123');
    expect(code).toHaveAccessibleDescription(MESSAGES.CODE_FORMAT);
    expect(code).toHaveFocus();
    expect(confirm).not.toHaveBeenCalled();
  });

  it('US6-4: un código incorrecto avisa los intentos restantes', async () => {
    const { onVerified, code, enter } = setup();
    await enter('111111');
    expect(code).toHaveAccessibleDescription(wrongCodeMessage(2));
    expect(code).toHaveValue('');
    await enter('222222');
    expect(code).toHaveAccessibleDescription(wrongCodeMessage(1));
    expect(onVerified).not.toHaveBeenCalled();
  });

  it('US6-5 / FR-029: tras 3 fallos bloquea 5 minutos con cuenta regresiva', async () => {
    const { confirm, code, enter, advance } = setup();
    for (const value of ['111111', '222222', '333333']) await enter(value);
    expect(screen.getByRole('alert')).toHaveTextContent(MESSAGES.CODE_LOCKED);
    expect(screen.getByText('Podrás intentarlo en 5:00')).toBeVisible();
    expect(code).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Verificar' })).toBeDisabled();
    // El contador se actualiza cada segundo: tras 61-62 s quedan 3:59.
    await advance(62_000);
    expect(screen.getByText('Podrás intentarlo en 3:59')).toBeVisible();
    expect(confirm).toHaveBeenCalledTimes(3);
  });

  it('US6-5: al terminar el bloqueo se puede intentar de nuevo', async () => {
    const { onVerified, code, enter, advance } = setup();
    for (const value of ['111111', '222222', '333333']) await enter(value);
    await advance(5 * 60_000 + 1000);
    expect(screen.queryByText(MESSAGES.CODE_LOCKED)).not.toBeInTheDocument();
    expect(code).toBeEnabled();
    await enter('123456');
    expect(onVerified).toHaveBeenCalledOnce();
  });

  it('US6-6 / FR-028: "Reenviar código" se habilita a los 60 s con contador visible', async () => {
    const { advance } = setup();
    const resend = screen.getByRole('button', { name: /Reenviar código/ });
    expect(resend).toBeDisabled();
    expect(resend).toHaveTextContent('Reenviar código en 60 s');
    await advance(1000);
    expect(resend).toHaveTextContent('Reenviar código en 59 s');
    await advance(59_000);
    expect(resend).toBeEnabled();
    expect(resend).toHaveTextContent(/^Reenviar código$/);
  });

  it('US6-7: reenviar simula el envío, avisa y reinicia el contador', async () => {
    const { user, resendCode, advance } = setup();
    await advance(60_000);
    await user.click(screen.getByRole('button', { name: 'Reenviar código' }));
    expect(resendCode).toHaveBeenCalledWith(PENDING.phone);
    expect(await screen.findByRole('status')).toHaveTextContent(MESSAGES.CODE_RESENT);
    expect(screen.getByRole('button', { name: /Reenviar código/ })).toHaveTextContent(
      'Reenviar código en 60 s',
    );
  });

  it('US6-7: reenviar no levanta el bloqueo', async () => {
    const { user, code, enter, advance } = setup();
    for (const value of ['111111', '222222', '333333']) await enter(value);
    await advance(60_000);
    await user.click(screen.getByRole('button', { name: 'Reenviar código' }));
    expect(code).toBeDisabled();
  });

  it('US6-9 / FR-032: "Cambiar celular" pide volver al registro', async () => {
    const { user, onChangePhone } = setup();
    await user.click(screen.getByRole('button', { name: 'Cambiar celular' }));
    expect(onChangePhone).toHaveBeenCalledOnce();
  });

  it('caso borde: varios clics en "Verificar" procesan un solo intento', async () => {
    const { user, confirm, code } = setup();
    confirm.mockImplementation(() => new Promise(() => {}));
    await user.type(code, '111111');
    await user.click(screen.getByRole('button', { name: 'Verificar' }));
    const busy = screen.getByRole('button', { name: 'Verificando…' });
    expect(busy).toBeDisabled();
    await user.click(busy);
    expect(confirm).toHaveBeenCalledOnce();
  });

  it('servicio no disponible → alerta general sin detalles internos', async () => {
    const { enter } = setup({ kind: 'unavailable' });
    await enter('123456');
    expect(screen.getByRole('alert')).toHaveTextContent(MESSAGES.VERIFY_UNAVAILABLE);
  });

  it('dato ocupado mientras verificaba → alerta con el motivo', async () => {
    const { enter } = setup({ kind: 'phone-taken' });
    await enter('123456');
    expect(screen.getByRole('alert')).toHaveTextContent(MESSAGES.PHONE_TAKEN);
  });

  it('FR-030: sin violaciones de accesibilidad, también con error y bloqueo', async () => {
    const { container, enter } = setup();
    await expectNoA11yViolations(container);
    for (const value of ['111111', '222222', '333333']) await enter(value);
    await expectNoA11yViolations(container);
  });
});
