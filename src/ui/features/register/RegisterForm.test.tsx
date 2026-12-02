import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MESSAGES } from '@/domain/messages';
import type { StartRegistrationResult } from '@/domain/registration';
import { expectNoA11yViolations } from '@/test/a11y';
import { createStartRegistrationStub, toPending } from '@/test/registerStub';
import type { RegisterDraft } from './registerReducer';
import { RegisterForm } from './RegisterForm';

const DATA = {
  fullName: 'Ana Pérez',
  email: 'ana@example.test',
  phone: '912 345 678',
  password: 'Secreto#2026',
};

function setup(result?: StartRegistrationResult, draft?: RegisterDraft) {
  const user = userEvent.setup();
  const stub = createStartRegistrationStub(result);
  const onCodeSent = vi.fn();
  const onGoToLogin = vi.fn();
  const view = render(
    <RegisterForm
      startRegistration={stub.startRegistration}
      onCodeSent={onCodeSent}
      onGoToLogin={onGoToLogin}
      draft={draft}
    />,
  );
  const fields = {
    fullName: screen.getByLabelText('Nombre completo'),
    email: screen.getByLabelText('Correo electrónico'),
    phone: screen.getByLabelText('Celular'),
    password: screen.getByLabelText('Contraseña'),
    confirm: screen.getByLabelText('Confirmar contraseña'),
    terms: screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }),
  };
  const submit = () => user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
  const fillValid = async () => {
    await user.type(fields.fullName, DATA.fullName);
    await user.type(fields.email, DATA.email);
    await user.type(fields.phone, DATA.phone);
    await user.type(fields.password, DATA.password);
    await user.type(fields.confirm, DATA.password);
    await user.click(fields.terms);
  };
  return { user, stub, onCodeSent, onGoToLogin, fields, submit, fillValid, ...view };
}

