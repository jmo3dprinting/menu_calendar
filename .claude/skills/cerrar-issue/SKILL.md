---
name: cerrar-issue
description: Termina una issue de GitHub del proyecto - comprueba los criterios de aceptación, propone commits ordenados con buenos mensajes, sube la rama, abre la pull request hacia develop y, tras la fusión, cierra la issue y limpia la rama. Úsala cuando el usuario quiera cerrar, terminar, entregar o guardar el trabajo de una issue.
argument-hint: <número de issue (opcional si estás en su rama)>
---

# Cerrar una issue

El usuario es principiante en Git: antes de cada paso que sale del ordenador (push, pull request, fusión, cerrar issue, borrar rama)
explica en una frase qué hace y **pide confirmación**. Se pueden agrupar varias confirmaciones en una sola pregunta si se dejan claras.

Issue indicada: $ARGUMENTS

## Paso 1 · Situarse

- Comprueba `gh auth status` (si falla, ver "Herramientas necesarias" en `CLAUDE.md`).
- Saca el número de la issue del argumento o, si no hay, del nombre de la rama actual (`git branch --show-current`, formato `issue-<n>-...`).
  Si no se puede deducir, pregunta.
- Si estás en `develop` o `main` con cambios, **para**: explica que el trabajo debería estar en una rama de issue y propón crearla
  (`git switch -c issue-<n>-<resumen>`; los cambios sin commit se mueven con ella).
- Lee la issue: `gh issue view <n>`.

## Paso 2 · Revisar el trabajo

1. `git status` y `git diff develop...HEAD` + `git diff` (lo ya guardado en commits y lo pendiente).
2. Revisa cada **criterio de aceptación** de la issue y márcalo ✅ / ❌ con una frase de por qué.
3. Busca cosas que no deberían subirse: archivos temporales, URLs reales de Firebase, claves, `console.log` de depuración.
4. Si hay algún ❌ o algo dudoso, explícalo y pregunta si se arregla ahora (vuelve a `/trabajar-issue <n>`) o se cierra igualmente
   dejando lo pendiente en una issue nueva.
5. Si hay cambios de código, haz una prueba rápida en el navegador (ver "Cómo probar la app" en `CLAUDE.md`).

## Paso 3 · Proponer los commits

Agrupa los cambios pendientes en commits lógicos (normalmente 1–3). Para cada uno enseña:

```
Commit 1: feat: añadir botón para duplicar semana (#<n>)
  Archivos: js/app/04-calendario.js, css/styles.css
  Qué guarda: <una frase sencilla>
```

Formato de mensaje: ver "Mensajes de commit" en `CLAUDE.md`. Explica qué es un commit la primera vez
(una "foto" guardada de los cambios, con una descripción, a la que siempre se puede volver).

Pregunta si le parecen bien. Tras el sí, haz los commits añadiendo solo los archivos de cada uno (`git add <archivos>`, nunca `git add -A` a ciegas).

## Paso 4 · Subir y abrir la pull request

Con confirmación:

1. `git push -u origin <rama>` (sube la rama a GitHub).
2. Crea la pull request hacia `develop` con el cuerpo en un archivo del scratchpad de la sesión:
   `gh pr create --base develop --title "<título de la issue> (#<n>)" --body-file <archivo>`

   Cuerpo:
   ```markdown
   Relacionada con #<n>

   ## Qué cambia en la app
   - ...

   ## Cómo probarlo
   1. ...

   ## Criterios de aceptación
   - [x] ...
   ```
3. Enseña el enlace de la pull request y explica qué es (una petición para meter los cambios de la rama en `develop`,
   donde se pueden revisar antes).

## Paso 5 · Fusionar y cerrar

Pregunta si quiere fusionarla ya o revisarla antes en GitHub. Si dice que sí:

1. `gh pr merge <número-pr> --squash --delete-branch` (junta todos los commits en uno dentro de `develop` y borra la rama en GitHub).
2. Cierra la issue, porque al fusionar en `develop` GitHub no lo hace solo:
   `gh issue close <n> --comment "Resuelta en #<número-pr>, ya en develop."`
3. Vuelve a dejar el ordenador listo: `git switch develop`, `git pull`, y borra la rama local si sigue existiendo (`git branch -d <rama>`).

Si prefiere revisarla antes, termina diciendo que, cuando la haya fusionado en GitHub, vuelva a lanzar `/cerrar-issue <n>` para cerrar la issue y limpiar.

## Paso 6 · Resumen

Resume en 2–3 líneas: commits hechos, enlace de la pull request, estado de la issue.
Si en `develop` ya se han acumulado cambios probados que aún no están en `main`, menciónalo: el siguiente paso sería una pull request `develop` → `main`.
