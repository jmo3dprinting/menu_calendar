# Nuestra Cocina · instrucciones para Claude

## Cómo hablar con el dueño del proyecto

- Escribe **siempre en castellano**.
- El dueño **no sabe HTML/CSS/JavaScript** y es **principiante en Git y GitHub**.
  - Explica los cambios por lo que **se ve o se nota en la app**, no por el código.
  - Si usas una palabra técnica (rama, commit, pull request, merge, push...), explícala en una frase la primera vez.
  - Da instrucciones en **pasos numerados** y di qué hace cada comando antes de lanzarlo.
  - Cuando haya que probar algo, di exactamente qué pulsar y qué debería verse.
- **Pide confirmación** antes de cualquier acción que salga del ordenador o sea difícil de deshacer:
  `git push`, crear/cerrar issues, crear o fusionar pull requests, borrar ramas, cambiar reglas de Firebase.
- Objetivo a largo plazo: **publicar la app en Google Play**. Ver [docs/HOJA_DE_RUTA.md](docs/HOJA_DE_RUTA.md).

## Qué es la app

"Nuestra Cocina" es un planificador familiar para el móvil:

- **Calendario** (vista día / semana / mes) con franjas: desayuno, comida, cena y tareas/recordatorios.
- **Compra**: lista agrupada por pasillos, con autocategorización por palabras clave (`AISLE_RULES`).
- **Inventario**: platos cocinados, despensa y "qué puedo cocinar".
- **Recetas**: con etiquetas, ingredientes, pasos y foto.
- **Notificaciones** entre miembros de la familia (quién ha añadido o cambiado algo).

## Estructura de archivos

No hay compilación ni `npm`: son archivos estáticos que el navegador abre tal cual.

| Archivo | Qué contiene |
|---|---|
| `index.html` | La estructura de las pantallas (HTML). |
| `privacidad.html`, `borrar-cuenta.html` | Política de privacidad y cómo borrar la cuenta (las pide Google Play). Estilo en `css/pagina-legal.css`. |
| `css/styles.css` | Todo el aspecto visual (colores, tamaños...). Variables de color en `:root`. |
| `js/app/*.js` | Toda la lógica, en 9 archivos que `index.html` carga **en orden** y que comparten variables (no son módulos: no hay `import`). Ver la tabla de abajo. |
| `js/firebase-config.js` | Datos de conexión de Firebase, clave pública de avisos y dirección del programa de avisos (no son secretos). |
| `database.rules.json` | Reglas de seguridad de Firebase (se copian a mano en la consola). |
| `worker/` | Programa de Cloudflare que envía avisos y recordatorios. |
| `sw.js` | Service worker: guarda la app en el móvil (abre sin internet; con internet usa siempre lo último publicado; con mala cobertura no espera más de 1,5 s y se actualiza por detrás) y gestiona los avisos. |
| `manifest.webmanifest` | Datos para instalar la app (nombre, colores, iconos). Necesario para Play Store. |
| `icons/` | Iconos de la app. `icon.svg` es el original; los PNG se generan a partir de él. |
| `docs/` | Documentación: hoja de ruta, configurar la nube y los avisos, y `GOOGLE_PLAY.md` (pasos y textos para publicar en Play). |
| `.claude/skills/` | Skills del proyecto: `/crear-issue`, `/trabajar-issue`, `/cerrar-issue`. |

### Los archivos de `js/app/`

| Archivo | Qué contiene |
|---|---|
| `01-base.js` | Logo, constantes (pasillos, etiquetas, franjas), estado (`cfg`, `data`, `state`), utilidades, botón atrás de Android y cambio de pestaña. |
| `02-avisos.js` | Avisos de la familia dentro de la app (🔔): textos, a dónde llevan, avisos del sistema. |
| `03-nube.js` | Guardado local y en Firebase (`cloudWrite`, cambios pendientes), inicio de sesión, casas e invitaciones, avisos con la app cerrada, recordatorios e `initData`. |
| `04-calendario.js` | Deslizar, mover (`moveCalendarEntry`), arrastrar, vistas día/semana/mes, tareas que se repiten, editar, compra del menú, compartir y proponer menú. |
| `05-compra.js` | Deshacer, lista de la compra por pasillos, dictado por voz, avisos de la compra y sugerencias. |
| `06-inventario.js` | Platos hechos, «En casa» (lugar, nivel, caducidad), «qué puedo cocinar» y `addShoppingItem`. |
| `07-recetas.js` | Lista de recetas, ventanas (`openModal`/`closeModal`), añadir al calendario, platos hechos, raciones, modo cocina y formulario de receta. |
| `08-ajustes.js` | ⚙️ Familia, borrar cuenta, copia de seguridad y preferencias de pantalla. |
| `09-inicio.js` | Pone la app en marcha. **Tiene que ir el último.** |

