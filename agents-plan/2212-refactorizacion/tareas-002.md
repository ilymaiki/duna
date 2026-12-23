---
description: Fase 2. _variables.scss por secciones, paleta, temas, tokens, vendor y motion.
---

# Fase 2 · Base

Deja las escalas completas funcionando en toda la app, sin cambiar todavía dónde vive cada estilo.

- [✅] Reescribir `src/styles/s01_utilities/_variables.scss` con las escalas de [escalas.md](tareas/escalas.md) y
  la paleta de [paleta.md](tareas/paleta.md), en este orden: paleta, temas, tipografía, espacios, tamaños,
  bordes y radios, sombras, opacidad y tintes, movimiento, capas y breakpoints. Los temas guardan la gama y el
  tono (`background: (sand, 7)`), no el hexadecimal. Sin comentarios. En la misma tarea, para que siempre
  compile:
  - `s03_base/_system-tokens.scss` emite `--dn-sys-color-<gama>-<tono>` y, por tema, cada función como `var()`
    de su tono; y el resto de escalas con un solo mixin que recorra nombre y mapa, en vez de un bucle copiado
    por escala.
  - Sustituir de una sola pasada los tokens viejos en todos los `.scss`, `.ts`, `.html` y specs de `src/`. En
    `home.ts:36-37`, `--dn-sys-duration-dialog` pasa a `--dn-sys-duration-6`.
  - Está hecho si compila, los tests pasan y todo `--dn-sys-*` usado en `src/` está declarado (comprobarlo con un
    script que compare usados y emitidos, contando los que se forman en `color.ts`).
- [✅] Sustituir en los `.scss` de `src/app` y en `_reset.scss` los valores escritos a mano por su escala, según
  «Valores escritos a mano» de [escalas.md](tareas/escalas.md). Está hecho si no queda ningún `rem` en `src/` ni
  más hexadecimales fuera de `_variables.scss` que los del arcoíris de `color-picker`, el `theme-color` de
  `index.html` y el color inicial de `color-picker.ts`.
- [✅] Renombrar `s02_vendor/_cdk-drag-drop.scss` a `_drag-and-drop.scss` y actualizar su `@forward`.
- [✅] Reordenar `s03_base/_motion.scss` en este orden: `@keyframes`, transición entre páginas, bienvenida, cambio
  de tema y reducir animaciones. Lo último está escrito dos veces (`:root.reduce-motion` y
  `prefers-reduced-motion`): pasa a un mixin en `_mixins.scss`, y las duraciones `kept` no se anulan. Los
  `@keyframes` de `home.scss` y `settings.scss` que sirvan a más de un sitio se mueven aquí con prefijo `dn-`;
  los de un único componente se quedan con él.
- [✅] Comprobar la fase como dice [comprobacion.md](tareas/comprobacion.md) y guardarlo en `02-base/`. Mirar con
  atención espacios y tamaños (una sustitución doble se nota ahí), el cambio de tema y el arrastre.
