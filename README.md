# KynWallet · Inicio de sesión y registro (demo)

Demostración funcional, solo del lado del cliente, de las pantallas de inicio de sesión y de
registro de la billetera virtual KynWallet. Reproduce el diseño de Figma
([01 · Login](https://www.figma.com/design/f7uDsv8sh6ZOtK2OitTqtg/Billetera-Virtual---Prototipos?node-id=2-2)),
valida los campos y simula la autenticación contra cuentas ficticias, sin backend ni base de datos.

Especificación, plan y tareas: [`specs/001-login-billetera/`](specs/001-login-billetera/) (login) y
[`specs/002-registro-usuarios/`](specs/002-registro-usuarios/) (registro, frame
[04 · Registro](https://www.figma.com/design/f7uDsv8sh6ZOtK2OitTqtg/Billetera-Virtual---Prototipos?node-id=31-2)).

## Rutas

| Ruta            | Pantalla                                                               |
| --------------- | ---------------------------------------------------------------------- |
| `/login`        | Inicio de sesión (también `/` y cualquier ruta desconocida)            |
| `/registro`     | Registro: nombre, correo, celular (+51), contraseña segura y términos  |
| `/verificacion` | Código de 6 dígitos "enviado por SMS" antes de crear la cuenta (CR-01) |

Flujo (CR-01): `/registro` → `/verificacion` → `/login` con aviso y el correo prellenado. El SMS es
**simulado**: el código válido es `123456`. "Reenviar código" se habilita a los 60 s y tras 3
códigos incorrectos se bloquea el ingreso durante 5 minutos. Sin registro en curso (o al recargar),
`/verificacion` vuelve a `/registro`.

Las cuentas se crean solo después de verificar el celular y se guardan en memoria, junto a las de
`VITE_DEMO_USERS`: sirven para iniciar sesión hasta que se recarga la página. Correo y celular no
se pueden repetir.

## Requisitos

- Node.js 20 LTS o superior y npm 10 o superior.

## Configuración

```bash
npm install
cp .env.example .env.local
```

Edita `.env.local` y define al menos una cuenta **ficticia** en `VITE_DEMO_USERS`:

```dotenv
VITE_DEMO_USERS=[{"email":"tu.correo@example.com","password":"minimo-8-caracteres","displayName":"Tu Nombre"}]
```

- `password`: de 8 a 128 caracteres. `displayName`: de 1 a 80 caracteres. Los correos no se pueden repetir.
- `phone` (opcional, CR-01): celular de 9 dígitos que empieza en 9, para probar "celular repetido".
- `.env.local` no se versiona: la Constitución del proyecto (regla 5.3) prohíbe credenciales en el
  código fuente o en archivos versionados.
- ⚠️ Al ser una aplicación solo-cliente, el valor de `VITE_DEMO_USERS` queda incluido en el bundle
  compilado. Usa únicamente cuentas ficticias.
- Si la variable falta o es inválida, la pantalla muestra "Servicio de acceso no disponible".

## Scripts

| Comando                           | Descripción                                                                                                                                           |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Servidor de desarrollo en <http://localhost:5173>                                                                                                     |
| `npm run build`                   | Typecheck y build de producción en `dist/`                                                                                                            |
| `npm run preview`                 | Sirve el build de producción                                                                                                                          |
| `npm test`                        | Ejecuta las pruebas una vez                                                                                                                           |
| `npm run test:watch`              | Pruebas en modo observación                                                                                                                           |
| `npm run test:coverage`           | Pruebas con cobertura (umbral: 80 %)                                                                                                                  |
| `npm run lint` / `npm run format` | ESLint / Prettier                                                                                                                                     |
| `npm run verify`                  | Todos los controles de cumplimiento: lint, formato, tipos, pruebas con cobertura, build, auditoría de dependencias y licencias, y escaneo de secretos |

## Arquitectura

Clean Architecture ligera. Las dependencias apuntan hacia el dominio y ESLint lo verifica:

```text
src/
├── domain/          # Tipos, reglas de validación (login y registro) y textos. Sin React.
├── application/     # Casos de uso `authenticate` y `register`, puertos `AuthGateway` y `RegistrationGateway`
├── infrastructure/  # Gateways en memoria (simulación, 1 s) y `loadDemoAccounts`
├── ui/
│   ├── styles/      # Tokens de Figma (`tokens.css`) y estilos globales
│   ├── components/  # Button, TextField, PasswordField, Checkbox, SocialButton, Divider, Alert
│   ├── layout/      # BrandPanel y AuthLayout (panel de marca + formulario)
│   ├── navigation/  # useRoute: /login ↔ /registro con la History API, sin dependencias
│   └── features/    # login/ (LoginForm, WelcomeView) y register/ (RegisterForm), con reducer y hook
├── App.tsx
└── main.tsx         # Raíz de composición (inyección de dependencias)
```

Las pruebas viven junto al código (`*.test.ts(x)`). Cada caso se nombra con el escenario o
requisito que verifica (por ejemplo, `US2-1`, `FR-012`) para mantener la trazabilidad.

## Notas de diseño

- **Contraste (pendiente de aprobación de diseño):** varios colores de Figma no alcanzan
  WCAG 2.1 AA (botón 2.83:1, enlaces 3.56:1, textos secundarios 3.28:1, bordes 1.40:1). Se
  usan variantes más oscuras del mismo tono (`--brand-700`, `--neutral-600`, `--neutral-border`
  en `src/ui/styles/tokens.css`). Detalle en `specs/001-login-billetera/research.md` (R3).
- Los iconos de Google, Apple y del control de visibilidad son los marcadores de posición del
  diseño de Figma.
- Fuera de alcance: recuperar contraseña, acceso o registro con Google/Apple, persistencia de
  "Recordarme", verificación de correo y bloqueo por intentos fallidos. Al activarlos se muestra
  un aviso.
