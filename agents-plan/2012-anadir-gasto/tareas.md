---
description: Pantalla «Añadir gasto» (el «+» de la barra y un botón en el detalle de categoría) como modal con ruta, con addExpense en DataStore y validación de gastos al cargar y al añadir, en dos fases.
---

# Añadir gasto

Hacer la pantalla «Añadir gasto»: un modal con ruta (`/expenses/new`) que se abre desde el «+» de la barra
inferior y desde el detalle de una categoría, y que guarda el gasto en el JSON local.

## Intención

DUNA sirve para registrar los gastos del mes, y hoy **no se puede registrar ningún gasto**: el «+» central
de la barra lleva a `/expenses/new`, que pinta la página 404, y `DataStore` no tiene ninguna mutación de
gastos. Inicio, el resumen del mes y el detalle de categoría ya saben mostrar gastos, pero no hay forma de
crearlos. Es la pantalla más importante de la app: sin ella, el resto no tiene datos.

Al acabar:

- Pulsar «+» abre un modal sobre la página en la que estás, con importe, categoría, título, fecha y
  descripción. «Añadir» lo guarda, el modal se cierra y vuelves a esa página, que ya muestra el gasto
  sumado.
- El detalle de una categoría activa tiene un botón «Añadir gasto» que abre el mismo modal con esa
  categoría ya elegida (el flujo de `schema/logic.md`).
- Los datos son más seguros: un gasto inválido no entra ni por el formulario ni por el JSON.

El formulario está pensado para rellenarse en segundos: el importe primero, con el foco y el teclado
decimal; la categoría con un toque; «Hoy» por defecto y «Ayer» a un toque.

## Contexto

Lo leído (wiki, `schema/` y código analizado con subagentes Sonnet):

- **Reglas de negocio** (`schema/logic.md`, «Gastos»): título obligatorio, importe > 0 con dos decimales
  como máximo, fecha obligatoria y no posterior a hoy (la del móvil), descripción opcional. Las categorías
  archivadas no salen en el formulario de gasto.
- **Modelo** (`src/app/data/models.ts:23-30, 57-59`): `StoredExpense { id, categoryId, title, amount: "30.50",
  date: "AAAA-MM-DD", description? }`; en memoria, `Expense` con `amountCents`. `AppData.expenses`.
- **Carga** (`src/app/data/storage/stored-data.ts:48-72`, `parseExpense`): solo comprueba los tipos y el
  formato del importe (`parseAmount`). Acepta importe `0.00`, fecha inválida, título vacío y `categoryId`
  inexistente. Un gasto inválido hace fallar todo el parseo (`status` pasa a `error`). Hoy no hay gastos
  guardados en ningún móvil (no se pueden crear), así que endurecerlo no rompe datos.
- **DataStore** (`src/app/data/data-store.ts`): patrón de mutación en `createCategory` (191-247): lee
  `dataState()`, limpia la entrada con `cleanCategoryInput` (95-112), devuelve `null` si no vale, construye
  `next` y llama a `commit(next)` (privado, escribe en `Preferences` y luego cambia la signal). «Hoy» se saca
  con `new Date()` directamente; no hay servicio de reloj.
- **Valores** (`src/app/data/values/`): `parseAmountInput` (acepta `0`; la regla > 0 hay que añadirla),
  `formatStoredAmount`, `formatMoney`, `currencySymbol`, `newId()`, `normalizeName` y
  `MAX_NAME_LENGTH = 30` (cuenta caracteres con `Array.from`), `monthKey`. **No hay funciones de fecha** en
  `data/`; `isoDate(date)` está en `src/app/shared/app-header/today-label.ts` (la usan el header y
  `home.ts`). `expenseDateLabel` está en `features/categories/category-detail/expense-date.ts`.
- **Tests de DataStore** (`data-store.spec.ts`): mock de `@capacitor/preferences`, helpers `loaded()` y
  `savedData()`, fecha congelada en 2026-12-15 con `vi.useFakeTimers({ toFake: ['Date'] })`, casos de entrada
  inválida con `it.each` y fallo de escritura con `mockRejectedValue`.
- **Formulario de referencia**: `CategoryForm` (`features/categories/category-form/`): ruta pintada dentro de
  `<dn-dialog [open]="true">`, borrador en signals (`draft`, `computed` por campo, `setDraft`), validación
  pura (`category-form-validation.ts`), errores solo tras `submitted`, `saveState` `idle | saving | failed`,
  botones en `[dialogActions]` con `form="…"`, estados `loading`/`error`, BEM con variables `--category-form-*`
  sobre tokens `--dn-sys-*`, utilidades `l-flex`.
- **Modal con ruta**: las rutas bajo `ModalLayout` (`app.routes.ts:44-70`) pintan debajo la página de la que
  se viene (`BackgroundPage`). La **única** lista de rutas modal es el regex de `isDialogUrl` en
  `shared/dialog/open-dialogs.ts`; lo usan `BackgroundPage`, `activeTab`, `leaveDialogs` y `Dialog`
  (`goesToHome`, `isRoutedHandoff`). `expenses/new` está hoy fuera de `ModalLayout` (`app.routes.ts:77`).
