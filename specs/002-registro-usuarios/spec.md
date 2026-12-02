# Feature Specification: Pantalla de Registro de Usuarios de KynWallet

**Feature Branch**: `feature/registro-joel-lopez`

**Created**: 2026-12-01

**Status**: Draft · en cambio por CR-01 (2026-12-01)

**Input**: User description: "Quiero una pantalla de registro para que un nuevo cliente de
KynWallet cree su cuenta. El usuario debe poder ingresar su nombre completo, correo electrónico,
contraseña y confirmación de contraseña, y aceptar los términos y condiciones. La cuenta se crea
solo si todos los campos están completos, el correo tiene formato válido, la contraseña tiene al
menos 8 caracteres, ambas contraseñas coinciden y aceptó los términos. Si algo falla, el usuario
ve un mensaje junto al campo con error, sin perder lo que escribió. Al registrarse con éxito
vuelve al inicio de sesión con un mensaje de éxito. Los botones de Google y Apple muestran
'Próximamente', y el enlace '¿Ya tienes cuenta? Inicia sesión' lleva al inicio de sesión. En
escritorio se ve en dos paneles (marca + formulario) y en móvil solo el formulario. Considera
casos borde: espacios al inicio o final, nombre compuesto solo por espacios, correo en
mayúsculas y que la confirmación deje de coincidir si se cambia la contraseña. Al enviar con
errores, el foco va al primer campo con error, y mientras se procesa el registro no se permiten
envíos duplicados. Queda fuera de alcance: verificación de correo, registro real con
Google/Apple, guardar cuentas en un servidor y recuperar contraseña."

**Diseño de referencia**: Figma, frame `04 · Registro` (nodo `31:2`). Compuesto por un panel de
marca (logo KynWallet, titular "Comienza tu camino financiero.", texto de apoyo y tarjeta
ilustrativa) y un panel de formulario ("Crea tu cuenta", "Completa tus datos para comenzar",
campos Nombre completo, Correo electrónico, Contraseña y Confirmar contraseña con control de
visibilidad, casilla "Acepto los términos y condiciones", botón "Crear cuenta", separador
"o regístrate con", botones Google y Apple, y enlace "¿Ya tienes cuenta? Inicia sesión").
**[CR-01]** El separador y los botones de Google y Apple del diseño ya no se implementan
(FR-015 [ELIMINA]); se agrega el campo Celular. `/verificacion` no tiene frame en Figma y
reutiliza el estilo del registro (FR-030).

**Relación con otras features**: complementa `001-login-billetera`. Ambas pantallas comparten la
identidad visual, las reglas de formato de correo y de longitud de contraseña, y el estilo de los
mensajes al usuario.

## Change Request CR-01: Verificación del celular (2026-12-01)

**Origen**: Área de Negocio · KynWallet, tras revisión con Riesgos y Seguridad: "antes de salir
necesitamos validar la identidad del usuario. Queremos que el cliente verifique su celular con un
código antes de crear la cuenta. También nos pidieron endurecer la contraseña y, por ahora, quitar
Google y Apple: no vamos a tener esa integración en esta versión. Ah, y el celular tiene que ser
único."

**Regla de este cambio**: el cambio entra primero por esta spec; plan, tasks y código se ajustan
después. Cada requisito afectado lleva una etiqueta:

| Etiqueta | Requisitos | Resumen |
|---|---|---|
| **MODIFICA** | FR-001, FR-005, FR-013, FR-021; US1-1, US2-1, US2-4 | Nuevo campo celular, contraseña más segura, el éxito llega tras verificar, la cuenta se crea al verificar |
| **AGREGA** | FR-022 a FR-032; US2-10 a US2-13; US6 | Celular con prefijo y validación, celular único, indicador de fortaleza, pantalla `/verificacion` |
| **ELIMINA** | FR-015; US4 | Botones de registro con Google y Apple |
| **AMBIGUO → clarify** | FR-024, FR-025, FR-029, FR-031 | Resuelto en Clarifications · CR-01 |

## Clarifications

### Session 2026-12-01

- Q: ¿La cuenta recién creada sirve para iniciar sesión después? → A: Sí, mientras la página siga
  abierta: se guarda junto a las cuentas de demostración y no sobrevive a una recarga.
