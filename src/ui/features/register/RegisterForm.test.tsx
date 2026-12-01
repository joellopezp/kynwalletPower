import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MESSAGES } from '@/domain/messages';
import type { RegistrationResult } from '@/domain/registration';
import { expectNoA11yViolations } from '@/test/a11y';
import { createRegisterStub } from '@/test/registerStub';
import { RegisterForm } from './RegisterForm';

const DATA = {
  fullName: 'Ana Pérez',
  email: 'ana@example.test',
  password: 'secreto-123',
};

function setup(result?: RegistrationResult) {
  const user = userEvent.setup();
  const stub = createRegisterStub(result);
  const onRegistered = vi.fn();
  const onGoToLogin = vi.fn();
  const view = render(
    <RegisterForm register={stub.register} onRegistered={onRegistered} onGoToLogin={onGoToLogin} />,
  );
  const fields = {
    fullName: screen.getByLabelText('Nombre completo'),
    email: screen.getByLabelText('Correo electrónico'),
    password: screen.getByLabelText('Contraseña'),
    confirm: screen.getByLabelText('Confirmar contraseña'),
    terms: screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }),
  };
  const submit = () => user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
  const fillValid = async () => {
    await user.type(fields.fullName, DATA.fullName);
    await user.type(fields.email, DATA.email);
    await user.type(fields.password, DATA.password);
    await user.type(fields.confirm, DATA.password);
    await user.click(fields.terms);
  };
  return { user, stub, onRegistered, onGoToLogin, fields, submit, fillValid, ...view };
}

describe('RegisterForm · estructura (FR-001, FR-002, FR-018)', () => {
  it('FR-001: muestra el título y los cuatro campos con etiqueta', () => {
    const { fields } = setup();
    expect(screen.getByRole('heading', { level: 1, name: 'Crea tu cuenta' })).toBeVisible();
    expect(screen.getByText('Completa tus datos para comenzar')).toBeVisible();
    expect(fields.fullName).toHaveAttribute('autocomplete', 'name');
    expect(fields.email).toHaveAttribute('type', 'email');
    expect(fields.password).toHaveAttribute('autocomplete', 'new-password');
    expect(fields.confirm).toHaveAttribute('autocomplete', 'new-password');
  });

  it('FR-002: la casilla de términos empieza desmarcada', () => {
    const { fields } = setup();
    expect(fields.terms).not.toBeChecked();
  });

  it('FR-018: ambos campos de contraseña tienen control de visibilidad', async () => {
    const { user, fields } = setup();
    const toggles = screen.getAllByRole('button', { name: 'Mostrar contraseña' });
    expect(toggles).toHaveLength(2);
    const [, confirmToggle] = toggles;
    if (confirmToggle) await user.click(confirmToggle);
    expect(fields.confirm).toHaveAttribute('type', 'text');
    expect(fields.password).toHaveAttribute('type', 'password');
  });
});

