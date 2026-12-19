---
name: crear-issue
description: Convierte una idea, fallo o tarea del proyecto en una issue de GitHub bien redactada (título, contexto, criterios de aceptación y etiquetas), la enseña para revisión y la crea con gh. Úsala cuando el usuario quiera apuntar, registrar o crear una issue, un bug, una mejora o una idea nueva para la app.
argument-hint: <descripción de la idea o del fallo>
---

# Crear una issue en GitHub

El usuario es principiante: habla en castellano, sin jerga, y no crees nada en GitHub sin que haya dado el visto bueno al borrador.

Idea recibida: $ARGUMENTS

## Paso 0 · Comprobar herramientas

Ejecuta `gh auth status`. Si `gh` no existe o no hay sesión iniciada, para y explica cómo instalarlo
(ver "Herramientas necesarias" en `CLAUDE.md`). No sigas sin `gh`.

## Paso 1 · Entender la idea

- Si no se ha dado ninguna idea, pregunta qué quiere apuntar.
- Si la idea es ambigua, haz **como mucho 3 preguntas** cortas (con opciones cuando se pueda). Si se entiende, no preguntes.
- Busca duplicados: `gh issue list --state all --search "<palabras clave>" --limit 10`.
  Si hay una parecida, enséñala y pregunta si prefiere comentar en esa en vez de crear otra.
- Echa un vistazo al código relacionado (`js/app/*.js`, `index.html`, `css/styles.css`) para poder añadir notas técnicas útiles.

## Paso 2 · Redactar el borrador

Clasifica la issue y elige etiquetas (puede llevar varias):

| Etiqueta | Cuándo | Color |
|---|---|---|
| `bug` | Algo que funcionaba mal o no funciona | `d73a4a` |
| `mejora` | Cambiar algo que ya existe | `a2eeef` |
| `nueva-funcion` | Algo que la app no hace todavía | `0e8a16` |
| `tecnico` | Orden interno, rendimiento, herramientas | `5319e7` |
| `seguridad` | Datos, permisos, Firebase | `b60205` |
| `play-store` | Necesario para publicar en Google Play | `fbca04` |

Título: corto, en castellano, empezando por un verbo o describiendo el fallo (p. ej. "Permitir duplicar una semana del calendario").

Cuerpo (Markdown):

```markdown
## Qué pasa / qué queremos
<explicación sencilla, desde el punto de vista de quien usa la app>

## Criterios de aceptación
- [ ] <comprobación concreta que se pueda probar en el móvil>
- [ ] ...

## Notas técnicas
<archivos y funciones probablemente afectados; riesgos. Omite la sección si no aporta>

## Fuera de alcance
<lo que NO se hará en esta issue, si ayuda a acotarla; si no, omite la sección>
```

Para un `bug`, añade antes de los criterios una sección **Cómo reproducirlo** con pasos numerados y qué se esperaba frente a qué pasa.

## Paso 3 · Revisión

Enseña el borrador completo (título, etiquetas y cuerpo) y pregunta si lo crea así o quiere cambiar algo.
No sigas hasta tener un "sí" claro.

## Paso 4 · Crear

1. Asegura que existen las etiquetas usadas: `gh label create <nombre> --color <color> --force` (no pasa nada si ya existen).
2. Guarda el cuerpo en un archivo temporal dentro del directorio scratchpad de la sesión (nunca dentro del repositorio)
   y crea la issue con `gh issue create --title "<título>" --body-file <archivo> --label <etiqueta1> --label <etiqueta2>`.
3. Enseña el número y el enlace de la issue.
4. Termina sugiriendo el siguiente paso: `/trabajar-issue <número>`.
