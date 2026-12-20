---
description: "Gastos: pantalla «Añadir gasto» como modal con ruta (título, importe, categoría en chips de las fijadas más «Más» con modal paginado, fecha con «Hoy», «Ayer» y calendario propio, y descripción opcional), su validación y las dos entradas (el «+» de la barra y el detalle de categoría)."
---

# Gastos

Pantalla «Añadir gasto», en `src/app/features/expenses/expense-form/`. Escribe con `DataStore.addExpense`
(ver [data](../data/index.md)). Las reglas de negocio de los gastos están en `schema/logic.md`. Editar,
borrar y listar gastos aún no existe.

## Ruta y entradas

| Ruta            | Página        | `title`      |
| --------------- | ------------- | ------------ |
| `/expenses/new` | `ExpenseForm` | Añadir gasto |

Es un modal con ruta: cuelga de `ModalLayout` (ver [Categorías](../categories/index.md#detalle)), con
`canDeactivate: [leaveDialogs]`, y `isDialogUrl` la reconoce (con o sin query). La página de debajo se
oscurece y, al cerrar, se vuelve a ella; la pestaña marcada es la de esa página (ver
[Inicio](../home/index.md)).

Hay dos entradas:

- El «+» de la barra inferior: sin categoría marcada.
- El botón «Añadir gasto» del [detalle de una categoría](../categories/index.md#detalle) activa: abre el
  modal con `?category=<id>`. Si el id no existe o está archivada, se ignora.

## Formulario

`ExpenseForm`: un `dn-dialog` «Añadir gasto» siempre abierto sobre la ruta (sin `tall`, con `anchorTop`: queda anclado arriba, ver [ADR](#decisiones)). Borrador en
signals, como el formulario de categoría. Campos, en este orden:

| Campo       | Control                                                         | Reglas y textos                                                                                   |
| ----------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Título `*`  | `input dnField`, placeholder «Ej. Café»                         | «Escribe un título», «Máximo 30 caracteres»                                                       |
| Importe `*` | `input dnField`, `inputmode="decimal"`, sin foco al abrir (el teclado no sale hasta que se toca el campo), placeholder `0,00` | Más grande que el resto, con la fuente de títulos (`display`), igual que el símbolo de la divisa a su derecha. «Escribe un importe», «Importe no válido» (no número o 0) |
| Categoría `*` | `radiogroup` de chips (radios nativos ocultos) con icono en su color y nombre, más la celda «Más» | Solo las **fijadas** (`shortcuts`, máx. 5) que sigan activas, en una rejilla de 2 columnas. «Más» abre el [selector](#selector-de-categoría). «Elige una categoría» |
| Fecha `*`   | Botones «Hoy» y «Ayer» y un botón con icono `calendar` y la fecha corta («20 dic 2026») | Por defecto, hoy (se fija al abrir). El botón abre el [calendario](#calendario). «Fecha no válida», «La fecha no puede ser posterior a hoy» |
| Descripción (opcional) | `textarea dnField`, 1 fila, placeholder «Opcional»              | «Máximo 200 caracteres»                                                                           |

- `validateExpenseForm(values, categories, today)` (`expense-form-validation.ts`, con test): función pura
  que devuelve un error por campo, `valid` y, si es válido, el `ExpenseInput` para `addExpense` (importe en
  céntimos: `30,5` → 3050). Los errores solo se ven tras pulsar «Añadir».
- Chips: la elegida lleva un anillo `accent` (como los selectores de icono y color de Categorías); zona
  táctil `size-touch`; icono arriba y nombre debajo. La rejilla es de 2 columnas (simétrica); con un número
  impar de celdas la última ocupa el ancho completo. «Más» es la última celda (icono `categories`). Si la
  categoría elegida (por «Más» o por `?category=`) no está fijada, sale su chip marcado antes de «Más».
- Fecha: «Hoy» y «Ayer» salen marcados (`aria-pressed`, anillo `accent`) cuando la fecha coincide; el botón
  del calendario, cuando es otra. `shortDateLabel` (`short-date-label.ts`, con test) da la fecha corta.
- Botones: «Cancelar» (`text`) y «Añadir» (`primary`), desactivado mientras guarda o si los datos no están
  `ready`. Cerrar (X, fuera, Esc o atrás de Android) y «Cancelar» no guardan.
- Tras «Añadir» se cierra y se vuelve atrás con `goBack.go('/')`, sin aviso: el gasto ya se ve en la
  página de debajo. Desde el detalle se vuelve al detalle. Fallo al guardar: «No se ha podido guardar».
- `loading`: solo el diálogo con su cabecera. `error`: «No se han podido leer los datos».
- Altura: hay más espaciado entre campos y chips; se priorizó la comodidad sobre que quepa sin scroll, así
  que el modal puede hacer scroll en pantallas pequeñas.
- Estilos: bloque BEM `.expense-form` sobre tokens `--dn-sys-*`.

## Selector de categoría

`CategoryPicker` (`dn-category-picker`, `features/expenses/category-picker/`, con test): un `dn-dialog`
«Elegir categoría» **anidado** en el formulario (no es una ruta). Entradas `open`, `options` (las
categorías activas) y `selectedId`; salidas `closed` y `chosen`. Lleva un buscador («Buscar categoría», sin
tildes ni mayúsculas con `categoryNameKey`) y una lista paginada de 5 en 5 (`PAGE_SIZE`) con anterior,
siguiente y «n / total»; la elegida lleva un `check`. Sin resultados: «No hay resultados»; sin categorías:
«No hay categorías». Al elegir, cierra y marca la categoría en el formulario.

## Calendario

Componente compartido `dn-date-picker` (`src/app/shared/date-picker/`, con test; ver
[design-system](../../design-system.md)). Sustituye al `<input type="date">` nativo de Android. Es un
diálogo anidado «Elegir fecha» (no es una ruta) con entradas `open`, `value` y `max` (aquí, hoy) y salidas
`closed` y `chosen`.

- Lunes primero (L M X J V S D), meses en español, y arranca en el mes de la fecha elegida.
- Los días posteriores a `max` salen desactivados; hoy lleva `aria-current` y el elegido `aria-pressed`.
- Botón «Hoy» y flechas de mes; «Mes siguiente» se desactiva en el mes de `max`.
- Usa `daysInMonth`, `firstWeekdayIndex` y `shiftMonth` ([data](../data/index.md)).

## Decisiones

- **2026-12-20** · «Añadir gasto» es un modal con ruta (`/expenses/new`) sobre `ModalLayout`, no una pantalla completa.
  *Por qué:* al cerrar se vuelve a la página de la que se vino, que ya muestra el gasto; reutiliza el mecanismo de los modales de categoría.
- **2026-12-20** · Desde el «+» no sale ninguna categoría marcada; desde el detalle, la de ese detalle (`?category=`).
  *Por qué:* marcar la del último gasto haría fácil guardar en la categoría equivocada sin darse cuenta.
- **2026-12-20** · La categoría se elige con chips de las **fijadas** (máx. 5) en una rejilla de 2 columnas más una celda «Más» que abre un modal con buscador y lista paginada de todas. Se descartaron mostrar todas en chips y `dn-select`.
  *Por qué:* un toque para las habituales sin saturar el formulario ni esconder el resto; el desplegable no muestra icono ni color.
- **2026-12-20** · Orden: título, importe, categoría, fecha («Hoy», «Ayer» o calendario) y, al final, descripción marcada «(opcional)». Se descartó importe primero (el orden anterior).
  *Por qué:* el título identifica el pago (de qué es) y conviene ponerlo siempre; el importe va justo después; categoría y fecha son toques; la descripción es opcional y queda al final.
- **2026-12-20** · Al abrir el modal no se enfoca ningún campo: el teclado no sale solo.
  *Por qué:* al pulsar «+» se quiere ver el formulario entero; el usuario elige qué rellenar primero.
- **2026-12-20** · El diálogo del formulario va anclado arriba (`anchorTop` de `dn-dialog`), a `space-6` (2 rem) del borde más la zona segura, en vez de centrado.
  *Por qué:* con el teclado el viewport se encoge y un diálogo centrado «sube» aunque el importe no esté tapado; anclado arriba solo se recorta por abajo y hace scroll interno. Su `max-block-size` deja un hueco inferior de ~16 px (`--dialog-margin`) más la zona segura, para que no pegue con el borde de abajo.
- **2026-12-20** · `expenses/new` está en `MODAL_ROUTE_PATHS`, así que abrir o cerrar el formulario no hace View Transition (ver [rutas modales](../home/index.md#transiciones-entre-pantallas)).
  *Por qué:* en el móvil, al pulsar «+» el header se veía a medio cargar bajo el modal.
- **2026-12-20** · La fecha se elige con un calendario propio (`dn-date-picker`); se descartó el `<input type="date">` nativo.
  *Por qué:* el de Android no sigue la estética de Duna; uno propio la mantiene coherente.
- **2026-12-20** · El formulario prioriza la comodidad (más espaciado) sobre que quepa sin scroll.
  *Por qué:* con todo junto resultaba incómodo.
- **2026-12-20** · Los textos de ejemplo de la app no son de ningún país (placeholder «Ej. Café»).
  *Por qué:* la app tiene un enfoque global.

## Pendiente

- Editar y borrar gastos, y un listado de todos los gastos del mes.
- Probar en el móvil físico (Android): que el importe no se mueve al salir el teclado y que Título y Descripción se alcanzan con él (si Android no redimensiona el viewport habría que `adjustResize` o `@capacitor/keyboard`, que necesita permiso del usuario); el atrás con diálogos anidados (selector de categoría y calendario), el teclado decimal y el calendario.
- Calendario: las celdas miden ~38 px de ancho por 48 de alto; revisar.
- No se muestra en el formulario lo que queda del límite de la categoría (por ahora).
