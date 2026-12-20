---
description: "Rama experimental: qué cambia respecto al resto de la wiki (tokens, contraste, ajuste de líneas, superficies planas con sombras en capas, h2 unificados, cabecera de Inicio y accesibilidad: Subir/Bajar, foco y formularios; errores con salida, vacíos con acción, salida animada del diálogo y pulsado con transición), rediseño en curso (fase de exploración: tres direcciones de Inicio tras ?__variant=), corrección pendiente y decisiones."
---

# Rama `experimental`

> Esta página describe la rama local `experimental` (creada desde `develop`, sin subir a origin). Las demás
> páginas de la wiki siguen describiendo `develop`. Si `experimental` llega a `develop`, su contenido se
> fusiona en las páginas normales y esta página se borra; si se descarta, se borra sin más.

Trabajo en curso: pulir la interfaz sin cambiar la paleta (ningún hex cambia ni se añade). Solo cambia qué
token de color usa cada cosa. Estado: pulido (fases 1 a 5) aplicado. Rediseño completo en curso, en fase de
exploración: Inicio tiene tres direcciones detrás de `?__variant=` (ver «Rediseño: exploración») y falta
que el usuario elija una.

## Qué cambia respecto a las páginas normales

### `design-system.md`

**Tokens nuevos** (valores en `src/styles/s01_utilities/_variables.scss`, generados en `_system-tokens.scss`):

| Token                          | Valor  | Uso                                                              |
| ------------------------------ | ------ | ---------------------------------------------------------------- |
| `--dn-sys-line-height-tight`   | `1.1`  | Cifras grandes en Fraunces (totales, importes de 24-32 px).      |
| `--dn-sys-line-height-heading` | `1.2`  | Títulos en Fraunces (h1, h2, título del diálogo, nombre del header). |
| `--dn-sys-line-height-body`    | `1.5`  | Texto base: lo aplica `body` en `_reset.scss`.                   |
| `--dn-sys-radius-badge`        | `10px` | Insignias de icono de 40 px (radios concéntricos).               |
| `--dn-sys-duration-press`      | `100ms`| Transición de pulsado de `.button`, accesos directos de Inicio y «+». |
| `--dn-sys-duration-dialog-out` | `120ms`| Salida del diálogo y de su `::backdrop`.                         |
| `--dn-sys-scale-dialog-in`     | `0.96` | Escala inicial de la entrada del diálogo y final de su salida (mapa `$scale`). |

Las dos duraciones nuevas están en el mapa de duraciones y la escala en `$scale`; con «Reducir animaciones»
se anulan, igual que las demás (la escala pasa a `1`).

**Interlineado.** `body` lleva `line-height` de `--dn-sys-line-height-body`. Todo texto en Fraunces lleva
`line-height` explícito (`heading` o `tight`) mediante un token de diseño del bloque, por ejemplo
`--home-line-height-heading` o `--category-card-line-height-tight`. Bloques tocados: `home`,
`category-card`, `category-list`, `category-detail`, `category-form`, `settings`, `welcome`,
`not-found`, `app-header` y `dialog`.

**Ajuste de líneas.** `text-wrap: balance` en títulos (h1, h2 y título del diálogo) y
`text-wrap: pretty` en textos de ayuda y párrafos (`home__hint`, `settings__hint`, `settings__credits` y
textos de la bienvenida).

**Nombres largos.** Un nombre sin espacios ya no empuja el importe ni el interruptor: el nombre lleva
`min-inline-size: 0` y `overflow-wrap: anywhere`, y el importe o el interruptor, `flex: none`. Afecta a
`category-card` (`__name`, `__spent`), a las filas de `settings` (`__name`, `__value`, `__badge`) y a la fila
del interruptor de `category-form`.

**Contraste** (con colores que ya existían):

| Elemento                                   | Antes         | Ahora            |
| ------------------------------------------ | ------------- | ---------------- |
| Etiqueta «Próximamente» (`settings__badge`)| `text-muted`  | `text-secondary` |
| `::placeholder` de `dnField`               | `text-muted`  | `text-secondary` |
| Borde sin foco de `dnField`                | `border`      | `text-muted`     |
| Borde del interruptor apagado (`dnSwitch`) | `border`      | `text-muted`     |

