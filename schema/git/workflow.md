# Cómo se hace un cambio

Una **tarea** es una unidad de trabajo: una pantalla, una función o un arreglo. No hay versiones ni plan
cerrado: se programa por pasos y se adapta sobre la marcha. Aun así, el orden es siempre este:

```text
1. Entender ──▶ 2. Decidir ──▶ 3. Implementar ──▶ 4. Documentar
   wiki / raw      con el usuario   código + tests      wiki
```

## 1. Entender

- Lee lo que dice la wiki ([read.md](../read.md)).
- Si no lo cubre, busca en `raw/idea-deprecated.md` (la idea original; parte ya no vale).
- Lista las dudas que no resuelva ninguna fuente y **pregúntalas antes de seguir**.

## 2. Decidir

- Si la tarea toca algo no decidido (estructura de carpetas, colores, navegación, recurrentes…), propón y
  espera aprobación. Lo decidido se apunta en «Decisiones» de la wiki.
- Una dependencia nueva se pregunta siempre.

## 3. Implementar

- En `develop` ([git.md](git.md)).
- Sigue las reglas de `schema/frontend/`.
- Escribe los tests de la lógica. `npm run build` y `npx ng test --watch=false` tienen que pasar.

## 4. Documentar

Según [update.md](../update.md), «Tras un cambio de código»: página de la feature, `overview.md` si
cambia algo global, `wiki/index.md` y `wiki/log.md`.

La tarea está terminada cuando los tests pasan y la wiki describe lo que hace el código. El commit se
hace cuando el usuario lo pida.
