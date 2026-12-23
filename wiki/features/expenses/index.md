---
description: "Gastos: «Añadir gasto» como modal con ruta (título, importe, categoría en chips de las fijadas más «Más» con modal paginado, fecha con «Hoy», «Ayer» y calendario propio, y descripción opcional), su validación y entradas, el detalle de un gasto con editar (mismo formulario, con aviso si cambia un mes anterior) y borrar con confirmación, y la fila de gasto compartida."
---

# Gastos

Pantallas de un gasto, en `src/app/features/expenses/`: «Añadir gasto» y «Editar gasto» (`pages/expense-form/`, el
mismo formulario) y el detalle del gasto (`pages/expense-detail/`). En `components/` están la fila de gasto
compartida (`expense-row/`), el selector de categoría y el importe del detalle.
Escriben con `DataStore.addExpense`, `updateExpense` y `deleteExpense` (ver [data](../data/index.md)). Las
reglas de negocio de los gastos están en `schema/logic.md`. El listado de todos los gastos es el
[Historial](../history/index.md), desde el que se abre el detalle.

## Ruta y entradas

| Ruta                 | Página          | `title`      |
| -------------------- | --------------- | ------------ |
| `/expenses/new`      | `ExpenseForm`   | Añadir gasto |
| `/expenses/:id`      | `ExpenseDetail` | Gasto        |
| `/expenses/:id/edit` | `ExpenseForm`   | Editar gasto |