`border` queda solo para separadores. Ningún texto usa `text-muted` sobre `surface` ni `surface-raised`.

**Un solo degradado.** El degradado radial de acento solo existe en el «+» de la barra
(`.tab-bar__add`, con su degradado lineal y su borde de acento). Ninguna otra superficie lleva brillo. Se
borran de `_variables.scss` los tokens sin uso: `tint-hero-glow`, `tint-floor-shadow` y `stop-glow`
(quedan `stop-glow-strong`, `angle-surface` y `tint-fab-*`, que usan el «+» y el logo de la bienvenida).

**Sombras en capas.** `--dn-sys-shadow-card` y `--dn-sys-shadow-raised` son ahora tres capas: anillo
`0 0 0 1px` de blanco (8 % y 10 %), sombra corta y sombra difusa. `--dn-sys-shadow-fab` no cambia. Las
superficies elevadas (`category-card`, cabecera de Inicio y `dn-dialog`) no muestran borde: llevan
`border: 1px solid transparent` (con token de diseño, p. ej. `--home-hero-border: transparent`) para que el
modo de colores forzados lo dibuje.

**Menos cajas.** Las listas agrupadas (`home__rows`, `category-list__list`, `category-detail__list`,
`settings__card`) son un fondo `surface` sin borde y sus filas ya no llevan línea separadora. Los bordes
quedan en campos, interruptor, estados seleccionados y separadores imprescindibles.

**Radios concéntricos.** Las insignias de icono de 40 px (`category-card__icon`, `home__row-icon` y las
de listado y detalle de categorías) usan `--dn-sys-radius-badge` mediante un token de diseño del bloque
(`--<bloque>-badge-radius` o `--home-row-icon-radius`), en lugar del radio de la tarjeta que las contiene.

**h2 de sección.** Todos son Fraunces de 20 px (`font-size-lg`), semibold y `line-height` `heading`:
Inicio, listado de categorías y Ajustes (antes, estos dos eran de 14 px en `text-secondary`).

**Iconos.** Se añaden `arrow-up` y `arrow-down` (línea fina de 1,5 px en cuadrícula de 24): 27 iconos
implementados.

**Texto solo para lectores de pantalla.** Nuevo bloque BEM `c-visually-hidden`
(`src/styles/s04_components/_c-visually-hidden.scss`, reenviado desde `s04_components/_index.scss`): oculta
el elemento a la vista pero lo deja en el árbol de accesibilidad (1 px, `clip-path: inset(50%)`,
`overflow: hidden`). Se usa en las regiones `role="status"` de Inicio y del buscador de añadir acceso.

**Foco y desplazamiento** (`s03_base/_reset.scss`):

- `html` lleva `scroll-padding-block` según lo que haya fijo en pantalla: si existe `dn-app-header`, arriba
  `safe-area-inset-top` + `size-app-header` + `space-4`; si existe `dn-tab-bar`, abajo
  `safe-area-inset-bottom` + `size-tab-bar` + `space-4`. Así lo enfocado no queda tapado (WCAG 2.4.11).
- `h1[tabindex='-1']` no muestra anillo de foco (`outline: none`): el foco programático del título no es un
  foco de teclado.

**Enlaces.** El enlace «Créala» del buscador de añadir acceso va subrayado
(`text-decoration: underline`, `text-underline-offset: 0.2em`), porque solo se distinguía por el color.

**Importes sin cortes.** `formatMoney` (`src/app/data/values/amount.ts`) separa la cifra y el símbolo con un espacio
duro (`\u00A0`): «30,50 €». En `category-card`, el texto «{n} % de {límite}» lleva `&nbsp;` entre `n` y `%`.
Se mantiene el formateador propio.

### Componentes compartidos (`src/app/shared/`)

- **`FocusOnNavigation`** (`focus-on-navigation/`): servicio raíz que `app.config.ts` instancia con un
  `provideAppInitializer`. En cada `NavigationEnd`, menos el de la primera carga, y tras el siguiente
  render, enfoca el primer `main h1` con `preventScroll: true`. Todos los `h1` de pantalla llevan
  `tabindex="-1"` (Inicio, listado, detalle y formulario de categorías, Ajustes, bienvenida y 404).
