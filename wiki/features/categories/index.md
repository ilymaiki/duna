---
description: "Categorías: listado de activas y archivadas, detalle con el resumen, los 3 últimos gastos del mes (pulsables, abren el gasto) con enlace al Historial cuando la categoría tiene gastos, y acciones para editar, archivar, desarchivar, borrar y añadir gasto, y formulario de crear y editar (nombre, descripción, icono, color, límite del mes e interruptor de acceso directo)."
---

# Categorías

Pestaña Categorías, en `src/app/features/categories/`. Lee y escribe con `DataStore` (ver
[data](../data/index.md)). La lógica de negocio está en `schema/logic.md`. Desde
[Inicio](../home/index.md#accesos-directos) se llega al detalle pulsando un acceso directo y se crea una
categoría con «Créala».

## Rutas

Todas cuelgan de la ruta padre con `requireWelcome` y cargan con `loadComponent`.

| Ruta                    | Página           | `title`            |
| ----------------------- | ---------------- | ------------------ |
| `/categories`           | `CategoryList`   | Categorías         |
| `/categories/new`       | `CategoryForm`   | Nueva categoría    |
| `/categories/:id`       | `CategoryDetail` | Categoría          |
| `/categories/:id/edit`  | `CategoryForm`   | Editar categoría   |

Un `:id` que no existe muestra la página 404 (`NotFound`) en el detalle y en la edición. La barra inferior
marca Categorías en todas las rutas hijas.

## Listado

`CategoryList`. `<main>` con el título «Categorías» y el botón «Nueva categoría» (`primary`, icono `add`).

- `groupCategories(categories, shortcuts)` (`category-groups.ts`, con test) reparte las filas en `active`
  (orden del JSON) y `archived`, y marca cuáles tienen acceso directo.
- Secciones «Activas» y «Archivadas» (solo si hay). Sin activas: «No hay categorías activas».
- Si el nombre y el importe de una fila no caben juntos, el importe pasa debajo del nombre.
- Cada fila es un enlace al detalle: icono en el color de la categoría, nombre y, si tiene acceso directo,
  la etiqueta «Acceso directo» en `text-secondary`. Lo gastado del mes (`&__spent`) va con la fuente de
  títulos (`display`).
- «Ordenar por»: botón con el criterio actual que despliega justo debajo un menú pequeño (no un modal) con
  las opciones (la elegida lleva `check` y el color `accent`). Se anima con `duration-switch`, se cierra al
  elegir, al tocar fuera o con Escape, y queda por encima de la lista (`layer-dropdown`). Sustituye al
  `<select>` nativo.
- Las activas van de 5 en 5, con anterior, siguiente y «n / total». Al cambiar de página se **deslizan** de
  lado (`duration-switch`, `easing-standard`), como los chips del Historial. La página y el orden elegidos se
  conservan mientras la app está abierta (`CategoryListView`, `category-list-view.ts`): al cerrar un modal o
  volver de otra pestaña siguen igual.
- `loading`: solo el título y el botón. `error`: «No se han podido leer los datos».

## Detalle

`CategoryDetail`.

- Las rutas de modal (`categories/new`, `categories/:id`, `categories/:id/edit`) cuelgan de `ModalLayout`
  (`shared/modal-layout/`), que pinta debajo la **página desde la que se abrió** (Inicio, listado o
  archivadas; la recuerda `BackgroundPage` al acabar cada navegación que no sea de modal) y encima el
  `<router-outlet>` del diálogo. Así, al abrir el detalle la página de atrás se va oscureciendo con el fondo
  del diálogo y, al cerrarlo, se va revelando, igual que con el modal de «Añadir» de Inicio. Si se entra
  por enlace directo no hay página debajo.
- **Cruce entre modales:** «Editar» (y volver con cerrar) no cierra un modal y luego abre el otro. El modal
  que sale se clona (`dialog-ghost.ts`), se queda encima desvaneciéndose (`dialog--ghost`) mientras el
  nuevo entra con el mismo tiempo (`duration-handoff`), y el fondo oscuro se mantiene. `OpenDialogs` guarda
  el clon (`holdGhost`/`takeGhost`) hasta que abre el siguiente diálogo.
- Se abre como un `dn-dialog` «Categoría» siempre abierto sobre la ruta; cerrarlo (X, Esc, clic fuera o el
  atrás de Android) llama a `GoBack.go()` cuando acaba la animación de salida. Ya no es `tall`: el modal
  crece con el contenido y, con 3 gastos o más, puede superar la pantalla y hacer scroll entero (no hay
  scroll interno). Fijar, Archivar, Desarchivar y Borrar usan `dnButton` `outline` (con reborde). Los diálogos de confirmación son hermanos del principal.
- Acciones en rejilla de 2 columnas. En una predeterminada (no se borra) «Editar» ocupa las dos columnas
  arriba y debajo van «Quitar de fijadas»/«Fijar» y «Archivar». En una personalizada archivada «Borrar»
  ocupa las dos columnas debajo de «Editar» y «Desarchivar».
- Icono en su color, nombre (Roboto Serif), etiqueta «Archivada» si lo está y descripción si la hay.
- El resumen del mes con `dn-category-card` (gastado, límite, lo que queda), también si está archivada.
- «Gastos del mes»: cada gasto es una [fila de gasto](../expenses/index.md#fila-de-gasto) (`dn-expense-row`,
  sin el nombre de la categoría) con título, fecha (`expenseDateLabel`, `es-ES`, día y mes) e importe, del
  más reciente al más antiguo. Pulsarla abre el modal «Gasto» (`/expenses/:id`, ver
  [Gastos](../expenses/index.md#detalle-de-un-gasto)) y al cerrarlo se vuelve a este detalle. Solo
  salen los 3 más recientes (`VISIBLE_EXPENSES`). Si la categoría tiene algún gasto en cualquier mes
  (`hasHistory`), la lista acaba con la fila «Ver historial» (con chevron), que enlaza a
  [`/history?category=<id>`](../history/index.md). Sin gastos este mes: «Aún no hay gastos este mes» (y la
  fila «Ver historial» si tiene gastos de otros meses). Sin ningún gasto no sale ni la fila.
  A la derecha del título, si la categoría **no** está archivada, un botón «Añadir gasto» (`dnButton`
  `icon`, icono `add`) que abre [Añadir gasto](../expenses/index.md) en `/expenses/new?category=<id>`: sale
  con esa categoría marcada y, al añadir, se vuelve al detalle.
- Botón «Editar» → `/categories/:id/edit`.
- Si está activa, botón «Archivar» (`text`). Si tiene acceso directo en `shortcuts`, abre un `dn-dialog`
  «¿Archivar <nombre>?» con «Saldrá de tus accesos directos.» y los botones «Archivar» (`primary`) y
  «Cancelar» (`text`); si no, archiva directamente. Si está archivada, botón «Desarchivar» (`text`) sin
  confirmación.
- Botón «Borrar» (`text`, icono `delete`) solo si `canDeleteCategory`: personalizada y sin gastos. Abre
  un `dn-dialog` «¿Borrar <nombre>?» con «Esta acción no se puede deshacer.» y los botones «Borrar»
  (`danger`) y «Cancelar» (`text`). Al confirmar, navega a `/categories` sustituyendo la entrada del
  historial (`replaceUrl`).
- Mientras se guarda, los botones de acción salen desactivados. Si archivar o desarchivar falla:
  «No se ha podido guardar». Si falla el borrado: «No se ha podido borrar» y se queda en el detalle.
- `loading`: solo «Volver». `error`: «No se han podido leer los datos».

Funciones puras en `features/home/month-summary.ts` (con test): `summarizeCategory(data, id, month)` →
`CategorySummary` de esa categoría (o `null`), y `categoryMonthExpenses(data, id, month)` → sus gastos del
mes. Comparten con `summarizeMonth` el cálculo interno (`summarizeOne`, `expensesOfMonth`).

## Formulario

`CategoryForm`, para crear y editar (en edición se distingue por el parámetro `:id`). Formulario nativo con
borrador en signals, como [Ajustes](../settings/index.md). Arriba, «Volver» y el título «Nueva categoría» o
«Editar categoría». Los valores que no se han tocado salen de la categoría (o de los valores por defecto).

| Campo                    | Control                                  | Reglas y textos                                                                 |
| ------------------------ | ---------------------------------------- | ------------------------------------------------------------------------------- |
| Nombre                   | `input dnField`                          | Obligatorio. «Escribe un nombre», «Máximo 12 caracteres» (contador `n/12`), «Ya existe una categoría con ese nombre» |
| Descripción              | `textarea dnField`                       | Opcional, máximo 50 (`n/50`)                                                                      |
| Icono                    | `dn-icon-picker`                         | Nueva: `other`                                                                  |
| Color                    | `dn-color-picker`                        | Nueva: `firstFreeColor`                                                         |
| Límite del mes           | `input dnField`, `inputmode="decimal"`   | Símbolo de la divisa a la derecha (`currencySymbol`), placeholder «Sin límite». Error «Importe no válido» |
| Añadir a accesos directos| `dnSwitch`                               | Solo al crear y sin `?from=home`. Apagado. Con 5, desactivado y «Ya tienes 5 accesos directos» |

- `validateCategoryForm(values, categories, exceptId?)` (`category-form-validation.ts`, con test): nombre
  limpio (espacios recortados y juntos), longitud en caracteres, nombre repetido (`isCategoryNameTaken`,
  sin contar la propia) e importe (`parseAmountInput`; vacío = sin límite). Los errores solo se ven tras
  intentar guardar.
- Al editar, el límite se rellena con `formatAmountInput` del límite que manda este mes. Vaciarlo guarda
  «sin límite desde este mes» (ver [data](../data/index.md)).
- «Guardar» (`primary`) llama a `createCategory` o `updateCategory`; «Cancelar» (`text`) y «Volver» hacen
  lo mismo que el botón atrás. Fallo al guardar: «No se ha podido guardar».
- `?name=` en la URL rellena el nombre. Con `?from=home` (flujo «Créala» de Inicio) no hay interruptor,
  se crea sin acceso directo (`createCategory(input, { addShortcut: false })`) y un segundo modal
  «¿Fijar categoría?» pregunta Sí (la fija y navega a `/?edit=1`) o No (navega a `/?edit=1&add=1`). «Cancelar», «Volver» y el atrás de Android no crean nada y navegan a
  `/?edit=1&add=1`: Inicio en edición con el modal de añadir abierto (ver [Inicio](../home/index.md#accesos-directos)).
- Tras **crear** (sin `from=home`): detalle de la nueva, sustituyendo la entrada del formulario en el historial
  (`replaceUrl`); atrás vuelve al listado. Tras **editar**: atrás; si no hay navegación previa, al detalle.
- `loading`: solo la cabecera. `error`: «No se han podido leer los datos».

### Selectores de icono y de color

Componentes `dn-icon-picker` y `dn-color-picker`, con `value` y `valueChange`. Son un `radiogroup` de
radios nativos con `aria-label` en español.

- Icono: los 12 de `CATEGORY_ICONS` (Hogar, Comida, Transporte, Ocio, Salud, Compras, Ropa, Educación,
  Viajes, Regalos, Mascotas, Otros), en 6 columnas y 2 filas. El icono se pinta con el color elegido (entrada `color`).
- Color: los 11 `category-n` (`aria-label` «Color n», repetibles) y un botón «+» (personalizado). El «+»
  despliega, con animación de altura (`duration-switch`), un panel propio: área de saturación y brillo,
  barra de matiz y el hex (`hexToHsv`/`hsvToHex` en `data/values/color.ts`, con test). Sin el selector de Android.
- Junto a las etiquetas de Nombre y Descripción va el contador de caracteres (los campos obligatorios no llevan `*`). La descripción no se puede redimensionar.
- Sin etiqueta visible «Icono» ni «Color» (el `radiogroup` ya lleva `aria-label`) para ganar altura.
- Zona táctil `size-touch`; el seleccionado lleva un anillo `accent`. Estilos en
  [design-system](../../design-system.md).

## Decisiones

- **2026-12-22** · La página y el orden del listado se guardan en un servicio (`CategoryListView`), no en el componente ni en la URL.
  *Por qué:* abrir un modal vuelve a crear el listado y se volvía a la página 1.
- **2026-12-20** · El formulario cabe en el alto de un móvil sin scroll (~680 px de 760): nombre y límite en la misma fila, iconos y colores en 2 filas, descripción baja y «Cancelar»/«Guardar» en una fila. Los selectores usan 6 columnas (caben 6×48 px en 332 px), así que se mantienen los 12 iconos y 12 colores.
  *Por qué:* el usuario no quiere que baje (probado en un Nothing 3a) ni que sobren huecos.

- **2026-12-19** · El formulario de categoría es una pantalla con ruta (`/categories/new`, `/categories/:id/edit`), no un modal.
  *Por qué:* encaja con el botón atrás y el `title` de cada ruta, y el flujo «Créala» desde Inicio puede volver con un parámetro.
- **2026-12-19** · Tras crear una categoría se va a su detalle sustituyendo la entrada del formulario; tras editar se vuelve atrás.
  *Por qué:* el usuario ve lo creado al momento y, con `replaceUrl`, atrás no reabre el formulario.
- **2026-12-19** · El listado marca con «Acceso directo» (texto en `text-secondary`) las filas que lo tienen.
  *Por qué:* el usuario lo prefirió a no marcar nada; se ve sin depender del color.

- **2026-12-20** · La lista «Gastos del mes» del detalle se limita a 3 gastos y la fila «Ver historial» (→ `/history?category=<id>`) sale si la categoría tiene algún gasto en cualquier mes, no solo si hay más de 3 este mes; el detalle ya no es `tall`. Se descartó la lista con scroll interno.
  *Por qué:* el scroll dentro del modal quedaba feo; el listado completo es cosa del Historial, y se llega a él aunque los gastos sean de otros meses.
