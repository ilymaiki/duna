---
description: Fase 4. Las páginas se montan con bloques, layouts y utilidades y pierden su .scss.
---

# Fase 4 · Páginas

Deja todas las páginas sin `.scss`. Cada una se monta con componentes, `c-`, `l-` y `g--`.

En todas las tareas:

- Lo que no cubra el catálogo y sea propio de una pantalla pasa a un componente Angular en
  `features/<feature>/components/<nombre>/`, con su `.scss`, `input()` y `output()`. Las páginas siguen en su
  carpeta actual hasta la fase 6.
- Al borrar el `.scss` se pierde su `:host { display: block }`: la página lleva
  `host: { class: 'l-page' }` o el equivalente.
- No se crea un componente solo para guardar estilos si basta un bloque. No se deja `style=""` ni `styles` en el
  `.ts`.
- Actualizar las clases que usan los specs, sin quitar comprobaciones.

- [✅] `home`: extraer el resumen del mes (`home__hero`, cifras, barra y leyenda) y la lista de fijadas (tarjetas,
  asa, quitar y animación de añadir y quitar). El saludo, los títulos y los mensajes usan el catálogo.
  `_reset.scss` depende de `.home` y `.home--editing` para bloquear el scroll: sustituirlo por un modificador
  de layout y comprobar que home sigue sin scroll cuando cabe. Al arrastrar, la vista previa sale fuera de su
  bloque.
- [✅] `category-list` y `category-archived` (comparten `.scss`): extraer la fila de categoría y el menú de orden.
  `category-list.ts:180` busca `.category-list__sort-wrap`. Comprobar paginación, selección con pulsación larga
  y borrado.
- [✅] `category-detail` y `category-form`.
- [✅] `expense-detail` y `expense-form`: los accesos de fecha y los chips de categoría usan `c-chip`. Quitar el
  selector `dn-expense-form`, porque las páginas no llevan, y ajustar su spec.
- [✅] `history` y `settings`: en ajustes, extraer el borrado de datos en pasos y los enlaces del autor.
- [✅] `welcome` y `not-found`: la ilustración del 404 pasa a su propio componente. La transición de la bienvenida
  a home sigue funcionando.
- [✅] Comprobar la fase como dice [comprobacion.md](tareas/comprobacion.md) y guardarlo en `04-paginas/`. Además:
  ninguna página de `app.routes.ts` tiene `styleUrl` ni `.scss`; ningún bloque del catálogo queda sin uso (si
  sobra, se borra); y los presupuestos de `angular.json` se cumplen sin subirlos.