- **`dn-dialog`**: el cuadro lleva `overflow-y: auto` y `overscroll-behavior: contain`; un contenido alto
  hace scroll dentro del diálogo y no mueve la página de detrás. El botón de cerrar lleva
  `aria-label="Cerrar diálogo"` (antes «Cerrar»).
  - **Salida animada, solo CSS.** Cerrado, el `<dialog>` tiene `opacity: 0`, `scale` de
    `--dn-sys-scale-dialog-in` y una `transition` de `opacity`, `scale`, `display` y `overlay` (las dos
    últimas con `allow-discrete`) de `--dn-sys-duration-dialog-out`. Con `[open]`: `opacity: 1`, `scale: 1`,
    la duración de entrada (`--dn-sys-duration-fade`) y un `@starting-style` con el estado cerrado. El
    `::backdrop` hace lo mismo solo con opacidad. Sustituye a la animación `dialog-in`. No hay estado de
    cierre en TypeScript: `closed` se emite igual que antes. Con «Reducir animaciones» abre y cierra al
    instante.
  - El cuadro lleva `border: 1px solid transparent` (antes `border: 0`).
- **`dn-load-error`** (`load-error/`): error de carga con `role="alert"`: icono `warning`, el mensaje
  `LOAD_ERROR` en color `danger` y un botón de texto «Reintentar» (`data-retry`) que llama a
  `DataStore.load()`. `load()` ahora pone el estado en `loading` antes de leer, así que la pantalla pasa de
  error a carga y luego a datos. Se usa en el caso `error` de Inicio, listado, detalle y formulario de
  categorías y Ajustes.
- **Mensajes compartidos** (`messages/messages.ts`): `RETRY_HINT` («Inténtalo otra vez.»), `LOAD_ERROR`
  («No se han podido leer los datos»), `SAVE_ERROR` («No se ha podido guardar. Inténtalo otra vez.») y
  `DELETE_ERROR` («No se ha podido borrar. Inténtalo otra vez.»). Los usan Inicio, el buscador de accesos,
  detalle y formulario de categorías, Ajustes y la bienvenida.
- **`dnButton`**: transición de `transform` y `background-color` con `--dn-sys-duration-press` y
  `easing-standard` en el estado base (también anima al soltar). El fondo pulsado pasa de `background` a
  `background-color` para poder animarlo.
- **`dn-tab-bar`**: el «+» (`tab-bar__add`) lleva la misma transición de pulsado y, al pulsarlo,
  `--tab-bar-add-end` pasa de `surface` a `surface-raised`. No se usa `accent-pressed` porque el icono es de
  acento. El cambio de color del degradado no se anima (solo la escala). La etiqueta de cada pestaña (`tab-bar__label`) lleva `min-inline-size: 0`,
  `overflow-wrap: anywhere` y texto centrado, para que no desborde con letra grande.
- **`dn-icon`**: `arrow-up` y `arrow-down` (ver arriba).

### `features/home/index.md`

- **Cabecera** (`home__hero`): fondo plano `surface-raised` con `--dn-sys-shadow-raised`, sin degradados ni
  borde visible. Jerarquía: el total del mes (`home__total`) sigue siendo lo más grande (`xxl`); el mes
  (`home__title`, 14 px) y el saludo (`home__greeting`, 16 px) son secundarios, en Fraunces y
  `text-secondary`. El saludo no cambia (ni frases ni montaje).
- **Leyenda** bajo la barra: cada elemento muestra el punto de color, el nombre (`home__legend-name`, color
  de texto) y lo gastado (`home__legend-amount`, `text-secondary`, cifras tabulares). El importe sale de
  `BarSegment.spentCents` (campo nuevo que rellena `buildSegments` en `month-summary.ts`) y se formatea con
  `money()` de `home.ts`, que llama a `formatMoney` con la divisa. La barra sigue con `aria-hidden`: la
  leyenda es lo que leen los lectores de pantalla.
- **Accesos directos**: `category-card` sin borde visible y con sombra `card`; las filas de `home__rows` sin
  borde ni líneas separadoras. Insignias de 40 px con `--dn-sys-radius-badge`. Los accesos
  (`home__shortcut`) llevan transición de `transform` y `background-color` (`--dn-sys-duration-press`) y, al
  pulsar, fondo `surface-raised` además de la escala `scale-pressed`.
