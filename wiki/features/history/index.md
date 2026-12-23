---
description: "Historial: pestaña /history con selector Días, Semana, Mes y Año; lista de todos los gastos por mes y día con carga por tramos; gráfico de barras propio con flechas de periodo, reparto por categorías con límites en Mes y gastos del día marcado; filtro por categoría con chips de icono paginados de 5 en 5, estado en la query de la URL, vacíos y estados loading/error."
---

# Historial

Pestaña Historial, en `src/app/features/history/`: la página en `pages/history/`, los componentes (con su lógica
propia) en `components/` y la de la query, los periodos y los grupos por día en `logic/`. Lee con `DataStore` (ver [data](../data/index.md)). La
lógica de negocio está en `schema/logic.md`. Tiene cuatro vistas: **Días** (lista continua de todos los
gastos) y **Semana**, **Mes** y **Año** (gráfico de barras, reparto por categorías y gastos del periodo). Pulsar un gasto abre el modal «Gasto» (ver
[Gastos](../expenses/index.md#detalle-de-un-gasto)) y al cerrarlo se vuelve al Historial con su filtro.

## Ruta y query

| Ruta       | Página    | `title`   |
| ---------- | --------- | --------- |
| `/history` | `History` | Historial |

Va en el marco de pestañas (pestaña 4 de la [barra inferior](../home/index.md#barra-inferior-de-pestañas)).
El estado se lee de la query con `ActivatedRoute.queryParamMap`:

| Parámetro  | Valores                                  | Si falta o no vale                         |
| ---------- | ---------------------------------------- | ------------------------------------------ |
| `view`     | `days`, `week`, `month`, `year`          | `days`                                     |
| `period`   | Semana: lunes ISO; mes: `AAAA-MM`; año: `AAAA` | El periodo actual (también si es futuro) |
| `category` | Id de una categoría existente            | «Todas» (se ignora)                        |

`logic/history-query.ts` (con test):

- `parseHistoryQuery(params, categories, today, startDay)` → `{ view, period, categoryId }`. `today` es un
  `Date`. Valida `period` con las funciones de [`period.ts`](../data/index.md) y el mes y el año usan
  `startDay` (`monthStartDay`); el periodo actual lo da `currentPeriod`. En `days` el `period` es `''`.
- `historyQueryParams(state)` → los parámetros para escribirla: `view` se escribe siempre salvo con `days`
  sin categoría (la URL de «Todas» queda como `/history`); `period` solo fuera de `days` y si no está
  vacío (cambiar de vista no lo escribe: abre el periodo actual); `category` solo si hay una elegida.

Cambiar de vista, de periodo o de chip **sustituye** la entrada del historial del navegador
(`replaceUrl`); pulsar un mes en la vista Año **añade** una, para que atrás vuelva al año.

## Pantalla

`<main>` con el título (h1) «Historial», o «Historial de <Nombre>» con una categoría marcada (el nombre en su
color), el selector de vista, la fila de chips y, debajo, la vista elegida.

- `loading`: solo el título.
- `error`: «No se han podido leer los datos».
- Sin gastos (en la categoría elegida, o en total): ver [Vacíos](#vacíos).

### Selector de vista

`dn-view-switch` (`components/view-switch/`): una pastilla `role="radiogroup"` con `aria-label` «Vista» y un botón
`role="radio"` por vista: **Días · Semana · Mes · Año**. Va entre el título y los chips. El fondo amarillo se desliza hasta
la elegida. Elegir una vista
navega con `replaceUrl`, **sin `period`** y conservando la categoría: **al cambiar de vista el periodo
vuelve al actual**.

### Chips de categoría

`dn-category-chips` (`components/category-chips/`): una fila con el mismo margen lateral que el selector de vista:
flecha, **5 círculos solo con icono** (en el color de su categoría) y flecha. **No hay texto visible**: la
marcada se distingue por el borde y el fondo. Las flechas
(`Categorías anteriores/siguientes`) avanzan de 5 en 5 ([paginación](../../design-system.md#paginación-y-pulsación-larga)), se desactivan en los
extremos y no salen si todo cabe en una página. Sin scroll horizontal. Al cambiar de página, los círculos se
**deslizan** de lado (`duration-4`, `easing-standard`): todas las páginas van en una fila que se
desplaza, así la que sale y la que entra se ven a la vez. Las que no se ven son `inert`. Al abrir no hay
animación, y con «Reducir animaciones» salta sin moverse. `role="radiogroup"` con
`aria-label` «Categoría»; cada círculo es un `role="radio"` con `aria-label` con el nombre (y
«(archivada)»). **Una sola marcada.** «Todas» va primero, con el icono `categories`; las archivadas llevan
borde discontinuo. Al abrir, la página es la de la categoría marcada.

`historyCategories(data)` (`history-categories.ts`, con test) decide cuáles salen: las **activas**, en el
orden del JSON, y detrás las **archivadas que tienen algún gasto**. Una archivada sin gastos no sale.

Elegir un chip navega a la misma ruta con la query nueva (`historyQueryParams`) y `replaceUrl: true`, así
atrás no pasa por cada chip.

### Vista Días

`dn-day-list` (`components/day-list/`): todos los gastos (o los de la categoría elegida), del más reciente al más
antiguo, agrupados:

- **Separador de mes** de la app (`capitalizedMonthYearLabel`, «Diciembre 2026») con su total. El mes sigue
  `monthStartDay`, igual que Inicio.
- **Cabecera de día** con su total (`relativeDayLabel`): «Hoy», «Ayer» o «lun 14 dic» (con el año si no es el de hoy:
  «lun 14 dic 2025»).
- Cada gasto es una [fila de gasto](../expenses/index.md#fila-de-gasto) (`dn-expense-row`) con el nombre de
  la categoría solo con «Todas». Pulsarla abre el modal «Gasto».
- A igual fecha, el gasto añadido después sale primero.

Entradas de `dn-day-list`: `groups`, `categories`, `today` (fecha ISO de hoy), `showMonths` (por defecto
sí; sin separadores ni tramos) y `showCategory`. También se usa bajo el gráfico de Semana, Mes y Año. Los importes usan la moneda y el formato de los ajustes.

### Carga por tramos

Empieza pintando los **2 meses** de la app más recientes con gastos. Al final hay un centinela y, cuando un
`IntersectionObserver` lo ve, se añaden los **2 siguientes**. Sin más meses no hay centinela. Cambiar de chip
(cambian los `groups`) vuelve a empezar por los 2 primeros. Sin dependencias. `month-chunks.ts` (con test)
guarda `INITIAL_MONTHS`, `MONTHS_STEP`, `nextMonthCount` y `hasMoreMonths`.

### Vistas Semana, Mes y Año

Se abren en el **periodo actual**. `logic/period-nav.ts` (con test) lleva la lógica de periodos:

| Vista  | `period`  | Qué abarca                                                        | Título                                          |
| ------ | --------- | ----------------------------------------------------------------- | ----------------------------------------------- |
| Semana | lunes ISO | De lunes a domingo                                                | «14 – 20 dic 2026», «28 dic 2026 – 3 ene 2027»  |
| Mes    | `AAAA-MM` | El mes de la app, nombrado por su día de inicio (`monthStartDay`) | «Diciembre 2026»                                |
| Año    | `AAAA`    | Los meses de la app `AAAA-01` a `AAAA-12`                         | «2026»                                          |

Funciones: `currentPeriod`, `shiftPeriod(view, period, ±1)`, `oldestPeriod(view, expenses, startDay, today)`
(el del gasto más antiguo; sin gastos, el actual), `periodDates` (fechas ISO inclusivas) y `periodTitle`.

**Cabecera.** Flechas ‹ › (`dnButton` `icon`, iconos `back` y `chevron`, `aria-label` «Periodo anterior» y
«Periodo siguiente») a los lados del título. › está desactivada en el periodo actual y ‹ en el del gasto más
antiguo (el de la categoría filtrada, si la hay). Debajo, el **total** del periodo; con un día marcado, el de
ese día con su `relativeDayLabel` y un botón «Ver todo el periodo».

**Gráfico.** `dn-bar-chart` (`components/bar-chart/`) pinta las barras de `buildBars(view, period, expenses,
categories, startDay, options)` (`bars.ts`, con test; `options` es `BarOptions`: `currency`, `moneyFormat`,
`today` y `categoryId?`):

- Semana: 7 barras (días, lunes primero; etiquetas `L M X J V S D`). Mes: una por día del mes de la app
  (etiqueta en la primera barra y en los días 1, 5, 10, 15, 20 y 25). Año: 12 (`AAAA-MM`; etiquetas
  `E F M A M J J A S O N D`).
- Barras **apiladas** con el color de cada categoría, en el orden del JSON; con categoría filtrada, un solo
  segmento. La altura es `total / máximo del periodo`, sin eje de importes; una barra vacía enseña un mínimo
  visible en tono neutro.
- Cada barra es un `button` con `aria-label` («lun 14 dic: 30,50 €») y `aria-pressed` si está marcada; la
  salida es `barSelected(key)`.

**Pulsar una barra.**

| Vista        | Efecto                                                                                 |
| ------------ | -------------------------------------------------------------------------------------- |
| Año          | Navega a `?view=month&period=AAAA-MM` **añadiendo** entrada (atrás vuelve al año).     |
| Semana y Mes | Marca ese día; pulsarla otra vez o «Ver todo el periodo» la desmarca.                  |

El día marcado es **estado en memoria** (`selection` en `History`), no va en la URL, y se reinicia al
cambiar de periodo, de vista o de categoría.

**Reparto por categorías.** `dn-category-breakdown` (`components/category-breakdown/`) pinta lo que calcula
`periodBreakdown(data, dates, month?)` (`breakdown.ts`, con test): las categorías con gasto en el periodo
(**archivadas incluidas**), de mayor a menor, con icono, nombre, total y `percent` (entero redondeado) del
total del periodo. En **Mes** añade el límite de ese mes (`limitFor`, así un mes antiguo enseña el límite de
entonces) y el % del límite con el color de `limitStatus`, con una barra `role="progressbar"`. No hay
enlaces para editar límites.

- Con **día marcado** no se pinta: queda solo la lista de ese día.
- Con **categoría filtrada** se usa con un único item (`percent` 100): es el resumen de la categoría.

**Lista de gastos.** Bajo el gráfico, `dn-day-list` solo cuando hay día marcado o categoría filtrada, con
`showMonths` solo en Año y `showCategory` solo con «Todas». Con «Todas» y sin día marcado no hay lista: basta
el reparto. Vacíos: «No hay gastos en este periodo» y, con un día marcado, «No hay gastos este día». Con
categoría filtrada y sin gasto en el periodo no hay fila de resumen (ni límite en Mes): solo el texto
«No hay gastos en este periodo».

### Vacíos

En la vista Días no hay texto de vacío: solo el botón.

| Caso                           | Botón «Añadir gasto»               |
| ------------------------------ | ---------------------------------- |
| Sin gastos y «Todas»           | → `/expenses/new`                  |
| Categoría activa sin gastos    | → `/expenses/new?category=<id>`    |
| Categoría archivada sin gastos | Ninguno (la pantalla queda vacía)  |

El botón es `dnButton` `primary` con icono `add`.

### Modales sobre el Historial

Al abrir un modal (el gasto, o «Añadir gasto» desde un vacío) el Historial se queda pintado debajo (ver
[Shell](../home/index.md#modales-y-página-de-debajo)). Como el modal tiene su propia URL, su `ActivatedRoute`
no trae la query del Historial. `History` lee en su lugar el token `BACKGROUND_QUERY` cuando existe
(`ModalLayout` lo da con la query de la página de debajo), y el filtro no se pierde al abrir un gasto. Al
cerrar, la URL del Historial es la de antes.

## Funciones puras

Todas con test (`*.spec.ts` al lado). Rutas desde `features/history/`:

| Fichero                | Funciones                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------- |
| `logic/history-query.ts` | `parseHistoryQuery`, `historyQueryParams` |
| `logic/period-nav.ts` | `currentPeriod`, `shiftPeriod`, `oldestPeriod`, `periodDates`, `periodTitle`          |
| `components/bar-chart/bars.ts` | `buildBars` |
| `components/category-breakdown/breakdown.ts` | `periodBreakdown` |
| `components/category-chips/history-categories.ts` | `historyCategories` |
| `logic/day-groups.ts` | `groupExpensesByDay(expenses, startDay)` → meses con su total y, dentro, días con su total |
| `components/day-list/month-chunks.ts` | `nextMonthCount`, `hasMoreMonths` |
| `pages/history/history-expenses.ts` | `matchingExpenses(expenses, { categoryId, dates })`: el filtrado por categoría y fechas que usa la página |

## Decisiones

- **2026-12-22** · La categoría filtrada se nombra en el título («Historial de Piso»), no bajo los chips.
  *Por qué:* hay que saber en qué categoría se está, pero la línea bajo los iconos quedaba fea y no decía nada.
- **2026-12-22** · La vista Días sin gastos no lleva mensaje («Aún no hay gastos», «<Nombre> no tiene gastos»), solo el botón «Añadir gasto».
  *Por qué:* es redundante y queda raro.
- **2026-12-21** · En el Historial, el mes y el año son los de la app (`monthStartDay`): el año son los meses `AAAA-01` a `AAAA-12` de la app. La semana va de lunes a domingo.
  *Por qué:* los totales y límites de cada mes tienen que coincidir con los que se vieron en Inicio.
- **2026-12-21** · El gráfico del Historial es HTML/CSS propio (barras apiladas por color de categoría, sin eje de importes), sin librería.
  *Por qué:* son 7, ~30 o 12 barras; una librería pesa en el APK y pelea con los tokens del tema.
- **2026-12-21** · La vista, el periodo y la categoría del Historial van en la query (`?view=&period=&category=`); cambiar de vista o chip sustituye la entrada y abrir un mes desde Año añade una.
  *Por qué:* volver de un modal o con atrás deja al usuario donde estaba, y el detalle de categoría ya enlazaba con `?category=`.
- **2026-12-21** · Los modales leen del Historial de debajo su query mediante el token `BACKGROUND_QUERY`, y solo `History` lo usa; Inicio sigue con su propio `ActivatedRoute`.
  *Por qué:* sin él, el Historial de fondo perdía el filtro al abrir un gasto; Inicio no lo necesita y su `?edit=`/`?add=` no debe verse afectado.

## Pendiente

- Probar en el móvil con datos reales y varios meses (carga al bajar en Días; mes y año con «Primer día
  del mes» distinto de 1): hasta ahora solo se ha comprobado en el navegador.
- Al navegar rápido, `ng serve` registra `AbortError: Transition was skipped` de las View Transitions: es
  inocuo.