- Q: ¿Cuándo se muestran los errores de validación? → A: Al salir del campo o al enviar; si un
  campo ya muestra un error, se actualiza mientras el usuario escribe.
- Q: ¿Cómo se muestra el mensaje de éxito en el inicio de sesión? → A: Un aviso de éxito encima
  del formulario de inicio de sesión, que desaparece cuando el usuario empieza a escribir.
- Q: ¿Al llegar al inicio de sesión, el correo registrado viene escrito? → A: Sí, el correo viene
  prellenado y el foco queda en el campo de contraseña.

### Session 2026-12-01 · CR-01

- Q: "El celular tiene que ser único": ¿cómo se valida sin backend, cuándo y con qué mensaje?
  → A: Contra las cuentas existentes en memoria (las de demostración y las creadas en la sesión),
  al presionar "Crear cuenta", antes de pasar a la verificación. Mensaje junto al campo: "Ya
  existe una cuenta con este celular". Se compara el número normalizado (+51 y 9 dígitos).
- Q: ¿Qué define cada nivel del indicador de fortaleza? → A: Se cuentan las 4 reglas de FR-005
  (10 o más caracteres, mayúscula, número, símbolo). Débil: cumple 0 a 2; Media: cumple 3;
  Fuerte: cumple las 4. "Fuerte" equivale a "contraseña aceptada". Con el campo vacío no se
  muestra nivel.
- Q: ¿Cuánto dura el bloqueo tras 3 códigos incorrectos y qué lo levanta? → A: 5 minutos, con
  cuenta regresiva visible. Al terminar se habilitan 3 intentos nuevos. Reenviar el código no
  levanta el bloqueo.
- Q: ¿Qué pasa al abrir `/verificacion` sin registro pendiente o al recargar? → A: Se redirige a
  `/registro`. Los datos pendientes viven solo en memoria y no se guardan en el navegador
  (Constitución 5.3/5.4).
- Q: ¿Cómo vuelve el usuario a corregir el celular? → A: Enlace "Cambiar celular" en
  `/verificacion` que vuelve a `/registro` con los datos ya escritos (salvo las contraseñas, que
  se vuelven a escribir); al reenviar el registro, los intentos empiezan de cero.
- Decisión adicional (desarrollador): el envío del SMS queda detrás de un puerto propio para poder
  reemplazar la simulación por un proveedor real en un backend sin cambiar la pantalla.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Crear una cuenta con datos válidos (Priority: P1)

Como nuevo cliente de KynWallet, quiero registrar mi nombre, correo y contraseña y aceptar los
términos, para tener una cuenta con la que pueda iniciar sesión.

**Why this priority**: es el objetivo de la campaña de captación; sin este flujo la pantalla no
entrega valor.

**Independent Test**: se completan los cuatro campos con datos válidos, se marca la casilla de
términos, se presiona "Crear cuenta" y se verifica que el usuario llega al inicio de sesión con
un mensaje de éxito.

**Acceptance Scenarios**:

1. **[MODIFICA · CR-01]** **Given** la pantalla de registro cargada, **When** el usuario completa
   nombre, correo, celular, contraseña y confirmación válidos, acepta los términos y presiona
   "Crear cuenta", **Then** el sistema lo lleva a la pantalla de verificación (`/verificacion`)
   sin crear todavía la cuenta (ver US6). *Antes: lo llevaba directo a `/login`.*
2. **Given** el usuario envió el formulario con datos válidos, **When** el registro está en
   curso, **Then** el botón "Crear cuenta" muestra un estado de carga, queda deshabilitado y no
   admite envíos adicionales.
3. **Given** el usuario escribe el correo con mayúsculas o con espacios al inicio o al final,
   **When** envía el formulario con el resto de datos válidos, **Then** el registro se completa y
   el correo se guarda sin espacios periféricos y en minúsculas.
4. **Given** el usuario escribe el nombre con espacios al inicio o al final, **When** se registra,
   **Then** el nombre se guarda sin esos espacios.
5. **Given** el usuario está en cualquier campo del formulario, **When** presiona la tecla Enter,
   **Then** el formulario se envía igual que al presionar "Crear cuenta".