- **Errores y vacíos.** Si la carga falla, `<dn-load-error />`. El vacío de accesos dice «No tienes accesos
  directos. Añade una categoría para verla aquí.». Los errores de guardado usan `SAVE_ERROR`.
- **Página 404**: sin halo (`not-found__glow`) ni sombra del suelo (`not-found__floor-shadow`). La insignia
  «404» usa `text-secondary` con fondo `surface-raised` y borde `border`. La ilustración del reloj conserva
  el acento (destellos y arena).

- **Reordenar con botones.** En modo edición, cada fila lleva, además de la papelera, dos botones
  `dnButton variant="icon"`: «Subir {nombre}» (desactivado en la primera fila) y «Bajar {nombre}»
  (desactivado en la última). Llaman a `move(index, delta)` en `home.ts`, que usa
  `store.moveShortcut(index, index + delta)` igual que `drop()`; no hace nada si se guarda ya o si el
  destino se sale de la lista. Tras moverse bien, una región `role="status"` con `c-visually-hidden`
  (siempre montada, vacía al principio, `moveMessage`) dice «{nombre} movida a la posición {n} de {total}»,
  y el foco se queda en el botón pulsado (o en el otro si ese ha quedado desactivado). El asa de arrastre
  (`home__handle`) pasa a `aria-hidden="true"` y `tabindex="-1"`: solo es para el dedo. La fila lleva ahora
  4 controles de 48 px (asa, subir, bajar, quitar) y en móviles estrechos puede partir los nombres largos.
- **Foco que no se pierde.**
  - El botón de editar («Editar accesos directos») y «Listo» llevan `data-edit-toggle`: al cambiar de uno a
    otro, `toggleEditing()` mueve el foco al botón nuevo tras el siguiente render.
  - `remove()` calcula antes con `focusAfterRemove(ids, id)` (`home/focus-after-remove.ts`) la fila a la que
    ir: la siguiente, si no la anterior, si no ninguna. Tras quitar bien, el foco va al botón de quitar de
    esa fila (`data-remove`) o, si no queda ninguna, a «Añadir» (`data-add`).
  - `<dn-shortcut-add>` está siempre montado y lo gobierna `[open]`. `openAdd()` guarda el elemento
    enfocado (`addOpener`); al cerrar o al añadir, el foco vuelve a él, o al botón de editar si ya no existe
    o está desactivado.
  - Las filas llevan `data-id` para localizarlas.
- **`h1` enfocable**: el título de Inicio lleva `tabindex="-1"`.
- **Buscador de añadir acceso** (`shortcut-add`): `autocomplete="off"`, enlace «Créala» subrayado y una
  región `role="status"` con `c-visually-hidden` que dice «N resultados», «1 resultado» o «Sin resultados»
  (`resultsMessage`).

### `features/categories/index.md`

- **Listado**: h2 de sección de 20 px en Fraunces; lista sin borde ni líneas separadoras; insignias con
  `--dn-sys-radius-badge`. Sin categorías activas, además del mensaje hay un botón «Crear categoría»
  (`data-create-empty`, a `/categories/new`). Error de carga: `<dn-load-error />`.
- **Detalle**: lista de gastos sin borde ni líneas separadoras; insignia con `--dn-sys-radius-badge`. Sin
  gastos: «Aún no hay gastos este mes. Los que apuntes aparecerán aquí.». El diálogo de borrar dice «Se
  borrarán {nombre} y su límite. No se puede deshacer.» y su botón, «Borrar categoría». Errores con
  `SAVE_ERROR` y `DELETE_ERROR`; error de carga con `<dn-load-error />`.
- **Formulario**: el `<form>` ya no es una tarjeta (desaparece `category-form__card`); los campos se
  agrupan solo con espacio (`l-flex--gap-*`).
- **Formulario, accesibilidad**:
  - «Nombre» lleva el texto visible «(obligatorio)» (`category-form__required`, `text-secondary`) y
    `required`, más `autocomplete="off"`.
  - Si se guarda con errores, el foco va al primer campo con error (nombre, y si no, límite) mediante
    `focusFirstError`.
  - La etiqueta del límite lleva el símbolo de la moneda de ajustes («Límite del mes (€)»); el símbolo
    suelto junto al campo desaparece (`category-form__symbol`) y el campo ocupa todo el ancho.
  - La pista «Opcional.» de la descripción se enlaza con `aria-describedby`.
