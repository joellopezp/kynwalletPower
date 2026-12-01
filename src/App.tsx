import { useEffect } from 'react';
import type { Authenticate } from '@/application/authenticate';
import type { Register } from '@/application/register';
import { MESSAGES } from '@/domain/messages';
import { LoginForm } from '@/ui/features/login/LoginForm';
import { RegisterForm } from '@/ui/features/register/RegisterForm';
import { AuthLayout } from '@/ui/layout/AuthLayout/AuthLayout';
import { useRoute, type Path } from '@/ui/navigation/useRoute';

type AppProps = {
  authenticate: Authenticate;
  register: Register;
};

const TITLES: Record<Path, string> = {
  '/login': 'Inicia sesión · KynWallet',
  '/registro': 'Crea tu cuenta · KynWallet',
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

export function App({ authenticate, register }: AppProps) {
  const { path, state, navigate } = useRoute();

  useEffect(() => {
    document.title = TITLES[path];
  }, [path]);

  if (path === '/registro') {
    return (
      <AuthLayout brand={REGISTER_BRAND}>
        <RegisterForm
          register={register}
          onRegistered={(email) => navigate('/login', { registeredEmail: email })}
          onGoToLogin={() => navigate('/login')}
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
        onGoToRegister={() => navigate('/registro')}
        initialEmail={registeredEmail}
        successMessage={registeredEmail ? MESSAGES.REGISTER_SUCCESS : undefined}
      />
    </AuthLayout>
  );
}