describe('RegisterForm · US1 Crear una cuenta con datos válidos', () => {
  it('US1-1: envía la solicitud y avisa el correo registrado', async () => {
    const { stub, onRegistered, submit, fillValid } = setup();
    await fillValid();
    await submit();
    expect(stub.register).toHaveBeenCalledWith({
      fullName: DATA.fullName,
      email: DATA.email,
      password: DATA.password,
      confirmPassword: DATA.password,
      acceptedTerms: true,
    });
    expect(onRegistered).toHaveBeenCalledWith(DATA.email);
  });

  it('US1-2: durante el registro el botón está ocupado y no admite reenvíos', async () => {
    const { user, stub, onRegistered, submit, fillValid } = setup();
    stub.defer();
    await fillValid();
    await submit();
    const busy = screen.getByRole('button', { name: 'Creando cuenta…' });
    expect(busy).toBeDisabled();
    expect(busy).toHaveAttribute('aria-busy', 'true');
    await user.click(busy);
    await user.keyboard('{Enter}');
    expect(stub.register).toHaveBeenCalledOnce();
    await act(async () => stub.release());
    expect(onRegistered).toHaveBeenCalledOnce();
  });

  it('US1-5: Enter en un campo envía el formulario', async () => {
    const { user, stub, fields, fillValid } = setup();
    await fillValid();
    await user.click(fields.fullName);
    await user.keyboard('{Enter}');
    expect(stub.register).toHaveBeenCalledOnce();
  });

  it('FR-012: correo existente → error en el campo correo y datos conservados', async () => {
    const { stub, onRegistered, fields, submit, fillValid } = setup({ kind: 'email-taken' });
    await fillValid();
    await submit();
    expect(stub.register).toHaveBeenCalledOnce();
    expect(fields.email).toHaveAccessibleDescription(MESSAGES.EMAIL_TAKEN);
    expect(fields.email).toHaveValue(DATA.email);
    expect(fields.fullName).toHaveValue(DATA.fullName);
    expect(onRegistered).not.toHaveBeenCalled();
  });

  it('FR-020: servicio no disponible → alerta general y datos conservados', async () => {
    const { fields, submit, fillValid } = setup({ kind: 'unavailable' });
    await fillValid();
    await submit();
    expect(await screen.findByRole('alert')).toHaveTextContent(MESSAGES.REGISTER_UNAVAILABLE);
    expect(fields.password).toHaveValue(DATA.password);
  });
});

describe('RegisterForm · US2 Corregir los datos antes de enviar', () => {
  it('US2-1: todo vacío → cinco mensajes, sin registro y foco en el nombre', async () => {
    const { stub, fields, submit } = setup();
    await submit();
    expect(fields.fullName).toHaveAccessibleDescription(MESSAGES.NAME_REQUIRED);
    expect(fields.email).toHaveAccessibleDescription(MESSAGES.EMAIL_REQUIRED);
    expect(fields.password).toHaveAccessibleDescription(MESSAGES.PASSWORD_REQUIRED);
    expect(fields.confirm).toHaveAccessibleDescription(MESSAGES.CONFIRM_REQUIRED);
    expect(fields.terms).toHaveAccessibleDescription(MESSAGES.TERMS_REQUIRED);
    expect(stub.register).not.toHaveBeenCalled();
    expect(fields.fullName).toHaveFocus();
  });

  it('US2-1: el foco va al primer campo con error en orden visual', async () => {
    const { user, fields, submit } = setup();
    await user.type(fields.fullName, DATA.fullName);
    await user.type(fields.email, DATA.email);
    await user.type(fields.password, DATA.password);
    await user.type(fields.confirm, 'otra-clave-99');
    await submit();
    expect(fields.confirm).toHaveFocus();
  });

  it('US2-1: si solo faltan los términos, el foco va a la casilla', async () => {
    const { user, fields, submit } = setup();
    await user.type(fields.fullName, DATA.fullName);
    await user.type(fields.email, DATA.email);
    await user.type(fields.password, DATA.password);
    await user.type(fields.confirm, DATA.password);
    await submit();
    expect(fields.terms).toHaveFocus();
  });

  it('US2-2: un nombre solo con espacios cuenta como vacío', async () => {
    const { user, fields, submit } = setup();
    await user.type(fields.fullName, '    ');
    await submit();
    expect(fields.fullName).toHaveAccessibleDescription(MESSAGES.NAME_REQUIRED);
  });

  it('US2-3: correo inválido al salir del campo', async () => {
    const { user, fields } = setup();
    await user.type(fields.email, 'usuario@');
    await user.tab();
    expect(fields.email).toHaveAccessibleDescription(MESSAGES.EMAIL_INVALID);
  });

  it('US2-4: contraseña corta al salir del campo', async () => {
    const { user, fields } = setup();
    await user.type(fields.password, '1234567');
    await user.click(fields.confirm);
    expect(fields.password).toHaveAccessibleDescription(MESSAGES.PASSWORD_TOO_SHORT);
  });

  it('US2-5: confirmación distinta al salir del campo', async () => {
    const { user, fields } = setup();
    await user.type(fields.password, DATA.password);
    await user.type(fields.confirm, 'otra-clave-99');
    await user.click(fields.terms);
    expect(fields.confirm).toHaveAccessibleDescription(MESSAGES.PASSWORD_MISMATCH);
  });

  it('US2-6: la confirmación se revalida al cambiar la contraseña', async () => {
    const { user, fields } = setup();
    await user.type(fields.password, DATA.password);
    await user.type(fields.confirm, DATA.password);
    await user.click(fields.terms);
    expect(fields.confirm).not.toHaveAttribute('aria-invalid');
    await user.type(fields.password, 'x');
    expect(fields.confirm).toHaveAccessibleDescription(MESSAGES.PASSWORD_MISMATCH);
  });

  it('US2-7: el mensaje desaparece al corregir el valor', async () => {
    const { user, fields } = setup();
    await user.type(fields.email, 'usuario@');
    await user.tab();
    expect(fields.email).toHaveAttribute('aria-invalid', 'true');
    await user.type(fields.email, 'example.test');
    expect(fields.email).not.toHaveAttribute('aria-invalid');
  });

  it('US2-8: tras enviar con errores se conservan los valores', async () => {
    const { user, fields, submit } = setup();
    await user.type(fields.fullName, DATA.fullName);
    await user.type(fields.email, 'usuario@');
    await submit();
    expect(fields.fullName).toHaveValue(DATA.fullName);
    expect(fields.email).toHaveValue('usuario@');
  });

  it('caso borde: desmarcar los términos impide el registro', async () => {
    const { user, stub, fields, submit, fillValid } = setup();
    await fillValid();
    await user.click(fields.terms);
    expect(fields.terms).toHaveAccessibleDescription(MESSAGES.TERMS_REQUIRED);
    await submit();
    expect(stub.register).not.toHaveBeenCalled();
  });

  it('US2-9: errores visibles sin violaciones de accesibilidad', async () => {
    const { container, submit } = setup();
    await submit();
    await expectNoA11yViolations(container);
  });
});