- **Selector de color** (`color-picker`): `COLOR_LABELS`, exportado, da el `aria-label` de cada opción, de
  `category-1` a `category-8`: Naranja, Coral, Malva, Lavanda, Turquesa, Verde, Mostaza y Topo (antes,
  «Color n»).
- **Formulario, errores**: carga con `<dn-load-error />` y guardado con `SAVE_ERROR`.
- **`h1` enfocables**: listado, detalle y formulario llevan `tabindex="-1"` en su título.

### `features/settings/index.md`

- Los grupos «Perfil», «Preferencias» y «Copia de seguridad» se separan con espacio (`l-flex--gap-6`), cada
  uno con su h2 de 20 px en Fraunces. El formulario del nombre ya no va en tarjeta. Las filas de
  Preferencias y Copia de seguridad (`settings__card`) son un fondo `surface` sin borde y sin líneas entre
  filas (el modificador `--rows` desaparece).

- Error de carga con `<dn-load-error />` y errores de guardado con `SAVE_ERROR`.

Ajustes, la bienvenida y la 404 solo añaden `tabindex="-1"` en su `h1` (ver `FocusOnNavigation`).

### `features/welcome/index.md`

- Sin brillo de fondo de página. El logo conserva el acento (icono, borde y degradado lineal
  `surface-raised` → `surface`) pero sin brillo radial.

## Rediseño: exploración

Todo lo de esta sección es **temporal**: existe para elegir una dirección y se borra (menos la elegida) al
promoverla. Sin `?__variant=`, la app se ve como antes.

### Las tres direcciones de Inicio

El eje es la estructura (qué ocupa Inicio y en qué orden); forma, tipografía y navegación siguen a cada
posición. Cada variante trae su propia navegación (cabecera, barra y «+») y solo tiene vista normal: el
modo edición sigue siendo el actual (`/?edit=1`, sin `__variant`). El botón de editar se ve en las tres.

| Variante | Qué domina Inicio | Fuentes | Navegación |
| -------- | ----------------- | ------- | ---------- |
| `cifra`  | Lo que te queda del mes en una cifra enorme y estrecha; debajo, lo gastado y el límite, y los accesos como filas de libro de cuentas (punto de color, nombre, barra fina, importe tabular, estado en palabras). Casi monocromo, esquinas de 0-4 px, filetes. | Archivo (`wdth` y `wght`) | Sin cabecera fija; barra inferior solo de texto con la activa marcada con color y filete; «+» como bloque cuadrado `accent` al final. |
| `dunas`  | El mes dibujado: franjas apiladas, una por categoría con gasto, de alto proporcional (con mínimo) y color de su categoría; cada franja es un enlace con nombre e importe. Encima, total y lo que queda; debajo, accesos en tarjetas de dos columnas. Máximo color, radios de 24 px o más. | Bricolage Grotesque para títulos, cifras, nombres e importes; `system-ui` para el texto pequeño (12-14 px) | Cabecera con el mes y el saludo; píldora flotante con icono y etiqueta; «+» en círculo aparte. |
| `diario` | Una frase en serif montada con los datos («Llevas X en diciembre. Te quedan Y para N días.»), con variantes sin límites, pasado y sin gastos; debajo, los accesos como índice de texto (nombre, estado en palabras e importe, con filetes y sin cajas). Mínimo color; enlaces subrayados. | Newsreader (`h1`, frase y títulos) e Instrument Sans (interfaz, etiquetas e importes, cifras tabulares) | Cabecera con «DUNA» y el botón de texto «Apuntar»; barra inferior clásica con icono y etiqueta. |

Detalles de cada una:

- **Cifra.** La línea del hero usa `budget.spentCents` («847,39 € gastados de 910,00 € de límites») para no
  contar categorías sin límite. Si te has pasado, la etiqueta dice «Te has pasado» y la cifra va en `danger`.
- **Dunas.** El texto sobre las franjas es de color `background` en las 8 categorías (contraste de 6,14 a
  10,23); `on-accent` también pasa, pero peor, y `text` no pasa. El foco de las franjas también es
  `background`. Mapa de tokens propio `$on-category-dunas`.