Reglas para tocarlos:
- Las funciones se pueden usar desde cualquier archivo **dentro de otras funciones** (cuando el usuario pulsa algo).
  Lo que se ejecuta **nada más cargar** (fuera de funciones) solo puede usar cosas de su mismo archivo o de archivos anteriores.
- Un archivo nuevo hay que añadirlo en `index.html` (en su sitio) **y** en `APP_FILES` de `sw.js`, y subir la versión de `CACHE`.

Si cambias el logo, cambia **a la vez** `APP_LOGO_SVG` en `js/app/01-base.js` y `icons/icon.svg` / `icons/icon-maskable.svg`, y vuelve a generar los PNG.

### Datos y sincronización

- Todo el estado de la casa activa vive en el objeto `data` (declarado en `js/app/01-base.js`):
  `calendar/{AAAA-MM-DD}/{desayuno|comida|cena|tareas}/{id}`, `shopping/{id}`, `recipes/{id}`,
  `inventory/{cooked|pantry|cookable}/{id}`, `notifications/{id}`,
  `categorias/{producto}` (sección del súper que la familia eligió para ese producto).
- Las tareas que se repiten son tareas normales con el mismo campo `serie` (y `repite`). Las recetas pueden tener `raciones`.
- Los cambios hechos sin conexión se guardan en una cola (`nuestra_cocina_pending_v1`) y se suben al reconectar.
- Se guarda en `localStorage` (claves `nuestra_cocina_*_v1`) y, con sesión iniciada y casa elegida, en
  **Firebase Realtime Database** con el **SDK oficial** (`firebase-*-compat.js` desde gstatic, versión fija en `index.html`).
  Todas las escrituras pasan por `cloudWrite(ruta, 'PUT'|'PATCH'|'DELETE', valor)`.
- Estructura en la nube (las reglas están en `database.rules.json`, se pegan a mano en la consola de Firebase):
  - `hogares/{casaId}/datos/...` → el objeto `data` de la casa.
  - `hogares/{casaId}/info` → nombre de la casa. `hogares/{casaId}/miembros/{uid}` → `{nombre, foto, rol: admin|miembro}`.
  - `hogares/{casaId}/invitaciones/{código}` → `{caduca, creadoPor}` (enlace `?unirse=<casaId>.<código>`, 7 días, varios usos).
  - `usuarios/{uid}/hogares/{casaId}` → casas de cada persona. `usuarios/{uid}/tokens/{clave}` → móviles con avisos activados.
  - `recordatorios/{minuto UTC AAAAMMDDHHmm}/{casaId}_{tareaId}` → tareas con hora que hay que avisar.
  - `casas/{código}` → datos de la **versión antigua** (sin sesión). Solo como copia; el dueño puede borrarlos.
- Inicio de sesión **solo con Google** (Firebase Authentication). También se puede «Usar sin cuenta (solo en este móvil)».
- Avisos con la app cerrada: la app llama a `POST {NC_AVISOS_URL}/avisar` (programa de `worker/`, en Cloudflare), que comprueba
  la sesión y que la persona es de la casa, y manda el aviso por **Firebase Cloud Messaging** al resto de miembros.
  El mismo programa revisa `recordatorios/` cada minuto y, cada día a las 8:00 UTC, avisa de los platos con 3 días en la nevera
  o 90 en el congelador. Se publica solo con `.github/workflows/worker.yml` al fusionar en `main`.
