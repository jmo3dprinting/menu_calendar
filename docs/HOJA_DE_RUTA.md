# Hoja de ruta: de app de casa a Google Play

Este documento resume **qué hace falta** para que "Nuestra Cocina" pase de ser una app de uso doméstico
a estar publicada en Google Play y la puedan usar otras familias con seguridad.
Cada punto marcado con 🔖 está pensado para convertirse en una issue con `/crear-issue`.

---

## Dónde estamos (19 de diciembre de 2026)

- Hecho el **plan de mejoras** en cuatro fases (issues #26–#33, #43–#52, #64–#69 y #77–#79), ya publicado para la familia:
  arreglos (fase A), mejoras de lo que había (B), funciones nuevas (C) y preparación técnica (D).
- El código está dividido en 9 archivos en `js/app/` (3.3 ✅).
- **Lo que queda para Google Play lo tiene que hacer el dueño**, paso a paso en [GOOGLE_PLAY.md](GOOGLE_PLAY.md):
  cuenta de desarrollador, repositorio `jmo3dprinting.github.io` con `assetlinks.json`, empaquetar con PWABuilder
  (y guardar la clave de firma), ficha y prueba cerrada de 14 días.
- Pendiente de pegar en la consola de Firebase: las **reglas** con los límites de tamaño (#77, ver CONFIGURAR_NUBE_Y_AVISOS.md, C1).

### Situación al 15 de diciembre de 2026

- La app es una página web (HTML + CSS + JavaScript) sin compilación, con **manifest, iconos y service worker**:
  se instala en el móvil y abre sin internet.
- **Inicio de sesión con Google** (Firebase Authentication) y **casas con miembros**: cada casa tiene admin, miembros e
  invitaciones que caducan a los 7 días. Las reglas de seguridad solo dejan entrar a los miembros.
- Se usa el **SDK oficial de Firebase** y los cambios hechos **sin conexión se guardan** y se suben al volver internet.
- **Avisos con la app cerrada** (Firebase Cloud Messaging) enviados por un programa en Cloudflare Workers:
  cambios de la familia, recordatorios de tareas a su hora y platos que llevan muchos días en la nevera.
- **Copia de seguridad** (descargar y recuperar), **borrar cuenta** desde la app, **política de privacidad** y página
  de borrado: lo que pide Google Play (4.2 y 4.3).
- **App Check** preparado: se activa al poner la clave de reCAPTCHA (ver la guía de configuración).
- Lo que queda para Google Play: correo de contacto en la ficha, cuenta de desarrollador, empaquetar con PWABuilder
  y la prueba cerrada de 14 días.

> Las fases 1 y 2 de abajo se escribieron cuando la app no tenía inicio de sesión. Se dejan como historia; están hechas.

---

## Fase 1 · Tapar agujeros ya (sin tocar código) — ✅ superada por la fase 2

Se hace en la consola de Firebase, no en el código:

1. Entra en [console.firebase.google.com](https://console.firebase.google.com) → tu proyecto → **Realtime Database → Reglas**.
2. Mira qué reglas hay:
   - Si ves algo como `"now < 17..."` → es el modo de prueba y **caducará**.
   - Si ves `".read": true, ".write": true` en la raíz → cualquiera puede descargarse **todas** las casas.
3. Sustitúyelas por estas y pulsa **Publicar**:

   ```json
   {
     "rules": {
       "casas": {
         "$casa": {
           ".read": true,
           ".write": true
         }
       }
     }
   }
   ```

   Con esto **nadie puede listar todas las casas**; para entrar en una hay que conocer su código exacto.
   No es seguridad "de verdad" (eso es la fase 2), pero cierra lo más grave y evita la caducidad.
4. Si tu código de casa es corto o fácil de adivinar (p. ej. `casa-garcia`), cámbialo en **⚙️ Familia** por uno largo
   y aleatorio (p. ej. `garcia-7f3k9q2m8x`). Al guardar, la app sube tus datos a la casa nueva.
   Después manda el enlace nuevo a la familia y borra la casa vieja desde la consola.

---

## Fase 2 · Seguridad de verdad (imprescindible antes de que entre gente de fuera)

La idea: **cada persona tiene una identidad** (aunque no lo note) y las reglas de Firebase solo dejan
entrar en una casa a quien sea miembro de ella.

| # | Qué | Por qué |
|---|---|---|
| ✅ 2.1 | **Un único proyecto Firebase "oficial"**, con su configuración dentro de la app | En Play Store nadie va a crear su propio Firebase y pegar una URL. Las familias solo crean o se unen a una casa. |
| ✅ 2.2 | **Firebase Authentication** (al final, solo con cuenta de Google; también se puede usar sin cuenta, solo en el móvil) | Sin identidad no se pueden escribir reglas que distingan quién es quién. |
| ✅ 2.3 | **Casas con miembros e invitaciones**: `hogares/{id}/miembros/{uid}` y códigos de invitación que caducan | El enlace de invitación deja de ser una "llave maestra" permanente. |
| ✅ 2.4 | **Reglas de seguridad por miembro + validación** (tamaño de fotos, longitud de textos, campos permitidos) | Nadie de fuera puede leer ni escribir; nadie puede llenar la base de datos de basura. |
| ✅ 2.5 | **Pasar de la API REST al SDK oficial de Firebase** (se carga desde internet, sin compilar nada) | Gestiona solo el inicio de sesión, la reconexión y **guarda los cambios hechos sin conexión** para subirlos después (hoy se pierden de la nube). |
| ✅ 2.6 | **Migración**: pasar los datos de tu casa actual al nuevo formato | Que la familia no pierda nada. |
| ✅ 2.7 | **Copia de seguridad**: botón para exportar/importar todos los datos de la casa en un archivo | El plan gratuito no hace copias automáticas. |
| 🟡 2.8 | **App Check** (preparado: falta poner la clave) (Play Integrity en Android, reCAPTCHA en web) | Solo tu app puede hablar con tu base de datos, no scripts de terceros. |

### Capacidad y costes

El plan **Spark (gratis)** de Realtime Database permite **100 conexiones simultáneas**, **1 GB guardado** y **10 GB/mes de descarga**.
Cada móvil con la app abierta es una conexión: da para decenas de familias.

- Si se acerca a esos límites, el paso es el plan **Blaze** (pago por uso): mantiene la misma parte gratuita
  y solo cobra lo que se pase. Hace falta tarjeta; configura **alertas de presupuesto** (avisan, pero no cortan el gasto).
- Las **fotos de recetas** se guardan dentro de la base de datos y cada móvil las descarga al conectarse.
  Es lo que más gasta. Firebase Storage (lo "normal" para fotos) [ya exige el plan Blaze](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024?hl=es),
  así que de momento conviene mantener las fotos pequeñas y limitar su tamaño en las reglas (2.4).

---

## Fase 3 · App instalable y que funcione sin conexión

| # | Qué | Por qué |
|---|---|---|
| ✅ 3.0 | Manifest e iconos reales | Hecho. |
| ✅ 3.1 | **Service worker** (un pequeño programa que guarda la app en el móvil) | La app abre sin internet y es requisito para que Play Store la trate como app. Además arregla las **notificaciones en Android**: hoy la app usa `new Notification()`, que Chrome para Android no permite, así que esos avisos no salen en el móvil. |
| 3.2 | **Archivo de verificación para Google Play** (`assetlinks.json` en la raíz del dominio) | Decidido (19-12-2026): seguir en GitHub Pages y publicar el archivo en un repositorio `jmo3dprinting.github.io` (no cambia la dirección de la app). Pasos en [GOOGLE_PLAY.md](GOOGLE_PLAY.md), punto 2. Firebase Hosting queda como alternativa. |
| ✅ 3.3 | Dividir `js/app.js` en archivos por tema | Hecho en #78: 9 archivos en `js/app/` (ver CLAUDE.md). |

---

## Fase 4 · Google Play

### Cómo se empaqueta (recomendación)

**Trusted Web Activity (TWA) generada con [PWABuilder](https://www.pwabuilder.com/)**: la app de Android es un "envoltorio"
que abre tu web a pantalla completa, sin barra del navegador.

- Un solo código para web y Android.
- Las mejoras llegan a los móviles **sin tener que subir otra versión a Play Store** (solo hace falta para cambiar icono, nombre, etc.).
- No hace falta instalar Android Studio.
- Requisitos: fase 3 terminada y el archivo `.well-known/assetlinks.json` publicado en la raíz de la web (por eso 3.2).

Si algún día hacen falta funciones nativas que la web no tiene (por ejemplo, recordatorios a una hora concreta
con la app cerrada), el plan B es **Capacitor**, que mete la web dentro de una app Android "de verdad".

### Requisitos de Google Play

| # | Requisito | Notas |
|---|---|---|
| 🔖 4.1 | **Cuenta de desarrollador** | 25 USD, pago único, con verificación de identidad. |
| ✅ 4.2 | **Política de privacidad** publicada en una web | Obligatoria al guardar datos de usuarios. Hecha: `privacidad.html` (falta poner el correo de contacto en la ficha de Play). |
| ✅ 4.3 | **Borrar cuenta y datos** desde la app y desde una web | Obligatorio si la app crea cuentas. Hecho: ⚙️ Familia → Borrar cuenta, y la página `borrar-cuenta.html` para la ficha de Play. |
| 🔖 4.4 | **Ficha de la tienda** | Icono 512×512 (ya está: `icons/icon-512.png`), gráfico destacado 1024×500, capturas de móvil, descripción. |
| 4.5 | Formulario **"Seguridad de los datos"** y **clasificación de contenido** | Se rellenan en Play Console. |
| 🔖 4.6 | **Prueba cerrada: al menos 12 personas durante 14 días seguidos** | Obligatorio para cuentas personales nuevas antes de publicar para todo el mundo ([ayuda de Google](https://support.google.com/googleplay/android-developer/answer/14151465?hl=es)). La familia y amigos sirven. |
| 4.7 | **Guardar a buen recaudo la clave de firma** | PWABuilder la genera. Si se pierde, no se puede actualizar la app. **Nunca** se sube a GitHub. |

---

## Orden recomendado

1. ~~Fase 1~~, ~~3.1 Service worker~~, ~~fase 2~~ y ~~3.3~~: hechas (falta poner la clave de App Check, 2.8, cuando se quiera).
2. 4.1 Cuenta de desarrollador y correo de contacto para la ficha.
3. 3.2 Repositorio `jmo3dprinting.github.io` con `.well-known/assetlinks.json`.
4. Resto de la fase 4: empaquetar con PWABuilder, ficha, prueba cerrada de 14 días.

Todo, paso a paso, en [GOOGLE_PLAY.md](GOOGLE_PLAY.md).