- **Diario.** «Apuntar» no lleva `aria-label`: el texto visible va con
  `<span class="c-visually-hidden"> gasto</span>`, de modo que el nombre accesible («Apuntar gasto») contiene
  el texto visible (WCAG 2.5.3). La frase en pasado es «Llevas X en {mes}. Te has pasado en Y.» y el último
  día del mes, «Te quedan X para hoy». La frase sale de una función pura (`month-sentence.ts`).
  `formatMoney` no pone separador de millar hasta 5 cifras («1200,00 €»).

Suelo común, igual en las tres: `<main>` con `h1 tabindex="-1"`, contraste AA medido, zonas táctiles de
48 px, estado de límite siempre con texto (las barras son `aria-hidden`), importes con `formatMoney`,
movimiento con tokens `duration-*` y `scale-*`, y las cuatro pestañas más el «+» con `aria-current="page"` en
la activa. Las navs de las variantes usan `routerLinkActiveOptions` con `queryParams: 'ignored'` para que
Inicio se marque activa con `?__variant=`.

### Cómo se abre el selector

`/?__variant=<actual|cifra|dunas|diario>`. El selector (grupo «Referencia» con «Actual» y grupo «Estructura»
con Cifra, Dunas y Diario; `<select>` cuando no cabe) cambia de variante con clic y con las flechas, y `H` lo
oculta y lo enseña (se ignoran los modificadores y los campos de texto). La URL es la fuente de verdad:
cambiar de variante sustituye `__variant` sin recargar, y un valor desconocido se trata como `actual`.
«Actual» es la Inicio de siempre, con los datos de ejemplo, como referencia.

### Ficheros del arnés

Todo en `src/app/features/home/variants/`:

| Fichero o carpeta | Qué es |
| ----------------- | ------ |
| `variants.ts` | Lista de variantes y lectura del valor de `__variant`. |
| `variant-host/` | Aloja la variante elegida a tamaño real y provee el store falso (`providers` a nivel de componente). `actual` pinta `<dn-app-header />`, `Home` y `<dn-tab-bar />`. |
| `variant-picker/` | El selector. Su CSS no usa tokens del proyecto (excepción temporal, ver «Decisiones»); su pieza es del ancho de un móvil (412 px). |
| `sample-data.ts` | `AppData` de ejemplo para el mes actual del móvil: «Alejandra», EUR, las 5 categorías predefinidas y 2 propias (una con nombre largo sin espacios), 5 accesos, 20-30 gastos y límites con una categoría pasada, otra cerca del límite, otra bien y otra sin límite. |
| `sample-store.ts` | Objeto con la forma pública de `DataStore` (`status` `'ready'`, `data` con el ejemplo; métodos sin efecto que devuelven éxito). |
| `in-variant-host.ts` | Token `IN_VARIANT_HOST`: lo provee el host para que `Home` no vuelva a pintar el host. |
| `cifra/`, `dunas/`, `diario/` | Cada variante con sus subcomponentes de fila, tarjeta, franja, cabecera y nav. |

Fuera de `variants/`, solo cambian:

- `home.html` y `home.ts`: con `__variant` en la URL, Inicio pinta el host en lugar de su contenido. Hay una
  dependencia circular `Home` ↔ `VariantHost` resuelta con `forwardRef` en `home.ts` y `variant-host.ts`, y
  `Home` evita el bucle con `IN_VARIANT_HOST` y `@defer`. Sin `forwardRef`, la app se quedaba en blanco
  (NG0919) sin que lo detectaran ni el build ni los tests. Hay que tenerlo en cuenta al promover una variante.
- `frameFor` (`src/app/app.ts`) devuelve `'full'` también cuando la URL lleva `__variant` (cualquier valor),
  para que no salgan la cabecera ni la barra de la app: cada variante pone las suyas.

### Store falso

Los datos de ejemplo existen porque no hay API para crear gastos y en el navegador Inicio sale a 0 €. El host
provee el store falso solo a sus hijos; el `DataStore` real y el JSON del móvil no se tocan.

### Fuentes y tokens provisionales