describe('RegisterForm · estructura (FR-001, FR-002, FR-018)', () => {
  it('FR-001 [MODIFICA · CR-01]: muestra el título y los cinco campos con etiqueta', () => {
    const { fields } = setup();
    expect(screen.getByRole('heading', { level: 1, name: 'Crea tu cuenta' })).toBeVisible();
    expect(screen.getByText('Completa tus datos para comenzar')).toBeVisible();
    expect(fields.fullName).toHaveAttribute('autocomplete', 'name');
    expect(fields.email).toHaveAttribute('type', 'email');
    expect(fields.phone).toHaveAttribute('type', 'tel');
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

  it('US2-10 / FR-022 [AGREGA · CR-01]: el celular muestra el prefijo +51', () => {
    const { fields } = setup();
    expect(screen.getByText('+51')).toBeVisible();
    expect(fields.phone).toHaveAccessibleDescription('+51');
  });

  it('US4-1 / FR-015 [ELIMINA · CR-01]: sin botones de Google ni Apple ni separador', () => {
    setup();
    expect(screen.queryByRole('button', { name: 'Google' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Apple' })).not.toBeInTheDocument();
    expect(screen.queryByText('o regístrate con')).not.toBeInTheDocument();
  });

  it('FR-032 [AGREGA · CR-01]: el borrador precarga nombre, correo y celular', () => {
    const { fields } = setup(undefined, {
      fullName: DATA.fullName,
      email: DATA.email,
      phone: DATA.phone,
    });
    expect(fields.fullName).toHaveValue(DATA.fullName);
    expect(fields.email).toHaveValue(DATA.email);
    expect(fields.phone).toHaveValue(DATA.phone);
    expect(fields.password).toHaveValue('');
  });
});

describe('RegisterForm · US1 Crear una cuenta con datos válidos', () => {
  it('US1-1 [MODIFICA · CR-01]: envía la solicitud y entrega la cuenta pendiente', async () => {
    const { stub, onCodeSent, submit, fillValid } = setup();
    await fillValid();
    await submit();
    const request = {
      fullName: DATA.fullName,
      email: DATA.email,
      phone: DATA.phone,
      password: DATA.password,
      confirmPassword: DATA.password,
      acceptedTerms: true,
    };
    expect(stub.startRegistration).toHaveBeenCalledWith(request);
    expect(onCodeSent).toHaveBeenCalledWith(toPending(request));
  });

  it('US1-2: durante el envío el botón está ocupado y no admite reenvíos', async () => {
    const { user, stub, onCodeSent, submit, fillValid } = setup();
    stub.defer();
    await fillValid();
    await submit();
    const busy = screen.getByRole('button', { name: 'Creando cuenta…' });
    expect(busy).toBeDisabled();
    expect(busy).toHaveAttribute('aria-busy', 'true');
    await user.click(busy);
    await user.keyboard('{Enter}');
    expect(stub.startRegistration).toHaveBeenCalledOnce();
    await act(async () => stub.release());
    expect(onCodeSent).toHaveBeenCalledOnce();
  });

  it('US1-5: Enter en un campo envía el formulario', async () => {
    const { user, stub, fields, fillValid } = setup();
    await fillValid();
    await user.click(fields.fullName);
    await user.keyboard('{Enter}');
    expect(stub.startRegistration).toHaveBeenCalledOnce();
  });

  it('FR-012: correo existente → error en el campo correo y datos conservados', async () => {
    const { onCodeSent, fields, submit, fillValid } = setup({ kind: 'email-taken' });
    await fillValid();
    await submit();
    expect(fields.email).toHaveAccessibleDescription(MESSAGES.EMAIL_TAKEN);
    expect(fields.fullName).toHaveValue(DATA.fullName);
    expect(onCodeSent).not.toHaveBeenCalled();
  });

  it('US2-12 / FR-024 [AGREGA · CR-01]: celular existente → error en el celular', async () => {
    const { onCodeSent, fields, submit, fillValid } = setup({ kind: 'phone-taken' });
    await fillValid();
    await submit();
    expect(fields.phone).toHaveAccessibleDescription(`+51 ${MESSAGES.PHONE_TAKEN}`);
    expect(onCodeSent).not.toHaveBeenCalled();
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
  it('US2-1 [MODIFICA · CR-01]: todo vacío → seis mensajes, sin envío y foco en el nombre', async () => {
    const { stub, fields, submit } = setup();
    await submit();
    expect(fields.fullName).toHaveAccessibleDescription(MESSAGES.NAME_REQUIRED);
    expect(fields.email).toHaveAccessibleDescription(MESSAGES.EMAIL_REQUIRED);
    expect(fields.phone).toHaveAccessibleDescription(`+51 ${MESSAGES.PHONE_REQUIRED}`);
    expect(fields.password).toHaveAccessibleDescription(MESSAGES.PASSWORD_REQUIRED);
    expect(fields.confirm).toHaveAccessibleDescription(MESSAGES.CONFIRM_REQUIRED);
    expect(fields.terms).toHaveAccessibleDescription(MESSAGES.TERMS_REQUIRED);
    expect(stub.startRegistration).not.toHaveBeenCalled();
    expect(fields.fullName).toHaveFocus();
  });

  it('US2-1: el foco va al primer campo con error en orden visual', async () => {
    const { user, fields, submit } = setup();
    await user.type(fields.fullName, DATA.fullName);
    await user.type(fields.email, DATA.email);
    await submit();
    expect(fields.phone).toHaveFocus();
  });

  it('US2-1: si solo faltan los términos, el foco va a la casilla', async () => {
    const { user, fields, submit } = setup();
    await user.type(fields.fullName, DATA.fullName);
    await user.type(fields.email, DATA.email);
    await user.type(fields.phone, DATA.phone);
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

  it('US2-4 [MODIFICA · CR-01]: indica la regla de contraseña que falta', async () => {
    const { user, fields } = setup();
    await user.type(fields.password, 'Clave123456');
    await user.click(fields.confirm);
    expect(fields.password).toHaveAccessibleDescription(MESSAGES.PASSWORD_NEEDS_SYMBOL);
    await user.clear(fields.password);
    await user.type(fields.password, 'Ab1#');
    expect(fields.password).toHaveAccessibleDescription(MESSAGES.PASSWORD_MIN_10);
  });

  it('US2-11 [AGREGA · CR-01]: celular inválido al salir del campo', async () => {
    const { user, fields } = setup();
    await user.type(fields.phone, '812345678');
    await user.tab();
    expect(fields.phone).toHaveAccessibleDescription(`+51 ${MESSAGES.PHONE_INVALID}`);
  });

  it('US2-13 / FR-025 [AGREGA · CR-01]: el indicador cambia mientras se escribe', async () => {
    const { user, fields } = setup();
    expect(screen.queryByText(/Seguridad de la contraseña/)).not.toBeInTheDocument();
    await user.type(fields.password, 'abc');
    expect(screen.getByText('Seguridad de la contraseña: Débil')).toBeVisible();
    await user.type(fields.password, 'defgh1#');
    expect(screen.getByText('Seguridad de la contraseña: Media')).toBeVisible();
    await user.type(fields.password, 'X');
    expect(screen.getByText('Seguridad de la contraseña: Fuerte')).toBeVisible();
  });

  it('US2-5: confirmación distinta al salir del campo', async () => {
    const { user, fields } = setup();
    await user.type(fields.password, DATA.password);
    await user.type(fields.confirm, 'Otra#clave99');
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

  it('caso borde: desmarcar los términos impide el envío', async () => {
    const { user, stub, fields, submit, fillValid } = setup();
    await fillValid();
    await user.click(fields.terms);
    expect(fields.terms).toHaveAccessibleDescription(MESSAGES.TERMS_REQUIRED);
    await submit();
    expect(stub.startRegistration).not.toHaveBeenCalled();
  });

  it('US2-9: errores visibles sin violaciones de accesibilidad', async () => {
    const { container, submit } = setup();
    await submit();
    await expectNoA11yViolations(container);
  });
});

describe('RegisterForm · US3 y US5', () => {
  it('US3-1: "Inicia sesión" pide ir al login', async () => {
    const { user, onGoToLogin } = setup();
    expect(screen.getByText('¿Ya tienes cuenta?')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Inicia sesión' }));
    expect(onGoToLogin).toHaveBeenCalledOnce();
  });

  it('US5-3: el orden de foco con Tab sigue el orden visual', async () => {
    const { user, fields } = setup();
    const [togglePassword, toggleConfirm] = screen.getAllByRole('button', {
      name: 'Mostrar contraseña',
    });
    const expected = [
      fields.fullName,
      fields.email,
      fields.phone,
      fields.password,
      togglePassword,
      fields.confirm,
      toggleConfirm,
      fields.terms,
      screen.getByRole('button', { name: 'Crear cuenta' }),
    ];
    for (const element of expected) {
      await user.tab();
      expect(element).toHaveFocus();
    }
  });

  it('vista inicial sin violaciones de accesibilidad', async () => {
    const { container } = setup();
    await expectNoA11yViolations(container);
  });
});