6. **Given** la pantalla de inicio de sesión muestra el mensaje de éxito del registro, **When**
   el usuario empieza a escribir en el formulario de inicio de sesión, **Then** el mensaje de
   éxito deja de mostrarse.
7. **Given** el usuario acaba de registrarse, **When** llega a la pantalla de inicio de sesión,
   **Then** el correo registrado aparece prellenado y el foco está en el campo de contraseña.
8. **Given** el usuario se registró y la página sigue abierta, **When** inicia sesión con el
   correo y la contraseña registrados, **Then** accede igual que con una cuenta de
   demostración.

---

### User Story 2 - Corregir los datos antes de enviar (Priority: P1)

Como nuevo cliente, quiero que el formulario me diga qué dato falta o es incorrecto, junto al
campo correspondiente, para corregirlo sin perder lo que ya escribí.

**Why this priority**: las validaciones son un requisito explícito del negocio y evitan crear
cuentas con datos inválidos; sin ellas el flujo P1 no es seguro.

**Independent Test**: se envía el formulario vacío y luego con cada tipo de dato inválido, y se
verifica el mensaje junto a cada campo y que la cuenta no se crea.

**Acceptance Scenarios**:

1. **[MODIFICA · CR-01]** **Given** todos los campos vacíos y la casilla sin marcar, **When** el
   usuario presiona "Crear cuenta", **Then** se muestran los mensajes "Ingresa tu nombre
   completo", "Ingresa tu correo electrónico", "Ingresa tu celular", "Ingresa tu contraseña",
   "Confirma tu contraseña" y "Debes aceptar los términos y condiciones" junto a cada elemento, la
   cuenta no se crea y el foco se mueve al primer campo con error.
2. **Given** un nombre compuesto solo por espacios, **When** el usuario envía el formulario,
   **Then** se muestra "Ingresa tu nombre completo".
3. **Given** un correo sin formato válido (por ejemplo, "usuario@" o "usuario.com"), **When** el
   usuario sale del campo o envía el formulario, **Then** se muestra "Ingresa un correo
   electrónico válido".
4. **[MODIFICA · CR-01]** **Given** una contraseña que no cumple la política (menos de 10
   caracteres, o sin mayúscula, número o símbolo), **When** el usuario sale del campo o envía el
   formulario, **Then** se muestra un mensaje que indica qué regla falta, por ejemplo "La
   contraseña debe tener al menos 10 caracteres" o "Incluye al menos un símbolo". *Antes: mínimo
   8 caracteres sin reglas de complejidad.*
5. **Given** una confirmación distinta de la contraseña, **When** el usuario sale del campo de
   confirmación o envía el formulario, **Then** se muestra "Las contraseñas no coinciden".
6. **Given** contraseña y confirmación iguales, **When** el usuario modifica después la
   contraseña, **Then** el campo de confirmación muestra "Las contraseñas no coinciden" (si ya
   tenía valor).
7. **Given** un campo con mensaje de validación, **When** el usuario corrige el valor, **Then**
   el mensaje de ese campo desaparece.
8. **Given** el formulario se envió con errores, **When** se muestran los mensajes, **Then** todos
   los valores escritos por el usuario se conservan.
9. **Given** un campo con error, **When** un lector de pantalla lee el campo, **Then** se anuncia
   el mensaje de error asociado.
10. **[AGREGA · CR-01]** **Given** el campo celular, **When** se carga el formulario, **Then** el
    prefijo de país muestra "+51" por defecto.
11. **[AGREGA · CR-01]** **Given** un celular que no tiene 9 dígitos o no empieza en 9 (por
    ejemplo "812345678" o "91234"), **When** el usuario sale del campo o envía el formulario,
    **Then** se muestra "Ingresa un celular válido de 9 dígitos que empiece en 9".
12. **[AGREGA · CR-01]** **Given** un celular que ya pertenece a otra cuenta, **When** el usuario
    envía el formulario, **Then** el registro no pasa a la verificación y se muestra "Ya existe
    una cuenta con este celular" junto al campo celular.
13. **[AGREGA · CR-01]** **Given** el usuario escribe en el campo contraseña, **When** cambia su
    contenido, **Then** un indicador muestra la fortaleza "Débil" (0 a 2 reglas), "Media" (3
    reglas) o "Fuerte" (las 4 reglas de FR-005) y se actualiza en cada tecla.