describe('RegisterForm · US3, US4 y US5', () => {
  it('US3-1: "Inicia sesión" pide ir al login', async () => {
    const { user, onGoToLogin } = setup();
    expect(screen.getByText('¿Ya tienes cuenta?')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Inicia sesión' }));
    expect(onGoToLogin).toHaveBeenCalledOnce();
  });

  it.each(['Google', 'Apple'])(
    'US4-1: %s muestra "Próximamente" sin cambiar el formulario',
    async (provider) => {
      const { user, fields } = setup();
      await user.type(fields.fullName, DATA.fullName);
      await user.click(screen.getByRole('button', { name: provider }));
      expect(screen.getByRole('status')).toHaveTextContent(MESSAGES.COMING_SOON);
      expect(fields.fullName).toHaveValue(DATA.fullName);
    },
  );

  it('US5-3: el orden de foco con Tab sigue el orden visual', async () => {
    const { user, fields } = setup();
    const [togglePassword, toggleConfirm] = screen.getAllByRole('button', {
      name: 'Mostrar contraseña',
    });
    await user.tab();
    expect(fields.fullName).toHaveFocus();
    await user.tab();
    expect(fields.email).toHaveFocus();
    await user.tab();
    expect(fields.password).toHaveFocus();
    await user.tab();
    expect(togglePassword).toHaveFocus();
    await user.tab();
    expect(fields.confirm).toHaveFocus();
    await user.tab();
    expect(toggleConfirm).toHaveFocus();
    await user.tab();
    expect(fields.terms).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Crear cuenta' })).toHaveFocus();
  });

  it('vista inicial sin violaciones de accesibilidad', async () => {
    const { container } = setup();
    await expectNoA11yViolations(container);
  });
});
