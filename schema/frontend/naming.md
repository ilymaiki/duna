# Nombres

Referencia rápida: **cómo se llama cada cosa**. Lo demás tiene su sitio:

- En qué carpeta va: [arch.md](arch.md).
- Cómo se escriben los estilos: [styles.md](styles.md).
- Pasos para crear cada pieza: [recipes.md](recipes.md).

Código en inglés, también los tests. Los textos que ve el usuario, en español.

## La regla principal

**Un nombre dice para qué sirve algo.** No dice qué contiene hoy ni de qué librería sale.

| Correcto               | Incorrecto            | Por qué falla                                          |
| ---------------------- | --------------------- | ------------------------------------------------------ |
| `DataStore`            | `PreferencesStore`    | Dice la librería. Si cambia, el nombre miente          |
| `_drag-and-drop.scss`  | `_cdk-drag-drop.scss` | Lo mismo: `cdk` es la librería                         |
| `button--danger`       | `button--red`         | Dice el color, y el color depende del tema             |
| `expense-row__title`   | `expense-row__dinner` | Dice el contenido, y cada gasto tiene el suyo          |

La única excepción son las gamas de `$palette` (`sand`, `ochre`): se llaman como su color porque solo las usan los
temas ([Paleta y temas](styles.md#paleta-y-temas)).

## Ficheros

Siempre en kebab-case.

| Qué es                          | Nombre                              | Ejemplo                                    |
| ------------------------------- | ----------------------------------- | ------------------------------------------ |
| Componente                      | `<name>.ts`, `.html` y `.scss`      | `expense-row.ts`, en `expense-row/`        |
| Servicio                        | `<name>.ts`, sin `.service`         | `data-store.ts`                            |
| Pipe                            | `<name>.pipe.ts`                    | `category-color.pipe.ts`                   |
| Guards                          | `<name>-guards.ts`                  | `welcome-guards.ts`                        |
| Funciones de un tema            | El tema                             | `amount.ts`, `category-groups.ts`          |
| Funciones de un solo componente | Suele empezar por el del componente | `expense-form-validation.ts`               |
| Test                            | El del fichero que prueba           | `amount.spec.ts`                           |
| SASS que se importa             | Con `_` delante                     | `_variables.scss`                          |

No hay ficheros `utils` ni `helpers`: no dicen qué hay dentro.

## Clases y tipos

En PascalCase.

| Qué es                         | Nombre                                 | Ejemplo                                |
| ------------------------------ | -------------------------------------- | -------------------------------------- |
| Componente o página            | El del fichero, **sin `Component`**    | `ExpenseRow`                           |
| Servicio                       | El del fichero, **sin `Service`**      | `DataStore`, `GoBack`, `ReduceMotion`  |
| Pipe                           | Con `Pipe` al final                    | `CategoryColorPipe`                    |
| Interfaz o tipo                | Un nombre en singular, sin `I` delante | `Expense`, `Currency`                  |
| Dato tal como está en el JSON  | `Stored…`                              | `StoredExpense`                        |
| Datos para crear o cambiar algo | `…Input`                              | `ExpenseInput`                         |
| Lo escrito en un formulario    | `…FormValues`                          | `ExpenseFormValues`                    |
| Resultado de validarlo         | `…FormValidation`                      | `ExpenseFormValidation`                |

## Selectores

| Qué es                             | Selector                 | Ejemplo                                                           |
| ---------------------------------- | ------------------------ | ----------------------------------------------------------------- |
| Componente                         | `dn-<name>`              | `dn-expense-row`                                                  |
| Componente sobre una etiqueta HTML | `etiqueta[dn<Name>]`     | `button[dnButton]`, que se usa así: `<button dnButton>`           |
| Página                             | No lleva                 |                                                                   |
| Pipe                               | camelCase, sin `dn`      | `categoryColor`                                                   |

## Funciones puras

En camelCase. El principio del nombre dice qué hace la función:

| Empieza por             | Qué hace                                                   | Ejemplo                                  |
| ----------------------- | ---------------------------------------------------------- | ---------------------------------------- |
| `is`, `has`, `can`, `needs` | Responde sí o no                                       | `isValidIsoDate`, `canDeleteCategory`    |
| `parse`                 | Lee un texto y saca el dato, o `null` si no es válido       | `parseAmount`                            |
| `format`                | Convierte un dato en texto                                 | `formatMoney`                            |
| `normalize`             | Arregla un texto escrito por el usuario                    | `normalizeName`                          |
| `clean`                 | Revisa y limpia los datos antes de guardarlos              | `cleanExpenseInput`                      |
| `validate`              | Dice qué errores tiene un formulario                       | `validateExpenseForm`                    |
| `build`, `create`       | Construye algo a partir de otros datos o desde cero        | `buildBars`, `createDefaultData`         |
| `group`, `sort`         | Agrupa u ordena una lista                                  | `groupCategories`, `sortRows`            |
| `summarize`             | Resume muchos datos en unos pocos                          | `summarizeMonth`                         |
| `shift`                 | Avanza o retrocede un periodo                              | `shiftPeriod`                            |
| `set`                   | Devuelve los datos con un valor cambiado                   | `setLimitForMonth`                       |

- **Si solo calcula un valor, se llama como ese valor**, sin `get` delante: `limitFor`, `daysInMonth`,
  `currencySymbol`.
- Un texto para la pantalla dice qué texto es: `expenseRowSubtitle`. Los de fecha dicen su formato.
- Un guard dice qué exige, sin `Guard`: `requireWelcome`, `onlyBeforeWelcome`.

## Constantes

- Un valor fijo, fuera de las clases y las funciones, va en `UPPER_SNAKE_CASE`: `MAX_SHORTCUTS`, `CATEGORY_ICONS`.
- Un máximo empieza por `MAX_`. Una cantidad con unidad la dice al final: `HANDOFF_WINDOW_MS`.
- Los guards y la configuración de Angular van en camelCase: `requireWelcome`, `routes`, `appConfig`.

## Signals, entradas y salidas

Un `signal`, un `computed` o un `input` se llama como el dato que guarda. No lleva `$` ni `Signal`.

| Qué es                        | Nombre                                      | Ejemplo                                        |
| ----------------------------- | ------------------------------------------- | ---------------------------------------------- |
| Un dato                       | El dato                                     | `amount`, `category`, `selectedId`             |
| Algo que está abierto         | `…Open`, u `open` si solo hay una cosa      | `deleteDialogOpen`                             |
| Algo que ha fallado           | `…Failed`                                   | `deleteFailed`                                 |
| Algo que está pasando         | Acaba en `-ing`                             | `saving`, `deleting`                           |
| Si se puede, hay, es o se muestra | `can…`, `has…`, `is…`, `show…`          | `canGoNext`, `hasMore`, `showCategory`         |
| Aspecto que se activa         | Un adjetivo                                 | `compact`, `tall`                              |
| Error de un campo             | `…Error`                                    | `amountError`                                  |
| Color listo para el CSS       | `colorVar`                                  | `colorVar`                                     |
| Signal privado de un servicio que se publica solo para leer | `…State`      | `dataState`, que se publica como `data`        |

Las salidas (`output()`):

| Cuándo                                       | Nombre                 | Ejemplo                              |
| -------------------------------------------- | ---------------------- | ------------------------------------ |
| Avisa de algo que ya ha pasado               | Un participio          | `closed`, `chosen`, `barSelected`    |
| Da el valor nuevo de una entrada             | `<entrada>Change`      | `value` y `valueChange`              |

Nunca se llaman como un evento del navegador (`click`).

## Métodos

| Cuándo                                                    | Nombre                  | Ejemplo                                 |
| --------------------------------------------------------- | ----------------------- | --------------------------------------- |
| Botón o envío de un formulario                            | La acción               | `save`, `togglePin`, `goToPage`         |
| El usuario escribe, cambia un control o pulsa una tecla   | `on…`                   | `onText`, `onQuery`, `onMenuKeydown`    |
| Acción que pide confirmación                              | `request…`, `confirm…` y `close…` | `requestDelete`, `confirmDelete`, `closeDeleteDialog` |
| Cambio en `DataStore`                                     | Verbo y dato            | `addExpense`, `updateExpense`, `setTheme` |

En `DataStore`, `delete` borra el dato (`deleteExpense`) y `remove` solo lo quita de una lista (`removeShortcut`).

## Tokens

El detalle está en [Tokens](styles.md#tokens) y en [Escalas](styles.md#escalas).

| Tipo           | Nombre                        | Ejemplo                               |
| -------------- | ----------------------------- | ------------------------------------- |
| De sistema     | `--dn-sys-<escala>-<clave>`   | `--dn-sys-space-4`                    |
| De bloque      | `--<bloque>-<decisión>`       | `--switch-thumb-size`                 |
| Estado privado | `--<bloque>-privateState-<x>` | `--button-privateState-background`    |

La decisión va de lo general a lo concreto: parte o variante, propiedad y estado. Solo se pone lo que haga falta:
`--button-background`, `--button-background-pressed`, `--button-danger-background-pressed`.

Las medidas usan `inline-size` y `block-size`, como las propiedades: `--button-inline-size`. Si el ancho y el alto son
iguales, basta `size`: `--switch-thumb-size`.

## Clases CSS

El detalle está en [BEM](styles.md#bem), [Layouts](styles.md#layouts) y [Globales](styles.md#globales).

| Qué es                         | Nombre                    | Ejemplo                                       |
| ------------------------------ | ------------------------- | --------------------------------------------- |
| Bloque de un componente        | El del componente         | `expense-row`                                 |
| Bloque sin componente          | `c-<name>`                | `c-card`                                      |
| Layout                         | `l-<name>`                | `l-flex`                                      |
| Utilidad global                | `g--<propiedad>-<clave>`  | `g--margin-block-end-3`                       |
| Elemento: una parte del bloque | `<bloque>__<parte>`       | `expense-row__subtitle`                       |
| Modificador: variante o estado | `--<variante o estado>`   | `button--danger`, `date-picker__day--selected` |

La opción elegida es `--selected` y la pestaña en la que estás, `--active`.

## SASS

| Qué es                      | Nombre                                     | Ejemplo                              |
| --------------------------- | ------------------------------------------ | ------------------------------------ |
| Mapa de una escala          | El de la escala, en kebab-case             | `$space`, `$font-size`               |
| Mapa que cambia con el tema | Acaba en `-white` (claro) o `-dark` (oscuro) | `$colors-white`, `$colors-dark`    |
| Mixin                       | Lo que consigue                            | `responsive`                         |
| `@keyframes` global         | `dn-<name>`                                | `dn-fade-in`                         |

El nombre del mapa es el que sale en el token: `$font-size` da `--dn-sys-font-size-4`. No siguen esta regla la
paleta, los temas, las sombras ni los breakpoints ([Escalas](styles.md#escalas)).

## Tests

- **`describe`** lleva el nombre exacto de la función o la clase que prueba: `describe('formatMoney', …)`.
- Un `describe` dentro de otro dice el método o la situación: `describe('addExpense', …)`, `describe('edit mode', …)`.
- **`it`** dice en inglés qué hace, en presente y sin `should`: `it('accepts real dates', …)`. Los textos de la
  pantalla se dejan en español.
- La función que monta el componente se llama `render`.
- La que crea un dato de prueba se llama como el dato: `expense`, `category`.
