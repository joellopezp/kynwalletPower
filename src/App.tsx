import { useEffect, useState } from 'react';
import type { Authenticate } from '@/application/authenticate';
import type { ConfirmRegistration } from '@/application/confirmRegistration';
import type { ResendCode } from '@/application/resendCode';
import type { StartRegistration } from '@/application/startRegistration';
import { MESSAGES } from '@/domain/messages';
import { PHONE_PREFIX } from '@/domain/phone';
import type { NewAccount } from '@/domain/registration';
import { LoginForm } from '@/ui/features/login/LoginForm';
import { RegisterForm } from '@/ui/features/register/RegisterForm';
import type { RegisterDraft } from '@/ui/features/register/registerReducer';
import { VerificationForm } from '@/ui/features/verification/VerificationForm';
import { AuthLayout } from '@/ui/layout/AuthLayout/AuthLayout';
import { useRoute, type Path } from '@/ui/navigation/useRoute';

type AppProps = {
  authenticate: Authenticate;
  startRegistration: StartRegistration;
  confirmRegistration: ConfirmRegistration;
  resendCode: ResendCode;
};

const TITLES: Record<Path, string> = {
  '/login': 'Inicia sesión · KynWallet',
  '/registro': 'Crea tu cuenta · KynWallet',
  '/verificacion': 'Verifica tu celular · KynWallet',
};

/** Textos del panel de marca del frame 04 · Registro (Figma, nodo 31:2). */
const REGISTER_BRAND = {
  title: (
    <>
      Comienza tu
      <br />
      camino financiero.
    </>
  ),
  subtitle:
    'Crea tu cuenta en minutos y empieza a enviar, recibir y administrar tu dinero desde cualquier lugar.',
};

/** Borrador para "Cambiar celular": nombre, correo y celular sin prefijo (FR-032). */
function toDraft(pending: NewAccount): RegisterDraft {
  return {
    fullName: pending.displayName,
    email: pending.email,
    phone: pending.phone.slice(PHONE_PREFIX.length),
  };
}

export function App({
  authenticate,
  startRegistration,
  confirmRegistration,
  resendCode,
}: AppProps) {
  const { path, state, navigate, replace } = useRoute();
  // CR-01 (research.md R14): el registro pendiente vive solo en memoria, nunca en el navegador.
  const [pending, setPending] = useState<NewAccount | null>(null);
  const [draft, setDraft] = useState<RegisterDraft | undefined>(undefined);

  useEffect(() => {
    document.title = TITLES[path];
  }, [path]);

  // FR-031: sin registro pendiente (acceso directo o recarga), /verificacion vuelve a /registro.
  const orphanVerification = path === '/verificacion' && !pending;
  useEffect(() => {
    if (orphanVerification) replace('/registro');
  }, [orphanVerification, replace]);

  if (path === '/verificacion') {
    if (!pending) return null;
    return (
      <AuthLayout brand={REGISTER_BRAND}>
        <VerificationForm
          pending={pending}
          confirmRegistration={confirmRegistration}
          resendCode={resendCode}
          onVerified={(email) => {
            setPending(null);
            setDraft(undefined);
            navigate('/login', { registeredEmail: email });
          }}
          onChangePhone={() => {
            setDraft(toDraft(pending));
            setPending(null);
            navigate('/registro');
          }}
        />
      </AuthLayout>
    );
  }

  if (path === '/registro') {
    return (
      <AuthLayout brand={REGISTER_BRAND}>
        <RegisterForm
          key={draft ? 'draft' : 'empty'}
          startRegistration={startRegistration}
          draft={draft}
          onCodeSent={(account) => {
            setPending(account);
            navigate('/verificacion');
          }}
          onGoToLogin={() => {
            setDraft(undefined);
            navigate('/login');
          }}
        />
      </AuthLayout>
    );
  }

  const registeredEmail = state.registeredEmail;
  return (
    <AuthLayout>
      <LoginForm
        key={registeredEmail ?? 'login'}
        authenticate={authenticate}
        onGoToRegister={() => {
          setDraft(undefined);
          navigate('/registro');
        }}
        initialEmail={registeredEmail}
        successMessage={registeredEmail ? MESSAGES.REGISTER_SUCCESS : undefined}
      />
    </AuthLayout>
  );
}
