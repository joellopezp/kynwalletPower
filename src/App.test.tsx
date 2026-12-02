import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createAuthenticate } from '@/application/authenticate';
import { createConfirmRegistration } from '@/application/confirmRegistration';
import { createResendCode } from '@/application/resendCode';
import { createStartRegistration } from '@/application/startRegistration';
import type { DemoAccount } from '@/domain/auth';
import { MESSAGES } from '@/domain/messages';
import { InMemoryAuthGateway } from '@/infrastructure/InMemoryAuthGateway';
import { InMemoryRegistrationGateway } from '@/infrastructure/InMemoryRegistrationGateway';
import { SimulatedSmsGateway } from '@/infrastructure/SimulatedSmsGateway';
import { expectNoA11yViolations } from '@/test/a11y';
import { createAuthStub } from '@/test/authStub';
import { TEST_ACCOUNT } from '@/test/fixtures';
import {
  createConfirmStub,
  createResendStub,
  createStartRegistrationStub,
} from '@/test/registerStub';
import { App } from './App';

const NEW_USER = {
  fullName: 'Ana Pérez',
  email: 'ana@example.test',
  phone: '912345678',
  password: 'Secreto#2026',
};

type User = ReturnType<typeof userEvent.setup>;

function renderApp(url = '/') {
  window.history.replaceState(null, '', url);
  return render(
    <App
      authenticate={createAuthStub().authenticate}
      startRegistration={createStartRegistrationStub().startRegistration}
      confirmRegistration={createConfirmStub()}
      resendCode={createResendStub()}
    />,
  );
}

/** App con los adaptadores reales en memoria compartiendo la lista (integración, FR-021). */
function renderIntegratedApp(url = '/registro') {
  window.history.replaceState(null, '', url);
  const accounts: DemoAccount[] = [{ ...TEST_ACCOUNT, phone: '+51987654321' }];
  const registration = new InMemoryRegistrationGateway(accounts, { delayMs: 0 });
  const sms = new SimulatedSmsGateway({ delayMs: 0 });
  const view = render(
    <App
      authenticate={createAuthenticate(new InMemoryAuthGateway(accounts, { delayMs: 0 }))}
      startRegistration={createStartRegistration(registration, sms)}
      confirmRegistration={createConfirmRegistration(registration, sms)}
      resendCode={createResendCode(sms)}
    />,
  );
  return { user: userEvent.setup(), accounts, ...view };
}

async function fillRegistration(user: User, overrides: Partial<typeof NEW_USER> = {}) {
  const data = { ...NEW_USER, ...overrides };
  await user.type(screen.getByLabelText('Nombre completo'), data.fullName);
  await user.type(screen.getByLabelText('Correo electrónico'), data.email);
  await user.type(screen.getByLabelText('Celular'), data.phone);
  await user.type(screen.getByLabelText('Contraseña'), data.password);
  await user.type(screen.getByLabelText('Confirmar contraseña'), data.password);
  await user.click(screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }));
  await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
}

async function enterCode(user: User, code: string) {
  const input = await screen.findByLabelText('Código de verificación');
  await user.clear(input);
  await user.type(input, code);
  await user.click(screen.getByRole('button', { name: 'Verificar' }));
}

describe('App · accesibilidad de la pantalla completa (FR-015, SC-005)', () => {
  it('vista de login sin violaciones', async () => {
    const { container } = renderApp();
    await expectNoA11yViolations(container);
  });

  it('vista de login con errores visibles sin violaciones', async () => {
    const { container } = renderApp();
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await userEvent.click(screen.getByRole('button', { name: 'Google' }));
    await expectNoA11yViolations(container);
  });

  it('vista de bienvenida sin violaciones', async () => {
    const { container } = renderApp();
    await userEvent.type(screen.getByLabelText('Correo electrónico'), TEST_ACCOUNT.email);
    await userEvent.type(screen.getByLabelText('Contraseña'), TEST_ACCOUNT.password);
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await screen.findByRole('heading', { name: /Bienvenido,/ });
    await expectNoA11yViolations(container);
  });

  it('002 SC-004: registro vacío y con errores sin violaciones', async () => {
    const { container } = renderApp('/registro');
    await expectNoA11yViolations(container);
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    await expectNoA11yViolations(container);
  });

  it('FR-030 (CR-01): /verificacion sin violaciones', async () => {
    const { user, container } = renderIntegratedApp();
    await fillRegistration(user);
    await screen.findByRole('heading', { name: 'Verifica tu celular' });
    await expectNoA11yViolations(container);
  });
});

