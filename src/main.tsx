import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createAuthenticate } from '@/application/authenticate';
import { createConfirmRegistration } from '@/application/confirmRegistration';
import { createResendCode } from '@/application/resendCode';
import { createStartRegistration } from '@/application/startRegistration';
import { InMemoryAuthGateway } from '@/infrastructure/InMemoryAuthGateway';
import { InMemoryRegistrationGateway } from '@/infrastructure/InMemoryRegistrationGateway';
import { loadDemoAccounts } from '@/infrastructure/loadDemoAccounts';
import { SimulatedSmsGateway } from '@/infrastructure/SimulatedSmsGateway';
import '@/ui/styles/tokens.css';
import '@/ui/styles/global.css';
import { App } from './App';

// Raíz de composición: único lugar que conoce las implementaciones concretas (Constitución 2.5).
// Login y registro comparten la misma lista en memoria: la cuenta creada sirve para iniciar
// sesión mientras la página siga abierta (002, FR-021, research.md R4).
const accounts = loadDemoAccounts(import.meta.env.VITE_DEMO_USERS);
const registration = new InMemoryRegistrationGateway(accounts);
// CR-01: SMS simulado (código 123456). En producción: adaptador hacia un backend (research R10).
const sms = new SimulatedSmsGateway();

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App
        authenticate={createAuthenticate(new InMemoryAuthGateway(accounts))}
        startRegistration={createStartRegistration(registration, sms)}
        confirmRegistration={createConfirmRegistration(registration, sms)}
        resendCode={createResendCode(sms)}
      />
    </StrictMode>,
  );
}
