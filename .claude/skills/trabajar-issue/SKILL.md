---
name: trabajar-issue
description: Empieza a desarrollar una issue de GitHub del proyecto - la lee, crea su rama desde develop, propone un plan explicado en lenguaje sencillo y, tras la aprobación del usuario, lo implementa y lo prueba en el navegador. Úsala cuando el usuario quiera ponerse con, desarrollar, hacer o empezar una issue.
argument-hint: <número de issue>
---

# Trabajar en una issue

El usuario no sabe programar: el plan y el resumen final se explican por lo que cambia **en la app**, no por el código.

Issue pedida: $ARGUMENTS

## Paso 1 · Elegir y leer la issue

- Comprueba `gh auth status` (si falla, ver "Herramientas necesarias" en `CLAUDE.md`).
- Si no se ha indicado número, lista las abiertas con `gh issue list --state open` y pregunta cuál.
- Lee la issue entera con comentarios: `gh issue view <n> --comments`.
- Si la issue es demasiado grande para hacerse de una vez, propón dividirla en varias (con `/crear-issue`) antes de seguir.

## Paso 2 · Preparar la rama

1. `git status`: si hay cambios sin guardar en commits, **para**, enséñalos y pregunta qué hacer con ellos.
2. Si ya existe una rama `issue-<n>-*` (`git branch --list "issue-<n>-*"`), cámbiate a ella y continúa donde se quedó.
3. Si no: `git switch develop`, `git pull`, y `git switch -c issue-<n>-<resumen-corto-sin-acentos>`.
4. Explica en una frase qué es una rama (un "borrador" separado donde los cambios no afectan a la versión buena hasta que se fusionan).

## Paso 3 · Investigar y proponer un plan

Lee el código relacionado antes de proponer nada. Después presenta el plan con este formato:

```
### Plan para la issue #<n>: <título>

**Qué vas a notar en la app**
- ...

**Qué voy a cambiar** (archivo → cambio, en lenguaje sencillo)
- js/app/04-calendario.js → ...

**Riesgos o dudas**
- ... (p. ej. "los datos ya guardados en Firebase se verán así...")

**Cómo lo probaremos**
1. Abrir ... y pulsar ...
2. Debería verse ...

**Tamaño estimado:** pequeño / mediano / grande
```

Si hay decisiones de diseño (cómo se debe ver o comportar algo), pregúntalas aquí, con opciones.
Pregunta si quiere que el plan se publique también como comentario en la issue (`gh issue comment <n> --body-file <archivo>`).
**No toques el código hasta que apruebe el plan.**

## Paso 4 · Desarrollar

- Sigue el plan aprobado. Si a mitad descubres que hay que cambiarlo, para y explica por qué.
- Respeta las convenciones de `CLAUDE.md` (textos de la app en castellano, funciona bien en móvil, sin compilación).
- Cambios pequeños y fáciles de revisar; no reorganices código que la issue no necesita.

## Paso 5 · Probar

1. Arranca un servidor local y abre la app en el navegador integrado (ver "Cómo probar la app" en `CLAUDE.md`).
2. Prueba en tamaño móvil cada criterio de aceptación de la issue y revisa la consola por si hay errores.
3. Si algo falla, arréglalo y vuelve a probar.

## Paso 6 · Contar el resultado

- Resume qué ha cambiado **desde el punto de vista de la app**, con una lista de criterios de aceptación marcados ✅ / ❌.
- Explica cómo puede probarlo él mismo, paso a paso.
- **No hagas commits aquí.** Termina sugiriendo `/cerrar-issue <n>` cuando esté conforme.