---

### User Story 3 - Ir al inicio de sesión si ya tengo cuenta (Priority: P2)

Como cliente que ya tiene cuenta, quiero un enlace visible para ir al inicio de sesión, para no
registrarme dos veces.

**Why this priority**: evita cuentas duplicadas y conecta ambas pantallas, pero el registro (P1)
es demostrable sin él.

**Independent Test**: desde la pantalla de registro se presiona "Inicia sesión" y se verifica que
se muestra la pantalla de inicio de sesión.

**Acceptance Scenarios**:

1. **Given** la pantalla de registro, **When** el usuario activa el enlace "¿Ya tienes cuenta?
   Inicia sesión", **Then** se muestra la pantalla de inicio de sesión en la dirección `/login`,
   sin mensaje de éxito.
2. **Given** la pantalla de inicio de sesión, **When** el usuario activa el enlace "Regístrate",
   **Then** se muestra la pantalla de registro con el formulario vacío.
3. **Given** el usuario navegó entre registro e inicio de sesión, **When** usa el botón "Atrás"
   del navegador, **Then** vuelve a la pantalla anterior.

---

### User Story 4 - Registro con Google o Apple **[ELIMINA · CR-01]**

Negocio retira la integración con Google y Apple de esta versión. *Antes: los botones mostraban
"Próximamente".*

**Acceptance Scenarios**:

1. **[AGREGA · CR-01]** **Given** la pantalla de registro, **When** se carga, **Then** no se
   muestran los botones "Google" ni "Apple" ni el separador "o regístrate con".

---

### User Story 5 - Registrarme desde cualquier dispositivo (Priority: P2)

Como nuevo cliente, quiero registrarme cómodamente tanto desde el computador como desde el
celular.

**Why this priority**: la campaña de captación llega por distintos canales y dispositivos.

**Independent Test**: se abre la pantalla en un ancho de escritorio y en uno de móvil y se
verifica la distribución.

**Acceptance Scenarios**:

1. **Given** una pantalla de escritorio, **When** se carga el registro, **Then** se ven dos
   paneles: el panel de marca a la izquierda y el formulario a la derecha.
2. **Given** una pantalla de móvil, **When** se carga el registro, **Then** solo se ve el
   formulario, sin desplazamiento horizontal y con todos sus elementos operables.
3. **Given** cualquier tamaño de pantalla, **When** el usuario navega solo con el teclado,
   **Then** puede completar y enviar el formulario siguiendo un orden de foco lógico.

---

### User Story 6 - Verificar mi celular antes de crear la cuenta (Priority: P1) **[AGREGA · CR-01]**

Como nuevo cliente, quiero confirmar mi celular con un código enviado por SMS, para que KynWallet
valide mi identidad antes de crear mi cuenta.

**Why this priority**: es la condición de Riesgos y Seguridad para salir a producción; sin
verificación no se crea ninguna cuenta.

**Independent Test**: se completa el registro, se llega a `/verificacion`, se ingresa el código
simulado `123456` y se verifica que el usuario llega a `/login` con el aviso de éxito.

**Acceptance Scenarios**:

1. **Given** el usuario envió un registro válido, **When** llega a `/verificacion`, **Then** ve
   el título "Verifica tu celular", el número al que se "envió" el código (parcialmente oculto),
   un campo para un código de 6 dígitos y el botón "Verificar".
2. **Given** la pantalla de verificación, **When** el usuario ingresa `123456` y presiona
   "Verificar", **Then** la cuenta se crea y el usuario va a `/login` con el aviso "Tu cuenta se
   creó con éxito. Inicia sesión para continuar.", el correo prellenado y el foco en la
   contraseña.
3. **Given** la pantalla de verificación, **When** el usuario ingresa un código que no tiene 6
   dígitos, **Then** se muestra "Ingresa el código de 6 dígitos" y no cuenta como intento.
4. **Given** la pantalla de verificación, **When** el usuario ingresa un código de 6 dígitos
   incorrecto, **Then** se muestra "Código incorrecto. Te quedan N intentos." y la cuenta no se
   crea.