- **Barra**: el «+» es `<a routerLink="/expenses/new">` (`tab-bar.html:20-26`). Con la ruta modal, la pestaña
  marcada será la de la página de debajo.
- **Atrás de Android** (`app.ts:19-38, 66-80`): con un diálogo abierto, `closeTop()` lo cierra y su `closed`
  hace el resto; no hay que tocar la tabla. `GoBack.go(fallback)` usa `/categories` por defecto: aquí hay
  que pasar `'/'`.
- **Componentes**: `dnField`, `dnButton` (`primary | danger | outline | text | icon`), `dn-icon`, pipe
  `categoryColor`, `dn-dialog` (`open`, `title`, `tall`, `closed`, `[dialogActions]`). No hay selector de
  categoría ni `<input type="date">` en el proyecto (`arch.md` pide HTML nativo, como `type="date"`). Los
  selectores de icono y color (`features/categories/icon-picker`, `color-picker`) son el precedente de
  `radiogroup` con radios nativos y anillo `accent`.
- **Detalle de categoría** (`category-detail.html:27-49`): lista «Gastos del mes» sin acciones; no tiene
  botón de añadir.
- **Altura**: el formulario de categoría cabe sin scroll en un Nothing 3a (~680 px de 760); se pide lo mismo
  aquí.

## Fases

1. [Fase 1 · Datos](tareas-001.md): funciones de fecha en `data/values/date.ts`, reglas del gasto
   (`cleanExpenseInput`), validación de gastos al cargar el JSON y `DataStore.addExpense`, con tests. La app
   se ve igual; los datos ya saben crear gastos.
2. [Fase 2 · Pantalla](tareas-002.md): ruta modal `/expenses/new`, `ExpenseForm` (importe, chips de categoría,
   título, «Hoy»/«Ayer» y fecha, descripción), botón «Añadir gasto» en el detalle de categoría y la línea
   nueva de `schema/frontend/arch.md`. Al acabar se pueden añadir gastos desde el móvil.

## Decisiones

Todas tomadas con el usuario el 2026-12-20.

- Este plan es solo **añadir**. Editar y borrar gastos y un listado de todos los gastos quedan fuera.
- **Modal con ruta** sobre `ModalLayout`, como el formulario de categoría: la página de debajo se oscurece y
  al cerrar vuelves a ella. **Candidata a ADR** (`wiki/features/expenses/index.md`, «Decisiones»).
- **Entradas**: el «+» (sin categoría elegida) y un botón «Añadir gasto» en el detalle de categoría, que la
  marca con `?category=<id>`. Si el id no existe o está archivada, se ignora.
- Desde el «+» **no sale ninguna categoría marcada**; si no se elige: «Elige una categoría». **Candidata a ADR**
  (evita gastos en la categoría equivocada; no volver a proponer «la del último gasto»).
- **Categoría con chips** de icono (en su color) y nombre, en varias filas (todas visibles), solo activas y en
  el orden del catálogo. `radiogroup` con radios nativos y anillo `accent` en la elegida. **Candidata a ADR**.
- **Fecha**: botones «Hoy» y «Ayer» más `<input type="date">` nativo con `max` = hoy. Por defecto, hoy. Los
  botones salen marcados cuando la fecha coincide. «Hoy» se fija al abrir el formulario.
- **Orden de campos**: importe (con foco al abrir y teclado decimal), categoría, título, fecha, descripción.
  **Candidata a ADR**.
- **Tras «Añadir»**: se cierra y vuelve atrás (`goBack.go('/')`), sin aviso; el cambio se ve en la página.
  Desde el detalle se vuelve al detalle.
- **Longitudes**: título hasta 30 caracteres (`normalizeName`, `MAX_NAME_LENGTH`); descripción hasta 200.
- **Botón de guardar**: «Añadir», junto a «Cancelar».
- **No** se muestra en el formulario lo que queda del límite de la categoría (por ahora).
- El modal **cabe sin scroll** en el móvil con las 5 categorías predefinidas; con muchas más puede hacer
  scroll.
- **Validación al cargar el JSON**: se rechaza un gasto con importe 0, fecha que no sea una fecha real
  `AAAA-MM-DD`, título vacío o `categoryId` inexistente. No se comprueban la fecha futura (un cambio de zona
  horaria no debe romper la carga) ni las longitudes. **Candidata a ADR** (`wiki/features/data/index.md`).
- En el detalle, el botón va **a la derecha del título «Gastos del mes»** y no sale si la categoría está
  archivada.
- Textos de error, placeholders, `?category=`, volver con `goBack.go('/')`, chips, mover `isoDate` a
  `data/values/date.ts` y la carpeta `features/expenses/expense-form/` (`ExpenseForm`,
  `expense-form-validation.ts`): confirmados por el usuario tal como están en las fases.
