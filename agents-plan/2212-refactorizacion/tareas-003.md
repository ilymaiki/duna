---
description: Fase 3. Bloques c-, layouts l-, utilidades g-- y estilos de los componentes de shared.
---

# Fase 3 · Bloques

Deja creado el catálogo de piezas con el que la fase 4 monta las páginas. Las páginas siguen con su `.scss`.

Cada bloque sigue las recetas de `schema/frontend/`: un fichero, tokens de diseño, estado privado, propiedades,
elementos y modificadores. Antes de escribirlo, leer **todas** las copias actuales y recoger sus diferencias
como modificadores. Si una diferencia es de 1-2 px, se unifica al valor más usado.

- [✅] Crear en `s06_global/` `_g-spacing`, `_g-typography`, `_g-box` y `_g-color`, generadas con bucles sobre las
  escalas. Generar solo las familias que usarán las páginas (la fase 4 puede añadir más) y sin variantes
  responsivas, que hoy no usa nadie: el `styles.css` va en la carga inicial. Incluir `g--truncate` y
  `g--sr-only`, que son la excepción a «una sola propiedad»; anotarla en `styles.md`.
- [✅] Crear en `s05_layouts/` los que piden las pantallas: `l-page` (márgenes de página, `display: block`),
  `l-page-header` (título y acción) y `l-grid` (columnas), además de `l-flex`. Solo posición y tamaño.
- [✅] Crear los bloques de contenido en `s04_components/`: `c-card`, `c-icon-badge`, `c-heading`, `c-tag`,
  `c-message` (`--error`, `--hint`, `--empty`) y `c-progress` (`--success`, `--warning`, `--danger`). Copias de
  partida: `category-card`, `category-detail`, `category-list`, `expense-detail`, `category-breakdown`,
  `settings`, `home` y `welcome`.
- [✅] Crear los bloques interactivos: `c-list` y `c-row` (listas con separador y filas pulsables), `c-chip`,
  `c-choice` (el input invisible superpuesto de `expense-form`, `color-picker` e `icon-picker`), `c-menu` (de
  `select` y `category-list`), `c-pager`, `c-carousel`, `c-search`, `c-option-list` (de `category-picker` y
  `shortcut-add`), `c-form-field` y `c-actions`. Mantienen zona táctil de 48 px y foco visible.
- [✅] Pasar los componentes de `shared/` y `app.scss` al catálogo: quitar lo que ya da un bloque y los tokens que
  solo copian uno de sistema. El icono antes del texto de un botón pasa a ser parte de `.button`, con su
  elemento, para que las páginas no lo repitan. Cuidado con las clases que buscan `dialog.ts`,
  `open-dialogs.ts` y `dialog-ghost.ts`, y con los tokens de `.button` que las páginas cambian desde fuera.
- [✅] Pasar al catálogo los componentes de feature que ya existen y seguirán teniendo `.scss`: `category-card`,
  `shortcut-add`, `color-picker`, `icon-picker`, `category-picker`, `expense-row`, `bar-chart`,
  `category-breakdown`, `category-chips`, `day-list` y `view-switch`. Su `.scss` se queda solo con lo suyo.
- [✅] Comprobar la fase como dice [comprobacion.md](tareas/comprobacion.md) y guardarlo en `03-bloques/`. Además,
  ningún bloque creado queda sin uso, salvo los que esperan a una página de la fase 4: anotarlos en
  `resumen.md`.