5. **Given** el usuario ingresó 3 códigos incorrectos, **When** se muestra el resultado del
   tercero, **Then** el campo y el botón "Verificar" quedan bloqueados y aparece "Intenta
   nuevamente en unos minutos" con una cuenta regresiva de 5 minutos; al terminar, se
   habilitan 3 intentos nuevos. Reenviar el código no levanta el bloqueo.
6. **Given** la pantalla de verificación recién abierta, **When** no han pasado 60 segundos,
   **Then** "Reenviar código" está deshabilitado y un contador visible indica los segundos
   restantes ("Reenviar código en 59 s").
7. **Given** pasaron 60 segundos, **When** el usuario presiona "Reenviar código", **Then** se
   simula un nuevo envío, se anuncia "Te enviamos un nuevo código" y el contador vuelve a 60.
8. **Given** el usuario abre `/verificacion` sin haber enviado un registro (o recargó la página),
   **When** carga la ruta, **Then** el sistema lo redirige a `/registro`.
9. **Given** la pantalla de verificación, **When** el usuario activa "Cambiar celular", **Then**
   vuelve a `/registro` con nombre, correo y celular ya escritos (las contraseñas se vuelven a
   escribir) y, al enviar de nuevo, los intentos empiezan de cero.
10. **Given** un registro válido con un celular que ya existe, **When** el usuario presiona
    "Crear cuenta", **Then** no se pasa a `/verificacion` (ver US2-12).

---

### Edge Cases

- Campos con espacios al inicio o al final: nombre y correo se recortan antes de validar y
  guardar; la contraseña y su confirmación se toman tal cual, sin recortar.
- Nombre compuesto solo por espacios: se trata como vacío.
- Correo en mayúsculas: se acepta y se guarda en minúsculas.
- Correo que ya pertenece a una cuenta existente: el registro no se completa y se muestra
  "Ya existe una cuenta con este correo" junto al campo de correo.
- Contraseña cambiada después de confirmarla: la confirmación vuelve a validarse.
- Contraseña de más de 128 caracteres: se muestra "La contraseña no puede superar 128
  caracteres".
- Nombre de más de 80 caracteres: se muestra "El nombre no puede superar 80 caracteres".
- Correo de más de 254 caracteres: se considera inválido, con el mismo criterio y mensaje que el
  inicio de sesión.
- Varios clics seguidos en "Crear cuenta": solo se procesa un registro.
- El servicio de registro no está disponible: se muestra un mensaje general "No pudimos crear tu
  cuenta. Intenta más tarde." sin revelar detalles internos y conservando los datos.
- Casilla de términos desmarcada después de haberla marcado: el registro no procede y se muestra
  su mensaje.
- **[AGREGA · CR-01]** Celular con espacios o guiones ("912 345 678"): se ignoran los separadores
  y se validan solo los dígitos.
- **[AGREGA · CR-01]** Contraseña de 10 o más caracteres sin símbolo: se rechaza con el mensaje de
  la regla que falta.
- **[AGREGA · CR-01]** Código con letras o espacios: solo se aceptan dígitos.
- **[AGREGA · CR-01]** Varios clics en "Verificar": solo se procesa un intento a la vez.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** **[MODIFICA · CR-01]**: El sistema DEBE presentar un formulario con los campos
  Nombre completo, Correo electrónico, Celular, Contraseña y Confirmar contraseña, cada uno con su
  etiqueta visible. *Antes: sin Celular.*
- **FR-002**: El sistema DEBE presentar una casilla "Acepto los términos y condiciones",
  desmarcada por defecto.
- **FR-003**: El sistema DEBE exigir todos los campos y la aceptación de términos; un campo que
  solo contiene espacios se considera vacío.
- **FR-004**: El sistema DEBE validar el correo con el mismo criterio de formato que usa el inicio
  de sesión, sin distinguir mayúsculas y sin espacios periféricos, con un máximo de 254
  caracteres.
- **FR-005** **[MODIFICA · CR-01]**: El sistema DEBE exigir en el registro una contraseña de 10 a
  128 caracteres con al menos una mayúscula, un número y un símbolo, sin recortar espacios, e
  indicar la regla que falta. *Antes: 8 a 128 caracteres, mismo criterio que el inicio de
  sesión.* El inicio de sesión no cambia.
- **FR-006**: El sistema DEBE exigir que la confirmación sea idéntica a la contraseña y volver a
  comprobarlo cuando cambie cualquiera de los dos campos.