- **Fuentes** (`public/fonts/`, variables, subconjunto latin, `.woff2`, con sus avisos OFL en `OFL.txt`;
  `@font-face` en `s03_base/_typography.scss`):

  | Fichero | Ejes reales |
  | ------- | ----------- |
  | `archivo.woff2` | `wght` 100-900, `wdth` 62-125 |
  | `bricolage-grotesque.woff2` | `opsz` 12-96, `wght` 200-800, `wdth` 75-100 |
  | `newsreader.woff2` | `wght` 200-800, `opsz` 6-72 (solo normal) |
  | `instrument-sans.woff2` | `wght` 400-700, `wdth` 75-100 |

  El fichero de Bricolage con los tres ejes es el `latin-standard-normal` de Fontsource, no el `latin-full`.
  Claves nuevas en `$font-family`: `archivo`, `bricolage`, `newsreader` e `instrument`.
- **Tokens provisionales** en `_variables.scss`, con el sufijo de su variante (`cifra`, `dunas`, `diario`).
  Mapas nuevos: `$font-stretch` y `$on-category-dunas`, con su bucle en `_system-tokens.scss`. Ningún hex
  cambia ni se añade.
- **Temporal:** las fuentes sin uso, los tokens con sufijo, el selector, el host, los datos y el store de
  ejemplo y el cambio de `frameFor` se borran al elegir; las fuentes de la dirección elegida se quedan.

## Corrección pendiente en `design-system.md`

La frase «Textos y estados cumplen contraste AA (4,5:1) sobre `background` y `surface`» es falsa:
`text-muted` da 4,67:1 sobre `background`, 4,34:1 sobre `surface` y 3,95:1 sobre `surface-raised`
(`text-secondary` da 7,97, 7,40 y 6,74). Al fusionar la rama hay que reescribirla según la decisión de
contraste de abajo. En `develop` el código sigue incumpliendo esa frase.

## Decisiones

- **2026-12-20** · `text-muted` no se usa sobre `surface` ni `surface-raised` para texto; los bordes de
  controles usan `text-muted` (≥ 3:1) y `border` queda para separadores. *Por qué:* contraste medido; la
  paleta no se cambia.
- **2026-12-20** · El interlineado sale de la escala `--dn-sys-line-height-*` (`tight` 1.1, `heading` 1.2,
  `body` 1.5) y todo texto Fraunces lo declara. *Por qué:* sin interlineado definido, los títulos y las
  cifras dependían del valor por defecto del navegador.

- **2026-12-20** · El degradado con brillo de acento solo va en el «+» de la barra; las demás superficies
  son planas. *Por qué:* repetido en varias superficies hacía la interfaz genérica; en el «+» marca la
  acción principal.
- **2026-12-20** · Elevación con sombras en capas y sin borde; agrupar con espacio antes que con cajas o
  líneas. Los bordes, solo en campos, separadores y estados seleccionados. *Por qué:* reglas de
  `better-ui` y `better-layout`; demasiadas cajas iguales quitaban jerarquía.
- **2026-12-20** · Todos los h2 de sección, 20 px en Fraunces. *Por qué:* había dos estilos, y uno era más
  pequeño que el texto.
- **2026-12-20** · Los accesos directos se reordenan también con botones Subir/Bajar. *Por qué:* WCAG
  2.1.1 y 2.5.7; arrastrar no puede ser el único camino. El asa de arrastre queda solo para el dedo
  (`aria-hidden`) y el cambio se anuncia en una región `role="status"`.
- **2026-12-20** · Tras cada navegación, salvo la primera, el foco va al `h1` de la pantalla
  (`FocusOnNavigation`, `tabindex="-1"` y sin anillo). *Por qué:* WCAG 2.4.3; sin esto, el foco se queda
  en el enlace de la barra y un lector de pantalla no sabe que la pantalla ha cambiado.
- **2026-12-20** · En Inicio, `<dn-shortcut-add>` está siempre montado y lo gobierna `[open]`, y el foco
  vuelve al botón que lo abrió. *Por qué:* con `@if` el diálogo se destruía antes de cerrarse y el foco se
  perdía.
- **2026-12-20** · Todo anuncio dinámico (movimientos, número de resultados) va en una región `role="status"`
  estable con `c-visually-hidden`, montada siempre y vacía al principio. *Por qué:* los lectores de pantalla
  solo anuncian cambios en regiones que ya existían.
- **2026-12-20** · Los textos de error viven en `shared/messages` (`LOAD_ERROR`, `SAVE_ERROR`,
  `DELETE_ERROR`) y los errores de carga se muestran con `dn-load-error` (`role="alert"` y «Reintentar»).
  *Por qué:* el mismo mensaje estaba repetido en cada pantalla y sin salida para el usuario; así hay un
  único texto y un único camino de recuperación.
