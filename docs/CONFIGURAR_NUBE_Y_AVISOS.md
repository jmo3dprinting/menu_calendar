# Configurar la nube, el inicio de sesión y los avisos

Pasos que tiene que dar **el dueño** del proyecto (Claude no debe hacerlos porque implican cuentas, permisos o secretos).
Están en el orden en que se necesitan. Cuando termines cada parte, díselo a Claude en el chat.

> 🔐 **Qué es secreto y qué no**
> - Los datos de la «app web» de Firebase, la clave pública de avisos y la dirección `.workers.dev` **no son secretos**: puedes pegarlos en el chat.
> - El archivo JSON de la **cuenta de servicio** y el **token de Cloudflare** **sí son secretos**: no los pegues en el chat ni en GitHub.
>   Solo van donde se indica (panel de Cloudflare y secretos de GitHub).

---

## Parte A · Firebase: conexión e inicio de sesión (issues 7, 8 y 9)

### A1. Datos de conexión de la app web

1. Entra en [console.firebase.google.com](https://console.firebase.google.com) y abre el proyecto que ya usas.
2. Pulsa la **rueda ⚙️ → Configuración del proyecto**.
3. En la pestaña **General**, baja hasta **Tus apps**.
   - Si no hay ninguna app web, pulsa el icono **`</>`** (Web), ponle de apodo `Nuestra Cocina`, **no** marques Hosting y pulsa **Registrar app**.
4. Verás un bloque que empieza por `const firebaseConfig = {`. **Cópialo entero y pégalo en el chat.**

### A2. Activar «Entrar con Google»

1. Menú izquierdo → **Compilación → Authentication** → **Comenzar** (si aparece).
2. Pestaña **Método de acceso** → **Google** → activa **Habilitar**.
3. Elige tu correo en **Correo electrónico de asistencia** → **Guardar**.
4. Pestaña **Configuración → Dominios autorizados → Añadir dominio** → escribe `jmo3dprinting.github.io` → **Añadir**.
   (`localhost` ya viene autorizado, es el que usa Claude para probar).

### A3. Reglas de seguridad

Claude te avisará de cuándo hacerlo (justo antes de probar las casas).

1. Menú izquierdo → **Realtime Database → Reglas**.
2. **Antes de borrar nada, copia tus reglas actuales** en un Bloc de notas (por si hay que volver atrás).
3. Abre el archivo [`database.rules.json`](../database.rules.json) del proyecto, copia todo su contenido y pégalo sustituyendo las reglas.
4. Pulsa **Publicar**.

> ⚠️ Las reglas nuevas solo dejan entrar a quien ha iniciado sesión y es miembro de una casa.
> La versión que usa ahora la familia (sin inicio de sesión) guarda los datos en `casas/...`: con las reglas nuevas
> **deja de sincronizar** hasta que la versión nueva llegue a `main`. Habla con Claude de cuándo hacer el cambio.

---

## Parte B · Avisos con la app cerrada (issues 10 y 11)

### B1. Clave pública de avisos (VAPID)

1. Firebase → ⚙️ **Configuración del proyecto → Cloud Messaging**.
2. Comprueba que **API de Firebase Cloud Messaging (V1)** aparece como **Habilitada**.
3. Baja a **Configuración web → Certificados push web → Generar par de claves**.
4. Copia la clave que aparece (una línea larga) y **pégala en el chat**. Es la parte pública: no es secreta.

### B2. Cuenta de servicio (🔐 secreto)

Es la «llave» con la que el programa de avisos puede leer quién es de cada casa y mandar los avisos.

1. Firebase → ⚙️ **Configuración del proyecto → Cuentas de servicio**.
2. Pulsa **Generar nueva clave privada → Generar clave**. Se descarga un archivo `.json`.
3. Guárdalo en un sitio seguro **fuera** de la carpeta del proyecto. **No lo subas a GitHub ni lo pegues en el chat.**

### B3. Cuenta de Cloudflare

1. Crea una cuenta gratuita en [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up).
2. Menú izquierdo → **Workers & Pages**. Si te pide elegir un **subdominio** `*.workers.dev`, elige uno (p. ej. tu nombre).
3. En esa misma página, a la derecha, copia el **Account ID** (no es secreto) y pégalo en el chat:
   Claude lo pone en `worker/wrangler.toml` (`account_id`).
4. Arriba a la derecha → tu perfil → **My Profile → API Tokens → Create Token**.
   Usa la plantilla **Edit Cloudflare Workers** → **Continue to summary → Create Token** y copia el token (🔐 secreto).

### B4. Guardar el token de Cloudflare en GitHub (🔐)

1. Abre [github.com/jmo3dprinting/menu_calendar/settings/secrets/actions](https://github.com/jmo3dprinting/menu_calendar/settings/secrets/actions).
2. **New repository secret** → Name: `CLOUDFLARE_API_TOKEN` → Secret: el token de B3.4 → **Add secret**.
3. Dile a Claude que ya está: publicará el programa de avisos desde GitHub.

### B5. Darle la llave al programa de avisos (🔐)

Cuando Claude te diga que el programa ya está publicado:

1. Cloudflare → **Workers & Pages → nuestra-cocina-avisos → Settings → Variables and Secrets → Add**.
2. Type: **Secret**. Variable name: `FIREBASE_SERVICE_ACCOUNT`.
3. Value: abre el archivo `.json` de B2 con el Bloc de notas, **selecciona todo, copia y pega**.
4. Pulsa **Deploy** (o **Save**).
5. La dirección del programa es `https://nuestra-cocina-avisos.<tu subdominio>.workers.dev`; va en `NC_AVISOS_URL`
   (`js/firebase-config.js`).

---

## Parte C · Cuando cambian las reglas o el programa de avisos

### C1. Pegar las reglas nuevas

Cada vez que Claude cambie [`database.rules.json`](../database.rules.json) te lo dirá. Hay que pegarlas a mano:

1. Firebase → **Realtime Database → Reglas**.
2. Copia en un Bloc de notas las reglas que hay ahora (por si hay que volver atrás).
3. Copia **todo** el contenido de `database.rules.json`, pégalo sustituyendo las reglas y pulsa **Publicar**.

Cambios de diciembre de 2026 que necesitan las reglas nuevas:

- **«Hacer admin»** a otra persona de la casa (y que la casa no se quede sin admin al salir).
- **Secciones de la compra que se recuerdan** (zona `categorias`).

Sin las reglas nuevas, esas dos cosas dan el aviso «La nube no aceptó el cambio»; el resto funciona igual.

Cambio del 19 de diciembre de 2026 (issue #77): **límites de tamaño** en el inventario (nombres de hasta 200 letras,
fecha de caducidad) y en los avisos de la familia. La app ya no manda textos más largos, así que pegar estas reglas
no cambia nada de lo que se ve: solo impide que alguien llene la base de datos de basura. Mientras no se peguen,
todo funciona igual que antes.

### C2. Programa de avisos

El programa de `worker/` se publica solo al fusionar en `main` (no hay que hacer nada). Desde diciembre de 2026
tiene una segunda tarea programada, cada mañana, para avisar de los platos que llevan 3 días en la nevera.

---

## Parte D · App Check (opcional, protección extra)

App Check hace que **solo vuestra app** pueda hablar con la base de datos (no un programa hecho por otra persona
con los datos de conexión, que son públicos). Es recomendable antes de publicar en Google Play.

1. Entra en [g.co/recaptcha/admin](https://www.google.com/recaptcha/admin/create) con tu cuenta de Google.
2. Etiqueta: `Nuestra Cocina`. Tipo: **reCAPTCHA v3** (basado en puntuación).
3. Dominios: `jmo3dprinting.github.io` y `localhost`. Pulsa **Enviar**.
4. Copia la **clave de sitio** (no es secreta) y pégala en el chat: Claude la pone en `NC_APPCHECK_KEY`
   (`js/firebase-config.js`). La **clave secreta** que aparece al lado **no** la pegues en ningún sitio que no sea el paso 6.
5. Firebase → **Compilación → App Check → Apps** → tu app web → **reCAPTCHA** → pega la **clave secreta** → **Guardar**.
6. Espera unos días con la app publicada y mira en **App Check → APIs → Realtime Database** que casi todas las
   peticiones salen como «verificadas». Entonces pulsa **Aplicar** (Enforce).

> ⚠️ No pulses **Aplicar** antes de que la versión con la clave esté en `main`: los móviles con la versión anterior
> dejarían de sincronizar. El programa de avisos no se ve afectado (entra con la cuenta de servicio).

---

## Parte E · Correo de contacto (Google Play)

La política de privacidad (`privacidad.html`) y la página de borrar cuenta (`borrar-cuenta.html`) remiten al
**correo de contacto de la ficha de Google Play**. Cuando crees la cuenta de desarrollador, decide qué correo quieres
que vea la gente; si quieres, Claude lo puede escribir también en esas dos páginas.

---

## Si algo va mal

- **«Esta dirección no está autorizada en Firebase»** al entrar → revisa A2.4.
- **«La nube rechazó el acceso»** → las reglas (A3) no están publicadas o no eres miembro de esa casa.
- **No llegan avisos** → en ⚙️ Familia, activa «Avisos en este móvil»; revisa que el móvil no tenga bloqueadas las notificaciones de Chrome
  y que B5 esté hecho.
- Para volver a las reglas de antes: pega en **Reglas** lo que copiaste en A3.2 y pulsa **Publicar**.
