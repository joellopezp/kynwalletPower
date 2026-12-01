import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createAuthenticate } from '@/application/authenticate';
import { createRegister } from '@/application/register';
import { InMemoryAuthGateway } from '@/infrastructure/InMemoryAuthGateway';
import { InMemoryRegistrationGateway } from '@/infrastructure/InMemoryRegistrationGateway';
import { expectNoA11yViolations } from '@/test/a11y';
import { createAuthStub } from '@/test/authStub';
import { TEST_ACCOUNT } from '@/test/fixtures';
import { createRegisterStub } from '@/test/registerStub';
import { App } from './App';

const NEW_USER = {
  fullName: 'Ana Pérez',
  email: 'ana@example.test',
  password: 'secreto-123',
};

function renderApp(url = '/') {
  window.history.replaceState(null, '', url);
  return render(
    <App authenticate={createAuthStub().authenticate} register={createRegisterStub().register} />,
  );
}

/** App con los gateways en memoria reales compartiendo la lista (integración, FR-021). */
function renderIntegratedApp(url = '/registro') {
  window.history.replaceState(null, '', url);
  const accounts = [{ ...TEST_ACCOUNT }];
  render(
    <App
      authenticate={createAuthenticate(new InMemoryAuthGateway(accounts, { delayMs: 0 }))}
      register={createRegister(new InMemoryRegistrationGateway(accounts, { delayMs: 0 }))}
    />,
  );
  return userEvent.setup();
}

async function fillRegistration(user: ReturnType<typeof userEvent.setup>, email: string) {
  await user.type(screen.getByLabelText('Nombre completo'), NEW_USER.fullName);
  await user.type(screen.getByLabelText('Correo electrónico'), email);
  await user.type(screen.getByLabelText('Contraseña'), NEW_USER.password);
  await user.type(screen.getByLabelText('Confirmar contraseña'), NEW_USER.password);
  await user.click(screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }));
  await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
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
    await userEvent.click(screen.getByRole('button', { name: 'Apple' }));
    await expectNoA11yViolations(container);
  });
});

describe('App · 002 US1 registro de punta a punta', () => {
  it('US1-1/US1-7: registro exitoso → /login con aviso, correo prellenado y foco', async () => {
    const user = renderIntegratedApp();
    await fillRegistration(user, NEW_USER.email);
    expect(
      await screen.findByText('Tu cuenta se creó con éxito. Inicia sesión para continuar.'),
    ).toBeVisible();
    expect(window.location.pathname).toBe('/login');
    expect(window.location.href).not.toContain('ana');
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue(NEW_USER.email);
    expect(screen.getByLabelText('Contraseña')).toHaveFocus();
  });

  it('US1-8 / FR-021: la cuenta creada sirve para iniciar sesión', async () => {
    const user = renderIntegratedApp();
    await fillRegistration(user, NEW_USER.email);
    await screen.findByText(/Tu cuenta se creó con éxito/);
    await user.type(screen.getByLabelText('Contraseña'), NEW_USER.password);
    await user.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(
      await screen.findByRole('heading', { name: `¡Bienvenido, ${NEW_USER.fullName}!` }),
    ).toBeVisible();
  });

  it('FR-012: un correo de una cuenta existente no se registra', async () => {
    const user = renderIntegratedApp();
    await fillRegistration(user, TEST_ACCOUNT.email.toUpperCase());
    expect(await screen.findByText('Ya existe una cuenta con este correo')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/registro');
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