- **2026-12-20** · La salida del diálogo se anima solo con CSS (`@starting-style` y `transition` con
  `allow-discrete` en `display` y `overlay`), sin estado de cierre en TypeScript. *Por qué:* `closed` y el
  foco no cambian y no hay código nuevo. Si no funciona en el WebView del móvil, habrá que pasar a un
  estado de cierre que llame a `close()` al acabar la animación.
- **2026-12-20** · Lo pulsable lleva `transition` de `transform` y `background-color` en su estado base y un
  cambio de color al pulsar. *Por qué:* con la transición solo en `:active` no se anima al soltar, y con
  «Reducir animaciones» el color es la única respuesta al pulsado.
- **2026-12-20** · «Volver» y «Mover» no cambian de etiqueta. *Por qué:* el destino de «Volver» es variable
  (`GoBack` usa `location.back()` y el formulario vuelve a Inicio si viene de ahí) y el asa de «Mover» es
  `aria-hidden` (el reordenado accesible son Subir/Bajar {nombre}).
- **2026-12-20** · El logo puede llevar el acento aunque no sea interactivo; ningún otro elemento no
  interactivo lo lleva (la insignia «404» usa `text-secondary`). *Por qué:* es la marca.

- **2026-12-20** · Las direcciones del rediseño se exploran como variantes de Inicio detrás de
  `?__variant=`, con datos de ejemplo y un store falso provisto solo por el host. *Por qué:* juzgar sobre la
  app real sin tocar `DataStore` ni los datos del móvil.
- **2026-12-20** · El selector de variantes queda fuera del sistema de diseño (sin tokens) como excepción
  temporal, y se borra al elegir. *Por qué:* un selector con el aspecto de la app se confunde con lo que se
  juzga.

## Pendiente de revisar

- Comprobación visual a 360 px de Inicio, Categorías (listado, detalle y formulario), Ajustes, bienvenida y
  404: no se ha hecho (sin navegador). Revisarla en el móvil.
- Recorrido solo con teclado (reordenar con Subir/Bajar, entrar y salir del modo edición, añadir un acceso,
  guardar el formulario con el nombre vacío y cambiar de pestaña) y comprobación de la barra y de los
  textos a 200 %: no se han hecho (sin navegador). Los tests cubren la lógica, no el recorrido real.
- La fila de acceso en modo edición lleva 4 controles de 48 px: puede partir los nombres en móviles
  estrechos. Revisarlo en el móvil.
- La ilustración de la 404 conserva el acento (destellos y arena); solo se le ha quitado el halo y la
  sombra del suelo.
- Salida del diálogo: abrir y cerrar con y sin «Reducir animaciones» y en el WebView Android. No se ha
  visto en un navegador. Probarlo en el móvil.
- «Reintentar»: forzar un error de carga y comprobar que pasa por la carga y recupera los datos (solo
  cubierto por tests).
- Estados vacíos nuevos (listado, detalle e Inicio) y pulsado de botones, accesos y «+»: sin ver en el móvil.
- `home.scss` supera el presupuesto de 6 kB (~8 kB): el aviso del build ya existía antes de esta rama.
- Rediseño, exploración (las tres variantes no se han visto en el móvil; el usuario las juzga):
  - No se pudo fijar 360 px de ventana en Chrome: se usó un iframe de 360 px (stage de las variantes de
    312 px por el padding de 24 px que pide el selector).
  - Dunas y Diario al 200 % solo se midieron por `scrollWidth`, sin captura.
  - La nav fija de las variantes queda al final del stage (por el `transform` del stage), no pegada a la
    pantalla.
  - «Actual» dentro del host desborda al 200 % (cabecera y leyenda que ya existían); no corregido.
  - Cada `home.scss` sigue con el aviso previo de presupuesto (7,97 kB).
  - Los filetes y el track de las barras de Cifra (`border` sobre `background`, 1,48:1) no llegan a 3:1:
    es decorativo (barra `aria-hidden`; el estado va en texto).
  - Las navegaciones que solo cambian `__variant` disparan view transitions y `FocusOnNavigation`; no
    corregido.
