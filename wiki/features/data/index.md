---
description: "Datos: formato del JSON guardado (ajustes, categorías, accesos directos y límites que pueden ser «sin límite»), categorías predefinidas, carpetas de `data/` por dominios, servicio DataStore (estado, carga, guardado y mutaciones) y funciones puras de ajustes, categorías, accesos directos, límites, resumen del mes, gastos, importes, fechas y sus textos, periodos, color, nombres e ids."
---

# Datos

Capa de datos de la app, en `src/app/data/`. Un único JSON local en `@capacitor/preferences`. La lógica
de negocio (categorías, límites, gastos) está en `schema/logic.md`; aquí solo lo que hace el código.

## Carpetas

| Carpeta en `data/` | Ficheros | Qué lleva |
| ------------------ | -------- | --------- |
| raíz | `data-store.ts`, `models.ts` | El servicio y los tipos. |
| `settings/` | `settings.ts` | Cambios de ajustes. |
| `categories/` | `categories.ts`, `shortcuts.ts`, `limits.ts`, `month-summary.ts` | Catálogo, accesos directos, límites y resumen del mes. |
| `expenses/` | `expenses.ts` | Validación y cambios de gastos. |
| `storage/` | `default-data.ts`, `stored-data.ts` | Datos de fábrica y lectura y escritura del JSON. |
| `values/money/` | `amount.ts` | Importes. |
| `values/dates/` | `date.ts`, `month.ts`, `period.ts`, `date-labels.ts` | Fechas, mes de la app, periodos y textos de fecha. |
| `values/color/` | `color.ts` | Colores de categoría. |
| `values/text/` | `name.ts`, `id.ts` | Nombres, longitudes de texto e ids. |

`values/` no importa nada de `features/`.

## Formato del JSON

Tipos en `models.ts`: `StoredData` (lo guardado) y `AppData` (memoria); también `MONEY_FORMATS`, de donde sale el
tipo `MoneyFormat`. Los importes del JSON son texto
(`"30.50"`); en memoria, céntimos enteros (`amountCents`). Las fechas son ISO (`2026-10-15`) y los meses
`2026-10`.

| Campo                  | Contenido                                                               |
| ---------------------- | ----------------------------------------------------------------------- |
| `version`              | `1`. Cualquier otro valor no se acepta.                                 |
| `settings.currency`    | `EUR`, `GBP` o `USD`.                                                   |
| `settings.name`        | Nombre para el saludo. Opcional: `""` es sin nombre.                     |
| `settings.welcomed`    | `true` cuando ya se pasó por la [bienvenida](../welcome/index.md) («Empezar» o «Saltar»). |
| `settings.reduceMotion`| «Reducir animaciones» de [Ajustes](../settings/index.md). Por defecto `false`. |
| `settings.theme`       | «Tono de la aplicación»: `"light"`, `"dark"` o `"system"`. Por defecto `"dark"` (también si el fichero no lo trae). |
| `settings.monthStartDay` | «Primer día del mes», entero de 1 a 28 (`MAX_MONTH_START_DAY`). Por defecto `1` (mes natural, también si el fichero no lo trae). |
| `settings.moneyFormat` | «Formato de importes»: `"comma"` (`1.234,56 €`), `"plain"` (`1234,56 €`, sin separador de miles) o `"point"` (`€1,234.56`). Por defecto `"comma"`. |
| `categories[]`         | `id`, `name`, `description`, `predefined`, `archived`, `icon`, `color`. |
| `expenses[]`           | `id`, `categoryId`, `title`, `amount`, `date`, `description?`.          |
| `shortcuts`            | Ids de categoría (accesos directos de Inicio), en orden. Hasta `MAX_SHORTCUTS` (5). |
| `limits[]`             | `categoryId`, `month`, `amount` (texto, o `null` = «sin límite desde este mes»). En memoria, `amountCents: number \| null`. |

- `icon` es una de las 12 claves de `CATEGORY_ICONS` (`shared/icon/icons.ts`, tipo `CategoryIcon`): `home`,
  `food`, `transport`, `leisure`, `health`, `shopping`, `clothes`, `education`, `travel`, `gift`, `pets`, `other`. Ver
  [design-system.md](../../design-system.md). Ahorro se dejó fuera.
