---
description: Fase 6. Features con pages, components y logic, greeting fusionado, sin comentarios y revisión final.
---

# Fase 6 · Features

Deja cada feature ordenada igual y el código cumpliendo el schema entero.

Cada feature tiene solo las carpetas que necesita:

- `pages/<pagina>/`: lo que carga `app.routes.ts`.
- `components/<componente>/`: el componente y la lógica que solo usa él.
- `logic/`: funciones y servicios que usan varias piezas de la feature.

Se mueve con `git mv`, con los specs, y se actualizan los imports y `app.routes.ts`. Si un fichero ya no existe o
ha cambiado en las fases 4 y 5, se aplica la misma regla a lo que haya quedado.

- [✅] `history`: `bars` a `components/bar-chart/`, `breakdown` a `category-breakdown/`, `day-groups` a `day-list/`
  si solo lo usa la lista (`bars.ts` y `history.ts` también lo importan hoy: si sigue así, a `logic/`),
  `history-categories` a `category-chips/`, y `history-query` y `period-nav` a `logic/`. Sacar de `history.ts` el
  filtrado repetido (`listExpenses` y `totalLabel`, `groups` y `scopedExpenses`) a una función pura con test.
- [✅] `home`: fusionar `greeting-easter-eggs.ts` en `logic/greeting.ts`, con las mismas frases y nombres;
  `shortcut-options` va junto a `shortcut-add`, y `shortcut-cards` y lo que quede del resumen, junto a quien lo
  use o a `logic/`. Mover `category-card` a `categories/components/`.
- [✅] `categories`: páginas a `pages/`; `color-picker`, `icon-picker`, `category-card` y los de la fase 4 en
  `components/`. `category-groups` va a `logic/`, porque lo usan el listado y las archivadas; `category-sort` y
  `category-list-view` se quedan con el listado. El cálculo de las filas de `category-list.ts` pasa a función
  pura con test.
- [✅] `expenses`: páginas a `pages/`; `expense-row` y `category-picker` en `components/`. La validación y los
  avisos se quedan junto al formulario.
- [✅] `settings`, `welcome` y `not-found`: misma estructura. Los guards de `welcome` van a `logic/`. Las opciones
  y comprobaciones puras de `settings.ts` salen a su fichero, con test. `not-found` lo cargan otras páginas
  cuando un id no existe: como nunca se importa una página ajena, su contenido pasa a un componente que usan la
  página 404 y las demás.
- [✅] Quitar todos los comentarios de los `.ts`, `.scss` y `.html` de `src/`. Si uno explica un porqué que no se ve
  en el código, aclararlo con un nombre mejor y pasar la explicación al resumen de la fase, para llevarla a la
  wiki. No tocar las URL ni las directivas que necesite el compilador.
- [✅] Revisión final: pasar la «Lista de revisión» de `schema/frontend/recipes.md` y arreglar lo que salga.
  Comprobar la tabla de imports de `arch.md`, que no hay ficheros sueltos en la raíz de ninguna feature ni
  ficheros sin uso, y que el árbol de `arch.md` es el real. Si al aplicar el plan alguna regla ha resultado
  distinta, corregirla en `schema/frontend/` y en `/home/nitu/Documentos/Wiki/Frontend.md`, y decirlo en el
  resumen.
- [✅] Comprobar la fase como dice [comprobacion.md](tareas/comprobacion.md), comparar también con `00-partida/` y
  guardarlo en `06-features/`, con una lista de lo que conviene que el usuario mire en el móvil.