- **Cambio en `schema/`** aprobado: añadir `expenses/` a la lista de carpetas de `schema/frontend/arch.md`.

## Documentación

Al acabar la **Fase 1**:

- `wiki/features/data/index.md`:
  - Tabla de mutaciones: `addExpense(input)` y `ExpenseInput`.
  - «Validación y conversión»: las reglas nuevas de `parseExpense` y el fichero `values/date.ts`
    (`isoDate`, `isValidIsoDate`, `addDays`), además de `expenses/expenses.ts` (`cleanExpenseInput`,
    `MAX_DESCRIPTION_LENGTH`).
  - «Pendiente»: quitar «las mutaciones de gastos» y dejar editar y borrar gastos.
  - ADR nuevo:

    ```markdown
    - **2026-12-20** · Al cargar el JSON se rechaza un gasto con importe 0, fecha que no sea una fecha real `AAAA-MM-DD`, título vacío o `categoryId` inexistente; no se mira la fecha futura ni las longitudes.
      *Por qué:* un gasto así rompería totales y filtros; la fecha futura y las longitudes son reglas del formulario, y un cambio de zona horaria no debe dejar la app sin datos.
    ```

- `wiki/features/home/index.md`: el header importa `isoDate` de `data/values/date.ts` (si la página lo nombra).
- `wiki/log.md`: entrada del día.

Al acabar la **Fase 2**:

- **Nueva** `wiki/features/expenses/index.md`: qué hace la pantalla, ruta, campos, textos, estados,
  validación, entradas («+» y detalle) y «Decisiones» con estos ADR:

  ```markdown
  - **2026-12-20** · «Añadir gasto» es un modal con ruta (`/expenses/new`) sobre `ModalLayout`, no una pantalla completa.
    *Por qué:* al cerrar se vuelve a la página de la que se vino, que ya muestra el gasto; reutiliza el mecanismo de los modales de categoría.
  - **2026-12-20** · Desde el «+» no sale ninguna categoría marcada; desde el detalle, la de ese detalle (`?category=`).
    *Por qué:* marcar la del último gasto haría fácil guardar en la categoría equivocada sin darse cuenta.
  - **2026-12-20** · La categoría se elige con chips de icono y nombre en varias filas, todos visibles; se descartaron `dn-select` y la fila con scroll lateral.
    *Por qué:* un toque y de un vistazo; el desplegable no muestra icono ni color y el scroll esconde categorías.
  - **2026-12-20** · Orden: importe (con foco), categoría, título, fecha («Hoy», «Ayer» o `<input type="date">`), descripción.
    *Por qué:* el importe es lo que importa y lo primero que se sabe; casi todos los gastos son de hoy o de ayer.
  ```

- `wiki/features/categories/index.md`: botón «Añadir gasto» junto a «Gastos del mes» (no en archivadas);
  «Pendiente»: quitar que el detalle solo los lista si ya no aplica (los gastos siguen sin editar ni borrar).
- `wiki/features/home/index.md`: tabla de rutas (`expenses/new` → `ExpenseForm`, modal bajo `ModalLayout`),
  pestaña activa con `/expenses/new` (la de la página de debajo) y «Pendiente» (quitar Añadir gasto).
- `wiki/overview.md`: «Pendiente» (Añadir gasto hecho; faltan Historial, editar y borrar gastos).
- `wiki/index.md`: línea de la página nueva de `expenses` y descripciones de las que cambian.
- `wiki/log.md`: entrada del día.

## Dudas pendientes

Ninguna.

## Descartado

- **Pantalla completa** para añadir gasto: se prefirió el modal sobre la página, que vuelve a donde estabas.
- **`dn-select`** para la categoría: sin icono ni color y con un toque más.
- **Lista con icono** (como el modal de accesos directos): ocupa demasiada altura.
- **Chips en una fila con scroll lateral**: esconde categorías.
- **Rejilla de iconos sin nombre**: obliga a reconocer la categoría solo por icono y color.
- **Marcar por defecto la categoría del último gasto o el primer acceso directo**: hace fácil equivocarse.
- **Solo `<input type="date">`**: «Ayer» costaría un toque más.
- **Aviso (toast) «Gasto añadido»**: no existe el componente y el cambio ya se ve en la página.
- **Quedarse abierto para encadenar gastos**: se cierra y vuelve atrás.
- **Botón «Añadir gasto» en la rejilla de acciones del detalle**: obligaría a reordenarla; va junto a
  «Gastos del mes».
- **Textos «Guardar» y «Confirmar gasto»**: se eligió «Añadir».
- **Validar solo al añadir y dejar la carga como está**: un JSON importado podría meter gastos inválidos.

## Fuera de alcance

- Editar y borrar gastos (desde el detalle o el Historial) y su aviso en meses pasados.
- Un listado de todos los gastos del mes.
- Mostrar en el formulario lo que queda del límite de la categoría.
- Gastos recurrentes (aplazados en todo el proyecto).
- Historial, cambiar la divisa y exportar/importar.