- **FR-007**: El sistema DEBE limitar el nombre completo a 80 caracteres después de recortar
  espacios.
- **FR-008**: El sistema DEBE mostrar cada error de validación junto al campo afectado, al salir
  del campo o al enviar; si el campo ya muestra un error, DEBE actualizarlo mientras el usuario
  escribe y retirarlo cuando el valor se corrija.
- **FR-009**: Al enviar con errores, el sistema NO DEBE crear la cuenta, DEBE conservar los
  valores ingresados y DEBE mover el foco al primer campo con error.
- **FR-010**: El sistema DEBE validar todos los campos antes de intentar crear la cuenta.
- **FR-011**: Mientras el registro está en curso, el sistema DEBE indicar el estado de carga e
  impedir envíos adicionales.
- **FR-012**: El sistema NO DEBE crear una cuenta con un correo ya registrado y DEBE informarlo
  junto al campo de correo.
- **FR-013** **[MODIFICA · CR-01]**: Tras verificar el celular con el código correcto, el sistema
  DEBE llevar al usuario a la pantalla de inicio de sesión (`/login`) y mostrar encima del formulario un aviso de éxito que desaparece cuando el
  usuario empieza a escribir; el correo registrado DEBE aparecer prellenado y el foco en el campo
  de contraseña.
- **FR-021** **[MODIFICA · CR-01]**: La cuenta DEBE crearse solo después de verificar el celular.
  Mientras la página siga abierta, DEBE permitir iniciar sesión con su correo y contraseña; no
  DEBE conservarse tras recargar la página. *Antes: se creaba al presionar "Crear cuenta".*
- **FR-014**: El enlace "¿Ya tienes cuenta? Inicia sesión" DEBE llevar a la pantalla de inicio de
  sesión (`/login`).
- ~~**FR-015**: Los botones "Google" y "Apple" DEBEN mostrar un aviso "Próximamente" sin
  modificar el formulario.~~ **[ELIMINA · CR-01]**: la pantalla NO DEBE mostrar botones de
  registro con Google o Apple ni su separador.
- **FR-016**: En escritorio, la pantalla DEBE mostrar el panel de marca y el formulario lado a
  lado; en móvil, solo el formulario.
- **FR-017**: La pantalla DEBE ser operable con teclado y lectores de pantalla y cumplir WCAG 2.1
  nivel AA: errores anunciados y asociados a su campo, foco visible y contraste suficiente.
- **FR-018**: Los campos de contraseña DEBEN ofrecer un control para mostrar u ocultar su
  contenido.
- **FR-019**: Los mensajes de error al usuario NO DEBEN revelar detalles internos del sistema, y
  la contraseña NO DEBE aparecer en mensajes, direcciones ni registros.
- **FR-020**: Si el servicio de registro falla, el sistema DEBE mostrar un mensaje general de
  error y conservar los datos ingresados.
- **FR-022** **[AGREGA · CR-01]**: El campo Celular DEBE mostrar un prefijo de país con "+51" por
  defecto.
- **FR-023** **[AGREGA · CR-01]**: El celular DEBE tener exactamente 9 dígitos y empezar en 9;
  espacios y guiones se ignoran.
- **FR-024** **[AGREGA · CR-01]**: El sistema NO DEBE permitir registrar un celular que ya
  pertenece a otra cuenta. Se valida contra las cuentas en memoria al presionar "Crear cuenta",
  antes de la verificación, con el mensaje "Ya existe una cuenta con este celular" junto al campo.
- **FR-025** **[AGREGA · CR-01]**: El campo Contraseña DEBE mostrar un indicador de fortaleza
  (Débil / Media / Fuerte) que se actualiza mientras se escribe y que se anuncia a tecnologías de
  asistencia: Débil (0 a 2 reglas de FR-005), Media (3) y Fuerte (4); sin nivel si está vacío.
- **FR-026** **[AGREGA · CR-01]**: Tras un registro válido, el sistema DEBE llevar al usuario a
  `/verificacion`, donde ingresa un código de 6 dígitos "enviado por SMS" al celular registrado.
- **FR-027** **[AGREGA · CR-01]**: El envío del SMS es simulado; el único código válido es
  `123456`. El código NO DEBE mostrarse en la pantalla, la URL ni los registros.