Las tres son modales con ruta: cuelgan de `ModalLayout` (ver [Categorías](../categories/index.md#detalle)),
con `canDeactivate: [leaveDialogs]`, y `isDialogUrl` las reconoce (con o sin query). La página de debajo se
oscurece y, al cerrar, se vuelve a ella; la pestaña marcada es la de esa página (ver
[Inicio](../home/index.md)). Un `:id` que no existe muestra el contenido de la 404 (`dn-not-found-message`)
en el detalle y en la edición.

«Añadir gasto» tiene dos entradas:

- El «+» de la barra inferior: sin categoría marcada.
- El botón «Añadir gasto» del [detalle de una categoría](../categories/index.md#detalle) activa: abre el
  modal con `?category=<id>`. Si el id no existe o está archivada, se ignora.

## Formulario

`ExpenseForm`: un `dn-dialog` «Añadir gasto» (o «Editar gasto», ver [Editar](#editar-un-gasto)) siempre abierto sobre la ruta (sin `tall`, con `anchorTop`: queda anclado arriba, ver [ADR](#decisiones)). Borrador en
signals, como el formulario de categoría. Campos, en este orden:

| Campo       | Control                                                         | Reglas y textos                                                                                   |
| ----------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Título      | `input dnField`, placeholder con un ejemplo que cambia cada vez que se abre («Ej. Café», «Ej. Cine»…) | «Escribe un título», «Máximo 25 caracteres» (contador `n/25`)                                                       |
| Importe     | `input dnField`, `inputmode="decimal"`, sin foco al abrir (el teclado no sale hasta que se toca el campo), placeholder `0,00` | Más grande que el resto, con la fuente de títulos (`display`), igual que el símbolo de la divisa a su derecha. «Escribe un importe», «Importe no válido» (no número o 0) |
| Categoría     | `radiogroup` de chips (radios nativos ocultos) con icono en su color y nombre, más la celda «Más» | Solo las **fijadas** (`shortcuts`, máx. 5) que sigan activas, en una rejilla de 2 columnas. «Más» abre el [selector](#selector-de-categoría). «Elige una categoría» |
| Fecha       | Botones «Hoy» y «Ayer» y un botón con icono `calendar` y la fecha corta («20 dic 2026») | Por defecto, hoy (se fija al abrir). El botón abre el [calendario](#calendario). «Fecha no válida», «La fecha no puede ser posterior a hoy» |
| Descripción            | `textarea dnField`, 1 fila, placeholder «Opcional»              | «Máximo 50 caracteres» (contador `n/50`)                                                                           |

- `validateExpenseForm(values, categories, today)` (`pages/expense-form/expense-form-validation.ts`, con test): función pura
  que devuelve un error por campo, `valid` y, si es válido, el `ExpenseInput` para `addExpense` (importe en
  céntimos: `30,5` → 3050). Los errores solo se ven tras pulsar «Añadir».
- Chips (`c-choice` con `c-chip`): la elegida lleva un anillo `accent` (como los selectores de icono y color de Categorías); zona
  táctil `size-12`; icono arriba y nombre debajo. La rejilla es de 2 columnas (simétrica); con un número
  impar de celdas la última ocupa el ancho completo. «Más» es la última celda (icono `categories`). Si la
  categoría elegida (por «Más» o por `?category=`) no está fijada, sale su chip marcado antes de «Más».
- Fecha: tres `c-chip--inline`. «Hoy» y «Ayer» salen marcados (`aria-pressed`, anillo `accent`) cuando la fecha coincide; el botón
  del calendario, cuando es otra. `dayShortMonthYearLabel` ([data](../data/index.md#validación-y-conversión)) da la fecha corta.
- Botones: «Cancelar» (`text`) y «Añadir» (`primary`), desactivado mientras guarda o si los datos no están
  `ready`. Cerrar (X, fuera, Esc o atrás de Android) y «Cancelar» no guardan.
- Tras «Añadir» se cierra y se vuelve atrás con `goBack.go('/')`, sin aviso: el gasto ya se ve en la
  página de debajo. Desde el detalle se vuelve al detalle. Fallo al guardar: «No se ha podido guardar».
- `loading`: solo el diálogo con su cabecera. `error`: «No se han podido leer los datos».
- Altura: hay más espaciado entre campos y chips; se priorizó la comodidad sobre que quepa sin scroll, así
  que el modal puede hacer scroll en pantallas pequeñas.
- Estilos: sin `.scss`; se monta con [bloques, layouts y utilidades](../../design-system.md#bloques).

## Detalle de un gasto

`ExpenseDetail` (`pages/expense-detail/`, con test): un `dn-dialog` «Gasto» siempre abierto sobre la ruta, como el
[detalle de categoría](../categories/index.md#detalle); cerrarlo (X, Esc, fuera o atrás de Android) llama a
`GoBack.go()` al acabar la animación. El relevo con el formulario de edición es el de los demás modales.

- Contenido: importe grande (`formatMoney`, `dn-expense-amount`), título, categoría con su icono y color (y la
  etiqueta «Archivada» si lo está), fecha larga (`weekdayDayMonthYearLabel`:
  «lunes, 14 de diciembre de 2026») y la descripción si la hay.
- «Editar» (`outline`) lleva a `/expenses/:id/edit`. «Borrar» (`outline`, icono `delete`) abre un `dn-dialog`
  hermano «¿Borrar <título>?» con «Esta acción no se puede deshacer.» y los botones «Borrar» (`danger`) y
  «Cancelar» (`text`).
- Al confirmar se borra y se vuelve a la página de debajo (`GoBack`). Mientras guarda, los botones salen
  desactivados y el detalle conserva una copia del gasto: sin ella, al desaparecer de los datos mostraría la
  404 un instante antes de volver. Fallo: «No se ha podido borrar» y se queda.
- `loading`: solo el diálogo. `error`: «No se han podido leer los datos».

`dn-expense-amount` (`components/expense-amount/`, entrada `amount`) pinta el importe con la fuente `numeric`
sin partirlo: la letra baja desde `font-size-12` según su longitud y el ancho libre.

## Editar un gasto

Es `ExpenseForm` en la ruta `/expenses/:id/edit` (se distingue por el parámetro `:id`): el mismo formulario,
relleno con el gasto (importe con `formatAmountInput`), con título «Editar gasto» y botón «Guardar» en lugar
de «Añadir».

- La categoría archivada del gasto se puede conservar: `CategoryPicker` la ofrece (con la etiqueta
  «Archivada») además de las activas, y sale su chip marcado. No se ofrece ninguna otra archivada.
  `validateExpenseForm` recibe esa categoría como no archivada para darla por buena (ver
  [data](../data/index.md)).
- Guarda con `updateExpense`. Fallo: «No se ha podido guardar».
- Aviso: `editWarningMonths(originalDate, newDate, today, startDay)` (`pages/expense-form/edit-warning-months.ts`, con test)
  devuelve los meses de la app anteriores al actual que toca la edición (el de la fecha original y el de la
  nueva, ordenados y sin repetir). Si hay alguno, «Guardar» abre un `dn-dialog` «¿Guardar cambios?» con
  «Cambiará el total de noviembre 2026.» (o «Cambiará los totales de octubre 2026 y noviembre 2026.») y los
  botones «Guardar» (`primary`) y «Cancelar» (`text`). Si las dos fechas son del mes en curso (o posteriores),
  guarda sin avisar.
- Tras guardar se vuelve atrás (al detalle ya actualizado; sin navegación previa, a `/expenses/:id`).
  «Cancelar» y cerrar vuelven igual y no guardan.

## Fila de gasto

`dn-expense-row` (`components/expense-row/`, con test): una fila pulsable que enlaza a `/expenses/:id` y que comparten las
listas de gastos. Entradas: `expense`, `category` (da el icono y el color), `showCategory` (pone el nombre de
la categoría bajo el título) y `dateLabel` (opcional, bajo el título; si no llega, `dayMonthLabel`). Pinta el icono en su color, el título,
el subtítulo (`expenseRowSubtitle`: categoría y fecha separadas por « · ») y el importe con `formatMoney`
(fuente de títulos). Zona táctil `size-12` y `aria-label` con título, importe y fecha
(`expenseRowAriaLabel`). Con teclado se ve un anillo `accent` hacia dentro. La usan el [detalle de categoría](../categories/index.md#detalle) y el [Historial](../history/index.md#vista-días).

## Selector de categoría

`CategoryPicker` (`dn-category-picker`, `components/category-picker/`, con test): un `dn-dialog`
«Elegir categoría» **anidado** en el formulario (no es una ruta). Entradas `open`, `options` (las
categorías activas y, al editar, la archivada del gasto, que lleva la etiqueta «Archivada») y `selectedId`; salidas `closed` y `chosen`. Lleva un buscador («Buscar categoría», sin
tildes ni mayúsculas con `categoryNameKey`) y una lista paginada de 5 en 5 ([paginación](../../design-system.md#paginación-y-pulsación-larga)) con anterior,
siguiente y «n / total»; al cambiar de página se desliza de lado dentro de la tarjeta (`duration-4`); la
elegida lleva un `check`. Las insignias usan el fondo de `category-1` y el icono su color
([`c-icon-badge--shared-tint`](../../design-system.md#bloques)). Sin resultados: «No hay resultados»; sin categorías:
«No hay categorías». Al elegir, cierra y marca la categoría en el formulario.

## Calendario

Componente compartido `dn-date-picker` (`src/app/shared/date-picker/`, con test; ver
[design-system](../../design-system.md)). Sustituye al `<input type="date">` nativo de Android. Es un
diálogo anidado «Elegir fecha» (no es una ruta) con entradas `open`, `value` y `max` (aquí, hoy) y salidas
`closed` y `chosen`.

- Lunes primero (L M X J V S D), meses en español, y arranca en el mes de la fecha elegida.
- Los días posteriores a `max` salen desactivados; hoy lleva `aria-current` y el elegido `aria-pressed`.
- Botón «Hoy» y flechas de mes; «Mes siguiente» se desactiva en el mes de `max`.
- El modal mide siempre lo mismo: la rejilla reserva la fila de días de la semana y seis filas de semanas (`grid-template-rows`), y «Hoy» se oculta con `visibility` (con `inert`) en vez de quitarse.
- Usa `daysInMonth`, `firstWeekdayIndex`, `shiftMonth` y `monthYearLabel` ([data](../data/index.md)).

## Decisiones

- **2026-12-20** · «Añadir gasto» es un modal con ruta (`/expenses/new`) sobre `ModalLayout`, no una pantalla completa.
  *Por qué:* al cerrar se vuelve a la página de la que se vino, que ya muestra el gasto; reutiliza el mecanismo de los modales de categoría.
- **2026-12-20** · Desde el «+» no sale ninguna categoría marcada; desde el detalle, la de ese detalle (`?category=`).
  *Por qué:* marcar la del último gasto haría fácil guardar en la categoría equivocada sin darse cuenta.
- **2026-12-20** · La categoría se elige con chips de las **fijadas** (máx. 5) en una rejilla de 2 columnas más una celda «Más» que abre un modal con buscador y lista paginada de todas. Se descartaron mostrar todas en chips y `dn-select`.
  *Por qué:* un toque para las habituales sin saturar el formulario ni esconder el resto; el desplegable no muestra icono ni color.
- **2026-12-20** · Orden: título, importe, categoría, fecha («Hoy», «Ayer» o calendario) y, al final, descripción (con «Opcional» como placeholder). Se descartó importe primero (el orden anterior).
  *Por qué:* el título identifica el pago (de qué es) y conviene ponerlo siempre; el importe va justo después; categoría y fecha son toques; la descripción es opcional y queda al final.
- **2026-12-20** · Al abrir el modal no se enfoca ningún campo: el teclado no sale solo.
  *Por qué:* al pulsar «+» se quiere ver el formulario entero; el usuario elige qué rellenar primero.
- **2026-12-20** · El diálogo del formulario va anclado arriba (`anchorTop` de `dn-dialog`), a `space-8` (32 px) del borde más la zona segura, en vez de centrado.
  *Por qué:* con el teclado el viewport se encoge y un diálogo centrado «sube» aunque el importe no esté tapado; anclado arriba solo se recorta por abajo y hace scroll interno. Su `max-block-size` deja un hueco inferior de ~16 px (`--dialog-margin`) más la zona segura, para que no pegue con el borde de abajo.
- **2026-12-20** · `expenses/new` está en `MODAL_ROUTE_PATHS`, así que abrir o cerrar el formulario no hace View Transition (ver [rutas modales](../home/index.md#transiciones-entre-pantallas)).
  *Por qué:* en el móvil, al pulsar «+» el header se veía a medio cargar bajo el modal.
- **2026-12-20** · La fecha se elige con un calendario propio (`dn-date-picker`); se descartó el `<input type="date">` nativo.
  *Por qué:* el de Android no sigue la estética de Duna; uno propio la mantiene coherente.
- **2026-12-20** · El formulario prioriza la comodidad (más espaciado) sobre que quepa sin scroll.
  *Por qué:* con todo junto resultaba incómodo.
- **2026-12-20** · Los textos de ejemplo de la app no son de ningún país (como «Ej. Café»).
  *Por qué:* la app tiene un enfoque global.
- **2026-12-21** · Pulsar un gasto abre un modal de detalle con ruta (`/expenses/:id`) y desde él se edita (`/expenses/:id/edit`, el mismo formulario de añadir) o se borra; tras editar se vuelve al detalle.
  *Por qué:* con ruta, el atrás de Android y la vuelta tras editar funcionan igual que en categorías; el usuario prefirió ver el gasto antes de editarlo.
- **2026-12-21** · Borrar un gasto siempre pide confirmación; editarlo solo avisa si la fecha original o la nueva cae en un mes de la app anterior al actual.
  *Por qué:* `logic.md` pide aviso porque cambian totales cerrados; en el mes en curso sería ruido.
- **2026-12-21** · `expenses/:id` y `expenses/:id/edit` también están en `MODAL_ROUTE_PATHS`.
  *Por qué:* sin ellas, abrir el detalle desde el Historial o una categoría hacía View Transition: el header se pintaba sobre el fondo oscurecido, tarde y sin animación.
- **2026-12-23** · `expense-row` vive en `expenses` y lo importan otras features; no sube a `shared/`.
  *Por qué:* conoce los gastos.

## Pendiente

- Probar en el móvil físico (Android): que el importe no se mueve al salir el teclado y que Título y Descripción se alcanzan con él (si Android no redimensiona el viewport habría que `adjustResize` o `@capacitor/keyboard`, que necesita permiso del usuario); el atrás con diálogos anidados (selector de categoría y calendario), el teclado decimal y el calendario.
- Calendario: las celdas miden ~38 px de ancho por 48 de alto; revisar.
- No se muestra en el formulario lo que queda del límite de la categoría (por ahora).
