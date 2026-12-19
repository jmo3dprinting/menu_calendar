# Publicar Nuestra Cocina en Google Play

Guía paso a paso de lo que falta para publicar la app. Todo lo que se podía preparar desde el código ya está hecho;
lo que queda **solo lo puede hacer el dueño** (pagos, identidad, claves de firma y la consola de Google Play).

La app de Android será una **Trusted Web Activity (TWA)**: un «envoltorio» que abre la web de la app a pantalla completa.
Las mejoras que se publiquen en la web llegan solas a los móviles, sin subir otra versión a Play.

---

## 1. Cuenta de desarrollador (una vez)

1. Entra en [play.google.com/console](https://play.google.com/console) con la cuenta de Google que quieras usar.
2. Elige cuenta **personal**, paga los **25 USD** (pago único) y completa la **verificación de identidad**.
   Puede tardar unos días.
3. Crea un **correo de contacto** para la ficha (puede ser uno nuevo solo para la app). La política de privacidad y la
   página de borrar cuenta remiten a «el correo de contacto que aparece en la ficha», así que no hace falta cambiarlas.

## 2. Verificar que la app y la web son del mismo dueño (`assetlinks.json`)

Android solo abre la web sin la barra del navegador si encuentra un archivo de verificación en
**la raíz del dominio**. Como la app está en `https://jmo3dprinting.github.io/menu_calendar/`, el archivo tiene que estar en:

```
https://jmo3dprinting.github.io/.well-known/assetlinks.json
```

Es decir, en la raíz de `jmo3dprinting.github.io`, **no** dentro de `menu_calendar`. Para eso hace falta un repositorio
aparte llamado exactamente **`jmo3dprinting.github.io`** (la «web de usuario» de GitHub Pages):

1. En GitHub: **New repository** → nombre `jmo3dprinting.github.io` → público → crear.
2. Dentro, crea un archivo vacío llamado **`.nojekyll`**. Sin él, GitHub Pages ignora las carpetas que empiezan por punto.
3. Crea el archivo **`.well-known/assetlinks.json`** con el contenido que te da PWABuilder (paso 3).
4. En **Settings → Pages** de ese repositorio, publica desde la rama `main`.
5. Comprueba que se ve abriendo `https://jmo3dprinting.github.io/.well-known/assetlinks.json` en el navegador.

> La dirección de la app no cambia, así que las sesiones, las invitaciones y los datos de la familia siguen igual.
> (La alternativa sería Firebase Hosting, pero cambiaría la dirección de la app.)

## 3. Empaquetar con PWABuilder

1. Entra en [pwabuilder.com](https://www.pwabuilder.com), escribe `https://jmo3dprinting.github.io/menu_calendar/` y pulsa **Start**.
2. **Package for stores → Android → Generate package**. Opciones recomendadas:
   - **Package ID:** `io.github.jmo3dprinting.nuestracocina` (no se puede cambiar después).
   - **App name:** `Nuestra Cocina` · **Launcher name:** `Cocina`.
   - **Signing key:** *Create new*. Rellena nombre y datos.
3. Descarga el **.zip**. Dentro hay:
   - el paquete **`.aab`** (lo que se sube a Play),
   - la **clave de firma** (`signing.keystore` y `signing-key-info.txt`),
   - **`assetlinks.json`** (para el paso 2).
4. ⚠️ **Guarda la clave de firma y su contraseña en un sitio seguro** (por ejemplo, un pendrive y un gestor de contraseñas).
   **Nunca la subas a GitHub.** Si se pierde, no se puede actualizar la app.

## 4. Crear la app en Play Console

1. **Crear aplicación** → nombre «Nuestra Cocina», idioma español, aplicación, gratis.
2. **Integridad de la app → Firma de apps de Play:** Google vuelve a firmar la app con su propia clave.
   Copia la **huella SHA-256 de la clave de firma de apps** que enseña ahí y **añádela** al `assetlinks.json` del paso 2
   (en la lista `sha256_cert_fingerprints`, junto a la de PWABuilder). Sin esto, la app instalada desde Play
   saldría con la barra del navegador.
3. **Ficha de Play Store** (textos de abajo, sección 6), icono 512×512 (`icons/icon-512.png`), gráfico destacado
   1024×500 y al menos 2 capturas del móvil (abre la app en el móvil y haz capturas del calendario, la compra,
   «En casa» y una receta).
4. **Política de privacidad:** `https://jmo3dprinting.github.io/menu_calendar/privacidad.html`
5. **Borrar cuenta:** `https://jmo3dprinting.github.io/menu_calendar/borrar-cuenta.html`
6. **Seguridad de los datos** (respuestas orientativas):
   - Se recogen: nombre, correo y foto de perfil (cuenta de Google); contenido que añade la persona (comidas, compra,
     recetas con fotos, inventario); identificador del dispositivo para los avisos.
   - Para qué: funcionamiento de la app (compartir con la familia y avisos). **No** se comparten con terceros
     ni se usan para publicidad.
   - Cifrado en tránsito: **sí**. La persona puede pedir que se borren: **sí** (desde la app y la página de borrado).
7. **Clasificación de contenido:** rellena el cuestionario (app de utilidades, sin contenido sensible).

## 5. Prueba cerrada (obligatoria para cuentas personales nuevas)

1. **Pruebas → Prueba cerrada → Crear canal**, sube el `.aab`.
2. Añade como probadores al menos **12 personas** (familia y amigos, por su correo de Google).
3. Tienen que tener la app instalada y usarla **14 días seguidos**.
4. Después, en **Producción**, pide el acceso a producción y publica.

## 6. Textos de la ficha

**Nombre (máx. 30):**
> Nuestra Cocina: menú familiar

**Descripción breve (máx. 80):**
> El menú de la semana, la compra y la despensa, compartidos con tu familia.

**Descripción completa:**

> Nuestra Cocina es el planificador de cocina para toda la familia: lo que coméis cada día, lo que hay que comprar y lo
> que tenéis en casa, siempre al día en el móvil de todos.
>
> 📅 **Menú de la semana**
> • Calendario por día, semana o mes con desayuno, comida, cena y tareas (poner en remojo, descongelar...).
> • «Proponer menú»: rellena la semana con vuestras recetas, priorizando favoritas y lo que podéis cocinar con lo que hay.
> • Repetir semana, mover arrastrando y compartir el menú por WhatsApp.
> • Recordatorios a su hora, aunque la app esté cerrada.
>
> 🛒 **Lista de la compra**
> • Ordenada por pasillos, en el orden de vuestro súper.
> • Suma cantidades sola, sugiere lo de siempre y se puede dictar con la voz.
> • «Compra del menú»: añade de golpe lo que falta para las recetas de la semana, calculado para los que coméis.
> • «Voy al súper»: avisa a la familia para que añada lo que falte.
>
> 🥦 **En casa**
> • Lo que compráis pasa solo a la despensa, la nevera o el congelador.
> • Avisa de lo que queda poco, de lo que caduca y de los platos que llevan días en la nevera.
> • «Qué puedo cocinar» con lo que hay.
>
> 📖 **Recetas**
> • Con foto, ingredientes, pasos y raciones que se recalculan.
> • Favoritas, «cuándo la hicimos por última vez» y modo cocina con letra grande y la pantalla siempre encendida.
>
> 👨‍👩‍👧 **En familia**
> • Entra con tu cuenta de Google, crea tu casa e invita a los tuyos con un enlace.
> • Todos veis los cambios al momento y recibís avisos de lo que cambia.
> • Funciona también sin conexión: los cambios se suben al volver internet.
>
> Sin anuncios. Tus datos solo los ven los miembros de tu casa y puedes borrar tu cuenta cuando quieras.

---

## Lista rápida

- [ ] Cuenta de desarrollador pagada y verificada (1).
- [ ] Correo de contacto para la ficha (1).
- [ ] Repositorio `jmo3dprinting.github.io` con `.nojekyll` y `.well-known/assetlinks.json` (2).
- [ ] Paquete de PWABuilder descargado y **clave de firma guardada a salvo** (3).
- [ ] Huella SHA-256 de Play añadida a `assetlinks.json` (4.2).
- [ ] Ficha, capturas, gráfico destacado, seguridad de los datos y clasificación (4).
- [ ] Prueba cerrada: 12 personas, 14 días (5).
- [ ] (Opcional) App Check: poner la clave de reCAPTCHA en `js/firebase-config.js` (ver `CONFIGURAR_NUBE_Y_AVISOS.md`).