- **FR-028** **[AGREGA · CR-01]**: "Reenviar código" DEBE estar deshabilitado durante 60 segundos
  desde el último envío, con un contador visible; al reenviar, el contador se reinicia.
- **FR-029** **[AGREGA · CR-01]**: Tras 3 códigos incorrectos, el sistema DEBE bloquear el ingreso
  de códigos durante 5 minutos, con cuenta regresiva visible, y mostrar "Intenta nuevamente en
  unos minutos". Al terminar, se habilitan 3 intentos nuevos; reenviar no desbloquea.
- **FR-030** **[AGREGA · CR-01]**: La pantalla de verificación DEBE ser coherente con el registro:
  mismo panel de marca, tipografía, componentes y tokens, responsive y accesible (FR-016, FR-017).
- **FR-031** **[AGREGA · CR-01]**: El acceso a `/verificacion` sin un registro pendiente (incluida
  una recarga) DEBE redirigir a `/registro`. Los datos pendientes NO DEBEN guardarse en el
  navegador.
- **FR-032** **[AGREGA · CR-01]**: `/verificacion` DEBE ofrecer "Cambiar celular", que vuelve a
  `/registro` con nombre, correo y celular ya escritos.

### Key Entities

- **Solicitud de registro**: datos que el usuario envía: nombre completo, correo, contraseña,
  confirmación y aceptación de términos. Solo existe mientras se completa el formulario.
- **Cuenta** **[MODIFICA · CR-01]**: resultado de un registro verificado. Tiene nombre completo,
  correo (único, en minúsculas), celular (único, +51 y 9 dígitos) y contraseña. Es la misma
  cuenta con la que luego se inicia sesión.
- **Verificación pendiente** **[AGREGA · CR-01]**: registro válido que espera el código. Guarda
  los datos de la solicitud, los intentos fallidos, el momento del último envío y el bloqueo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario nuevo completa el registro en menos de 1 minuto desde que abre la
  pantalla.
- **SC-002**: El 100 % de los intentos con datos inválidos (cada caso borde listado) es rechazado
  con un mensaje junto al campo correcto, y ninguno crea una cuenta.
- **SC-003**: El 100 % de los requisitos funcionales está cubierto por al menos una prueba
  automatizada identificable por su código (FR-xxx o escenario).
- **SC-004**: La pantalla no presenta infracciones de accesibilidad WCAG 2.1 AA en una revisión
  automatizada.
- **SC-005**: La pantalla se usa sin desplazamiento horizontal desde 320 px de ancho hasta
  escritorio.
- **SC-006**: El mensaje de error de validación aparece en menos de 1 segundo después de salir
  del campo o enviar el formulario.
- **SC-007** **[AGREGA · CR-01]**: El 100 % de las cuentas creadas pasó por una verificación con
  el código correcto; ninguna se crea con 3 intentos fallidos.
- **SC-008** **[AGREGA · CR-01]**: Un usuario nuevo completa registro y verificación en menos de
  2 minutos.

## Assumptions

- Al igual que el inicio de sesión, es una demostración solo del lado del cliente: el registro se
  simula sin servidor ni base de datos y las cuentas creadas solo existen mientras la página
  sigue abierta.
- Las cuentas de demostración ya configuradas para el inicio de sesión cuentan como cuentas
  existentes para detectar correos repetidos.
- ~~La contraseña no exige reglas de complejidad adicionales.~~ **[MODIFICA · CR-01]**: el
  registro exige la política de FR-005; el inicio de sesión mantiene su validación de 8 a 128
  caracteres para no bloquear las cuentas de demostración existentes.
- **[AGREGA · CR-01]** Solo se atienden celulares de Perú (+51) en esta versión.
- El texto de términos y condiciones no forma parte de esta feature; la casilla solo registra la
  aceptación.
- Los textos visibles están en español y siguen el estilo de los mensajes del inicio de sesión.

### Fuera de alcance

- Verificación del correo electrónico.
- Registro real con Google o Apple (y, desde CR-01, también sus botones).
- **[AGREGA · CR-01]** Envío real de SMS.
- Guardar cuentas en un servidor o de forma permanente.
- Recuperar contraseña.
- Página con el texto de términos y condiciones.