// Flujos de punta a punta con mucha escritura: más margen cuando corre con cobertura.
describe('App · CR-01 registro con verificación de celular', { timeout: 20_000 }, () => {
  it('US1-1 / US6-1: un registro válido lleva a /verificacion sin crear la cuenta', async () => {
    const { user, accounts } = renderIntegratedApp();
    await fillRegistration(user);
    expect(await screen.findByRole('heading', { name: 'Verifica tu celular' })).toBeVisible();
    expect(window.location.pathname).toBe('/verificacion');
    expect(document.title).toBe('Verifica tu celular · KynWallet');
    // SC-007: la cuenta aún no existe.
    expect(accounts).toHaveLength(1);
  });

  it('US6-2 / FR-013: con 123456 la cuenta se crea y se llega a /login con aviso', async () => {
    const { user, accounts } = renderIntegratedApp();
    await fillRegistration(user);
    await enterCode(user, '123456');
    expect(
      await screen.findByText('Tu cuenta se creó con éxito. Inicia sesión para continuar.'),
    ).toBeVisible();
    expect(window.location.pathname).toBe('/login');
    expect(window.location.href).not.toContain('ana');
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue(NEW_USER.email);
    expect(screen.getByLabelText('Contraseña')).toHaveFocus();
    expect(accounts).toContainEqual(
      expect.objectContaining({ email: NEW_USER.email, phone: '+51912345678' }),
    );
  });

  it('US1-8 / FR-021: la cuenta verificada sirve para iniciar sesión', async () => {
    const { user } = renderIntegratedApp();
    await fillRegistration(user);
    await enterCode(user, '123456');
    await screen.findByText(/Tu cuenta se creó con éxito/);
    await user.type(screen.getByLabelText('Contraseña'), NEW_USER.password);
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(
      await screen.findByRole('heading', { name: `¡Bienvenido, ${NEW_USER.fullName}!` }),
    ).toBeVisible();
  });

  it('SC-007: con un código incorrecto la cuenta no se crea', async () => {
    const { user, accounts } = renderIntegratedApp();
    await fillRegistration(user);
    await enterCode(user, '111111');
    expect(await screen.findByText(/Código incorrecto/)).toBeVisible();
    expect(accounts).toHaveLength(1);
  });

  it('US2-12 / FR-024: un celular ya registrado no pasa a la verificación', async () => {
    const { user } = renderIntegratedApp();
    await fillRegistration(user, { phone: '987 654 321' });
    expect(await screen.findByText(MESSAGES.PHONE_TAKEN)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/registro');
  });

  it('FR-012: un correo existente no pasa a la verificación', async () => {
    const { user } = renderIntegratedApp();
    await fillRegistration(user, { email: TEST_ACCOUNT.email.toUpperCase() });
    expect(await screen.findByText(MESSAGES.EMAIL_TAKEN)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/registro');
  });

  it('US6-8 / FR-031: /verificacion sin registro pendiente redirige a /registro', async () => {
    renderApp('/verificacion');
    expect(await screen.findByRole('heading', { name: 'Crea tu cuenta' })).toBeVisible();
    expect(window.location.pathname).toBe('/registro');
  });

  it('US6-9 / FR-032: "Cambiar celular" vuelve con los datos escritos', async () => {
    const { user } = renderIntegratedApp();
    await fillRegistration(user);
    await user.click(await screen.findByRole('button', { name: 'Cambiar celular' }));
    expect(screen.getByRole('heading', { name: 'Crea tu cuenta' })).toBeVisible();
    expect(screen.getByLabelText('Nombre completo')).toHaveValue(NEW_USER.fullName);
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue(NEW_USER.email);
    expect(screen.getByLabelText('Celular')).toHaveValue(NEW_USER.phone);
    expect(screen.getByLabelText('Contraseña')).toHaveValue('');
  });

  it('US6-9: al reenviar el registro los intentos empiezan de cero', async () => {
    const { user } = renderIntegratedApp();
    await fillRegistration(user);
    await enterCode(user, '111111');
    await screen.findByText(/Te quedan 2 intentos/);
    await user.click(screen.getByRole('button', { name: 'Cambiar celular' }));
    await user.type(screen.getByLabelText('Contraseña'), NEW_USER.password);
    await user.type(screen.getByLabelText('Confirmar contraseña'), NEW_USER.password);
    await user.click(screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }));
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    await enterCode(user, '222222');
    expect(await screen.findByText(/Te quedan 2 intentos/)).toBeVisible();
  });
});

describe('App · 002 US3 navegación entre registro e inicio de sesión', () => {
  it('US3-1: "Inicia sesión" muestra el login sin aviso de éxito', async () => {
    renderApp('/registro');
    expect(document.title).toBe('Crea tu cuenta · KynWallet');
    expect(screen.getByText(/camino financiero/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Inicia sesión' }));
    expect(screen.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeVisible();
    expect(window.location.pathname).toBe('/login');
    expect(document.title).toBe('Inicia sesión · KynWallet');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('US3-2: "Regístrate" muestra el registro vacío', async () => {
    renderApp('/login');
    await userEvent.click(screen.getByRole('button', { name: 'Regístrate' }));
    expect(screen.getByRole('heading', { name: 'Crea tu cuenta' })).toBeVisible();
    expect(window.location.pathname).toBe('/registro');
    expect(screen.getByLabelText('Nombre completo')).toHaveValue('');
  });

  it('US3-3: el botón Atrás vuelve a la pantalla anterior', async () => {
    renderApp('/login');
    await userEvent.click(screen.getByRole('button', { name: 'Regístrate' }));
    act(() => {
      window.history.replaceState(null, '', '/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.getByRole('heading', { name: 'Bienvenido de nuevo' })).toBeVisible();
  });
});