- App Check es opcional: se activa poniendo la clave de reCAPTCHA v3 en `NC_APPCHECK_KEY` (`js/firebase-config.js`).
- Los datos de conexión (Firebase, clave VAPID, dirección del programa de avisos) están en `js/firebase-config.js`.
  Guía paso a paso para configurarlo todo: [docs/CONFIGURAR_NUBE_Y_AVISOS.md](docs/CONFIGURAR_NUBE_Y_AVISOS.md).
- Las fotos de recetas se guardan como texto (JPEG en base64, máx. 480 px) dentro de la propia receta (máx. 400 000 caracteres por reglas).
- Los **datos de conexión web** de Firebase (`apiKey`, `authDomain`, `databaseURL`, `projectId`, `appId`, `messagingSenderId`,
  clave VAPID pública) **sí** se pueden subir: Firebase los diseña para ir dentro de la app y lo que protege los datos son las reglas.
- **Nunca** subas al repositorio claves privadas, cuentas de servicio (`*.json` de Google Cloud), tokens de Cloudflare
  ni ningún otro secreto: van en los secretos de GitHub o de Cloudflare, y los pega el dueño, no Claude.

### Plan de seguridad y avisos (decidido el 2026-12-14)

- Inicio de sesión **solo con cuenta de Google** (Firebase Authentication). Firebase sigue en el plan gratuito (Spark).
- Avisos con la app cerrada mediante **Firebase Cloud Messaging**, enviados por un programa en **Cloudflare Workers** (gratis),
  no con Cloud Functions (exigiría el plan Blaze).
- Avisos: cambios de la familia y recordatorios de tareas a su hora (tarea programada del Worker cada minuto).
- La app se publica en GitHub Pages **desde la rama `main`**: `https://jmo3dprinting.github.io/menu_calendar/`.
  Lo que se fusiona en `develop` no llega a la familia hasta que pasa a `main`.

## Cómo probar la app

1. Arranca un servidor local en la carpeta del proyecto (los iconos y el manifest no cargan abriendo el archivo con doble clic).
2. Abre `http://localhost:<puerto>/` en el navegador integrado.
3. Revisa la consola por si hay errores y prueba en tamaño móvil (`resize_window` → `mobile`): la app se usa sobre todo en el móvil.
4. Prueba las 4 pestañas y la acción concreta que se haya cambiado.

## Flujo de trabajo con Git y GitHub

- `main`: la versión "buena", la que usa la familia.
- `develop`: donde se juntan los cambios antes de pasarlos a `main`.
- Cada issue se trabaja en su propia rama `issue-<número>-<resumen-corto>`, creada desde `develop`.
- Al terminar: pull request de la rama de la issue → `develop`. Cuando `develop` esté probada, pull request `develop` → `main`.
- Las pull requests a `develop` **no cierran la issue solas** (GitHub solo lo hace al fusionar en la rama principal), así que `/cerrar-issue` la cierra a mano con un comentario.

Skills del proyecto (escríbelas en el chat):

1. `/crear-issue <idea>` → redacta la issue, la revisas y se crea en GitHub.
2. `/trabajar-issue <número>` → crea la rama, propone un plan y, si lo apruebas, lo desarrolla.
3. `/cerrar-issue <número>` → revisa que esté todo, propone los commits, crea la pull request y cierra la issue.

### Mensajes de commit

Formato *Conventional Commits* con la descripción en castellano y el número de issue al final:

```
feat: añadir vista de mes al calendario (#12)
fix: la lista de la compra no se ordenaba por pasillo (#15)
```

Tipos: `feat` (algo nuevo), `fix` (arreglo), `style` (solo aspecto), `refactor` (reorganizar código sin cambiar lo que hace),
`docs` (documentación), `chore` (mantenimiento: iconos, configuración...).

## Herramientas necesarias en este ordenador

- **Git** y **GitHub CLI (`gh`)** en el PATH. Si `git` o `gh` no se encuentran, pide al dueño que los instale con:
  `winget install --id Git.Git -e` y `winget install --id GitHub.cli -e`, que cierre y abra la app, y que ejecute `gh auth login`.