- `shortcuts` solo lleva categorías activas y sin duplicados (ver [Decisiones](#decisiones)). Una categoría
  archivada o borrada sale de la lista.
- Una entrada de `limits` se hereda en los meses siguientes; una con `amount: null` corta esa herencia
  («sin límite desde este mes») y se hereda igual.
- `color` es un número del 1 al 11 (`PRESET_COLORS`), que corresponde a `--dn-sys-color-category-<n>`, o un color propio en hexadecimal (`#rrggbb`).
- Los gastos recurrentes no están en el modelo (aplazados).

## Categorías predefinidas

`createDefaultData()` (`default-data.ts`) crea, sin gastos ni límites, con divisa `EUR`, nombre `""`,
`welcomed: false`, `reduceMotion: false`, `theme: "dark"` y `shortcuts` con los cinco ids de esta tabla, estas
categorías (`predefined: true`, `archived: false`):

| `id`        | Nombre       | `icon`      | `color` |
| ----------- | ------------ | ----------- | ------- |
| `housing`   | Piso         | `home`      | 1       |
| `groceries` | Supermercado | `food`      | 2       |
| `transport` | Transporte   | `transport` | 3       |
| `leisure`   | Ocio         | `leisure`   | 4       |
| `sporadic`  | Esporádicos  | `other`     | 5       |

## Servicio `DataStore`

`data-store.ts`. Es el único sitio que toca `Preferences`, con la clave `duna-data`. Expone dos signals de
solo lectura:

| Signal   | Valores                                   |
| -------- | ----------------------------------------- |
| `status` | `loading`, `ready` o `error`              |
| `data`   | `AppData` o `null` (hasta que carga)      |

`load()` se ejecuta al arrancar (`provideAppInitializer` en `app.config.ts`):

- No hay nada guardado: usa `createDefaultData()`, lo guarda y pasa a `ready`.
- Hay JSON válido: lo carga y pasa a `ready`, sin escribir.
- El JSON no se puede leer (o falla `Preferences`): pasa a `error` y **no escribe nada**.

La excepción es ese primer arranque: pone la signal `data` antes de escribir (`status` sigue en `loading`
hasta que se guarda). `load()` no escribe por limpiar `shortcuts`: lo guarda la siguiente mutación.

Cada cambio es una **función pura** de su dominio (`settings/`, `categories/`, `expenses/`): recibe los
datos y devuelve los nuevos, o `null` si no es válido. No crea ids ni mira el reloj: `DataStore` le pasa el id
(`newId()`) y la fecha de hoy. El método de `DataStore` se llama igual que la función.

`commit(change)` (privado) es el camino común de todas las mutaciones: sin datos cargados, o si la función
devuelve `null`, devuelve `false` sin escribir; si no, **primero escribe** en `Preferences` y solo entonces
cambia la signal. Si la escritura falla, el error se propaga y lo que hay en memoria sigue igual.

Mutaciones:

| Método          | Qué hace                                                                                  |
| --------------- | ----------------------------------------------------------------------------------------- |
| `setName(text)` | Limpia el nombre con `normalizeOptionalName`; en blanco **quita el nombre** (`""`). `false` si no vale. |
| `completeWelcome(name)` | Guarda `welcomed: true` y el nombre (vacío vale) en una sola escritura. Mismas reglas que `setName`. |
| `setTheme(value)` | Guarda `theme` (`light`, `dark` o `system`). |
| `setCurrency(value)` | Guarda `settings.currency` (`EUR`, `USD` o `GBP`). Solo cambia el símbolo, no convierte importes (ver [Ajustes](../settings/index.md#decisiones)). |
| `setReduceMotion(value)` | Guarda `reduceMotion`. |
| `setMonthStartDay(value)` | Guarda `monthStartDay`. `false` si no es un entero de 1 a 28. |
| `setMoneyFormat(value)` | Guarda `moneyFormat` (`comma`, `plain` o `point`). |
| `deleteAllExpenses()` | Quita todos los gastos; categorías, límites, accesos directos y ajustes se quedan. |
| `resetAll()` | Sustituye todo por `createDefaultData()`. |
| `createCategory(input, { addShortcut })` | `Promise<string \| null>`: el id nuevo (UUID v4) o `null` sin escribir. Va al final del catálogo, con `predefined: false`. Si `limitCents` no es `null`, escribe el límite del mes actual. Con `addShortcut` y hueco, la añade al final de `shortcuts`; sin hueco, la crea igualmente sin acceso directo. |
| `updateCategory(id, input)` | Cambia nombre, descripción, icono, color y límite del mes actual (con `setLimitForMonth`). Vale también para predefinidas. `false` si no existe o la entrada no vale. |
| `archiveCategory(id)` | La archiva y la quita de `shortcuts`. Conserva sus límites. `false` si no existe o ya estaba archivada. |
| `unarchiveCategory(id)` | La desarchiva; **no** vuelve a ponerla en `shortcuts`. `false` si no existe o ya estaba activa. |
| `deleteCategory(id)` | Solo si `canDeleteCategory`. Quita la categoría, sus entradas de `limits` y su acceso directo. |
| `addShortcut(id)` | Al final de `shortcuts`. `false` si no existe, está archivada, ya está o ya hay 5. |
| `removeShortcut(id)` | La quita de `shortcuts`. `false` si no estaba. |
| `addExpense(input)` | `Promise<string \| null>`: el id nuevo o `null` sin escribir (sin datos o `cleanExpenseInput` devuelve `null`). Añade el gasto al final de `expenses`. |
| `updateExpense(id, input)` | `Promise<boolean>`. Sustituye el gasto en su misma posición de `expenses`, con el mismo `id`. `false` sin escribir si no existe, no hay datos o `cleanExpenseInput` devuelve `null`. Limpia con `allowArchivedCategoryId` = la categoría que el gasto ya tiene, así que sigue valiendo aunque esté archivada. |
| `deleteExpense(id)` | `Promise<boolean>`. Quita el gasto de `expenses`. `false` sin escribir si no existe o no hay datos. |
| `moveShortcut(from, to)` | Mueve el acceso directo del índice `from` al `to` (los de `cdkDropListDropped`). `false` con índices no enteros o fuera de rango; con `from === to` escribe igualmente. |

`CategoryInput` (en `categories.ts`) = `{ name, description, icon, color, limitCents }`. Vale igual para crear y editar: el nombre
pasa por `normalizeName` (obligatorio) y no puede repetirse (`isCategoryNameTaken`; al editar, el suyo
propio vale), con hasta `MAX_CATEGORY_NAME_LENGTH` (12) caracteres; la descripción se recorta y admite hasta
`MAX_DESCRIPTION_LENGTH` (50); `icon` tiene que estar en `CATEGORY_ICONS`; `color`, de 1 a 11 o hexadecimal;
`limitCents`, `null` o un entero no negativo (uno negativo o no entero es entrada no válida).

`ExpenseInput` = `{ categoryId, title, amountCents, date, description }`. Lo limpia `cleanExpenseInput(input,
categories, today, options?)` (`expenses/expenses.ts`), con «hoy» = `isoDate` de la fecha que pasa `DataStore`. Devuelve `null` si la categoría
no existe o está archivada (salvo la de `options.allowArchivedCategoryId`, que al editar es la que el gasto ya tenía), si el título no pasa `normalizeName`, si `amountCents` no es un entero seguro mayor
que 0, si la fecha no es real (`isValidIsoDate`) o es posterior a hoy, o si la descripción recortada pasa de
`MAX_DESCRIPTION_LENGTH` (50) caracteres. El título admite hasta `MAX_TITLE_LENGTH` (25). Si no, devuelve el gasto sin `id`, con el título normalizado y la
descripción recortada; una descripción vacía no lleva la propiedad `description`, así que no se escribe en el JSON.

## Validación y conversión

- `parseStoredData(raw)` (`stored-data.ts`): `JSON.parse`, comprueba `version`, la forma de cada campo, los
  importes (un límite también puede ser `null`), `color` (1–11 o `#rrggbb`) e `icon` (uno de `CATEGORY_ICONS`) y convierte
  a céntimos. Ante cualquier fallo devuelve `null`.
  `shortcuts` (los ficheros guardados antes no lo tienen): si falta, `defaultShortcuts`; si está, se limpia con
  `cleanShortcuts` sin rechazar el JSON; solo se rechaza si no es una lista de textos.
  Gastos (`parseExpense`): además de los tipos y el importe, rechaza un importe de 0 céntimos, una fecha que no
  sea una fecha real `AAAA-MM-DD` (`isValidIsoDate`) y un título vacío tras recortar. Tras leer categorías y
  gastos, rechaza el JSON si algún gasto tiene un `categoryId` que no está en `categories` (las archivadas
  valen). No comprueba fecha futura ni longitudes (ver [Decisiones](#decisiones)).
  Campos de `settings` que llegaron después (ficheros guardados antes): si falta `name`, `""`; si falta
  `reduceMotion`, `false`; si falta `theme`, `"dark"` (si está, tiene que ser uno de los tres valores); si falta `welcomed`, `name !== ""` (quien ya tenía nombre ya pasó por la
  bienvenida); si falta `monthStartDay`, `1`; si falta `moneyFormat`, `"comma"`. Si están, `name` tiene que ser `""` o
  un nombre ya limpio, `welcomed` y `reduceMotion` booleanos, y los otros dos, valores de la tabla.
- `serializeData(data)`: el camino contrario, a JSON con sangría de 2 espacios. Siempre escribe todos los
  campos de `settings`, `shortcuts` justo después de `categories` y un límite `null` tal cual.
- `name.ts` (`values/text/`): `normalizeName(text, maxLength)` quita espacios de los extremos y junta los de
  dentro; devuelve `null` si queda vacío o pasa de `maxLength` (por defecto `MAX_PERSON_NAME_LENGTH`, 30; cuenta
  caracteres, no unidades UTF-16). `normalizeOptionalName(text)` es igual, pero en blanco devuelve `""` (sin
  nombre). Aquí están también `MAX_TITLE_LENGTH`, `MAX_CATEGORY_NAME_LENGTH` y `MAX_DESCRIPTION_LENGTH`.
- `id.ts` (`values/text/`): `newId()`, UUID v4 con `crypto.getRandomValues`.
- `color.ts` (`values/color/`): `PRESET_COLORS`, `isCustomColor`, `isCategoryColor`, `categoryColorVar(color)`
  (token o hex) y `hexToHsv`/`hsvToHex`.
- `amount.ts` (`values/money/`):
  - `parseAmount(text)`: solo acepta `^\d+\.\d{2}$` y devuelve céntimos (o `null`), sin `float`.
  - `formatStoredAmount(cents)`: céntimos a texto del JSON (`3050` → `"30.50"`).
  - `formatMoney(cents, currency, format = 'comma')`: importe para la interfaz (`3050` → `30,50 €`), con el
    símbolo €, £ o $ (el de `settings.currency`) y el estilo de `settings.moneyFormat`: `comma` (miles con punto siempre, también en 4 cifras, porque usa `de-DE`: `es-ES` no agrupa esas; símbolo detrás), `plain` (sin miles) y `point` (en-US, símbolo delante). `currencySymbol(currency)` devuelve solo el símbolo.
  - `parseAmountInput(text)`: lo que escribe el usuario. Recorta los extremos y acepta coma o punto con hasta
    2 decimales (`100`, `100,5`, `100.50`, `0`); devuelve céntimos sin `float`, o `null` si no encaja, está
    vacío o pasa de `Number.MAX_SAFE_INTEGER`.
  - `formatAmountInput(cents)`: el texto para rellenar el campo, con coma (`3050` → `30,50`).
- `date.ts` (`values/dates/`), siempre en hora local: `isoDate(date)` (`AAAA-MM-DD`), `dateParts(iso)` (año,
  mes y día), `dateFromIso(iso)`, `weekdayIndex(date)` (lunes en 0), `isValidIsoDate(text)` (formato y fecha
  real, bisiestos incluidos; sin `Date.parse`), `addDays(iso, days)` (cruzando mes y año),
  `daysInMonth(year, month)`, `firstWeekdayIndex(year, month)` (posición del día 1, para el calendario) y
  `shiftMonth(year, month, offset)` (devuelve `[año, mes]`).
- `month.ts` (`values/dates/`): `monthKeyFor(year, month)` → `2026-01`; `monthKey(date, startDay = 1)` → el mes
  de la app de una fecha: con `startDay` 25, el 24 de enero aún es `2025-12` y el 25 ya es `2026-01` (el mes se
  llama como el día en que **empieza**). `monthStartDate(year, month, startDay)` (ISO del día en que empieza) e
  `isInMonth(iso, month, startDay = 1)` (desde su día de inicio hasta el anterior al del mes siguiente). Los
  totales, el resumen de Inicio, las categorías y el límite «del mes actual» siguen `settings.monthStartDay`.
- `period.ts` (`values/dates/`): periodos para el Historial, sin `Date.parse`.
  - Semana (de lunes a domingo): `weekStart(iso)` (el lunes de su semana), `weekDays(mondayIso)` (los 7 ISO) e
    `isValidWeekKey(text)` (fecha real y lunes).
  - Mes de la app: `monthRange(month, startDay = 1)` → `{ start, end }` ISO inclusivos y `monthDays(month,
    startDay = 1)` (todos sus días, en orden). Siguen la regla de `isInMonth`: con `startDay` 25, `2026-01` va
    del 2026-01-25 al 2026-02-24. `shiftMonthKey(month, offset)` suma o resta meses y `compareMonthKeys(a, b)`
    ordena claves `AAAA-MM`.
  - Año: `yearMonths(year)` (`AAAA-01` … `AAAA-12`).
  - Claves: `isValidMonthKey(text)` (`AAAA-MM`, mes 1–12) e `isValidYearKey(text)` (4 cifras).
- `date-labels.ts` (`values/dates/`): todos los textos de fecha de la app, en español, con una sola lista de
  meses. El nombre dice el formato:

  | Función | Ejemplo |
  | ------- | ------- |
  | `monthYearLabel(year, month)` | `diciembre 2026` |
  | `capitalizedMonthYearLabel(monthKey)` | `Diciembre 2026` |
  | `dayShortMonthLabel(iso)` | `14 dic` |
  | `dayShortMonthYearLabel(iso)` | `14 dic 2026` |
  | `dayMonthLabel(iso)` | `14 de diciembre` |
  | `weekdayDayMonthYearLabel(iso)` | `lunes, 14 de diciembre de 2026` |
  | `capitalizedWeekdayDayMonthLabel(date)` | `Lunes, 14 de diciembre` |
  | `relativeDayLabel(iso, today)` | `Hoy`, `Ayer` o `lun 14 dic` (con el año si no es el de hoy) |

- `categories.ts` (`categories/`): `categoryNameKey(name)` (minúsculas y sin tildes), `isCategoryNameTaken(name,
  categories, exceptId?)` (contra todas, activas y archivadas), `firstFreeColor(categories)` (el primer color
  1–11 que no usa ninguna activa; si están todos, 1), `canDeleteCategory(data, id)` (existe, no es predefinida y
  no tiene gastos) y `cleanCategoryInput(input, categories, exceptId?)` (limpia y valida, o `null`).
- `shortcuts.ts` (`categories/`): `defaultShortcuts(categories)` (las predefinidas `housing`, `groceries`,
  `transport`, `leisure`, `sporadic` que existan y no estén archivadas, en ese orden) y `cleanShortcuts(ids,
  categories)` (quita ids que no existen, de archivadas y duplicados, y corta en `MAX_SHORTCUTS`).
- `limits.ts` (`categories/`):
  - `limitFor(limits, categoryId, month)`: el límite de la entrada con el mes más reciente `<=` al consultado
    (herencia). `null` si no hay ninguna o si la que manda es `amountCents: null` («sin límite»); un importe
    posterior vuelve a abrir la herencia.
  - `setLimitForMonth(limits, categoryId, month, amountCents)`: devuelve la misma lista si el límite que manda
    ese mes ya es ese valor; si no, sustituye o añade la entrada de ese mes.
  - `limitStatus(spentCents, limitCents)` → `LimitStatus` (`success`; `warning` desde el 80 %; `danger` si se
    pasa), con aritmética entera. Sin nada gastado es `success`.
  - `limitPercent(spentCents, limitCents)`: porcentaje entero hacia abajo (0 si el límite es 0).
- `month-summary.ts` (`categories/`):
  - `summarizeMonth(data, month)` → `{ totalCents, categories, budget }`. `categories` solo lleva las activas,
    cada una con `id`, `name`, `icon`, `color`, `spentCents`, `limitCents`, `remainingCents` (límite − gastado,
    **negativo** si se ha pasado), `percent` y `status` (los tres últimos `null` sin límite). `totalCents` suma
    **todos** los gastos del mes, también los de categorías archivadas.
  - `buildBudget(categories)`: suma de las categorías activas **con límite**: `{ limitCents, spentCents,
    remainingCents }` (negativo si se pasa). `null` si ninguna tiene límite. Lo gastado en categorías sin límite
    o archivadas no resta de lo que queda.
  - `summarizeCategory(data, id, month)`: el resumen de una categoría, también archivada (o `null`).
  - `categoryMonthExpenses(data, id, month)`: sus gastos del mes, del más reciente al más antiguo.

Todo lo anterior tiene test (`*.spec.ts` junto a cada fichero).

## Decisiones

- **2026-12-19** · Cada categoría guarda `icon` (clave del icono) y `color`: un número 1–11 de la paleta de categorías o, si es propio, un hex.
  *Por qué:* los colores de la paleta salen de tokens y se pueden retocar sin migrar el JSON.
- **2026-12-19** · Si el JSON guardado no se puede leer o tiene otra `version`, se muestra un error y no se sobrescribe.
  *Por qué:* sobrescribirlo perdería los datos del usuario; la recuperación llegará con importar una copia.
- **2026-12-19** · Los campos nuevos de `settings` (`name`, `welcomed`, `reduceMotion`, `theme`) son opcionales al leer y no suben la `version`.
  *Por qué:* los JSON ya guardados siguen valiendo sin migración; al guardar se escriben siempre.
- **2026-12-19** · Las mutaciones escriben en `Preferences` antes de cambiar la signal.
  *Por qué:* si falla la escritura, la pantalla no enseña un dato que no está guardado.
- **2026-12-19** · Accesos directos en `shortcuts`: hasta 5 ids de categorías activas, en orden, sin duplicados. Al cargar se limpia (ids que no existen, archivados, duplicados, más de 5) en vez de rechazar el JSON; si falta, se rellena con las predefinidas activas.
  *Por qué:* Inicio es un panel personal; un acceso directo roto no justifica perder todos los datos, y quien ya tenía la app ve Inicio igual que antes.
- **2026-12-19** · Una entrada de `limits` con `amount: null` significa «sin límite desde este mes» y se hereda como cualquier otra.
  *Por qué:* quitar un límite no puede borrar el de los meses pasados, que el Historial conserva.
- **2026-12-19** · Ids de categorías nuevas con `newId()` (`data/values/text/id.ts`); nombres únicos entre activas y archivadas, sin mayúsculas ni tildes.
  *Por qué (2026-12-20):* `crypto.randomUUID()` no existe por HTTP plano (el servidor de desarrollo desde el móvil) y hacía fallar «Guardar»; `newId` usa `getRandomValues`.
  *Por qué:* un slug dejaría de coincidir al renombrar; `logic.md` no deja crear una con el nombre de una archivada.
- **2026-12-19** · Los iconos de categoría son una lista cerrada de 12 (`CATEGORY_ICONS`) que usan el selector y la validación. Ahorro se dejó fuera.
  *Por qué:* el JSON aceptaba cualquier icono de la interfaz; la app registra gastos y el ahorro no lo es.
- **2026-12-20** · Al cargar el JSON se rechaza un gasto con importe 0, fecha que no sea una fecha real `AAAA-MM-DD`, título vacío o `categoryId` inexistente; no se mira la fecha futura ni las longitudes.
  *Por qué:* un gasto así rompería totales y filtros; la fecha futura y las longitudes son reglas del formulario, y un cambio de zona horaria no debe dejar la app sin datos.
- **2026-12-21** · Al editar un gasto, `cleanExpenseInput` acepta la categoría archivada que ya tenía; crear o mover a una archivada sigue sin valer.
  *Por qué:* los gastos de una archivada siguen en el Historial y deben poder corregirse sin desarchivarla.
- **2026-12-23** · `DataStore` solo guarda el estado y persiste; cada cambio es una función pura de su dominio que devuelve los datos nuevos o `null`. No se divide en varios servicios.
  *Por qué:* hay un único JSON; la lógica se prueba sin `Preferences` ni Angular.

## Pendiente

- El formato de `formatMoney` lo elige `settings.moneyFormat`, no la moneda («12,50 $» con `comma`); un formato propio de USD y GBP está sin decidir.
- Exportar e importar el JSON como copia de seguridad.
- Recuperación cuando `status` es `error` (la [página principal](../home/index.md) solo avisa).
