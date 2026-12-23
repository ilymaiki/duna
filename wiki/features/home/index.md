---
description: "Página principal y shell: marcos de pestañas y pantalla completa, transiciones entre pantallas y reducir animaciones, header fijo con logo y fecha, saludo con frases según el contexto, resumen del mes con lo gastado, lo que queda y barra por categorías, accesos directos editables (tarjetas pulsables con lo que queda del límite, modo edición con arrastre, modal de añadir y «Créala»), barra inferior de 5 posiciones, rutas, página 404 («no encontrada») y botón atrás de Android."
---

# Página principal

Pantalla de inicio (`/`), en `src/app/features/home/`: la página en `pages/home/`, `dn-month-card`,
`dn-shortcut-list` y `dn-shortcut-add` en `components/`, y el saludo en `logic/`. Lee el estado de `DataStore` (ver
[data](../data/index.md)) y escribe solo para editar los accesos directos (ver
[Accesos directos](#accesos-directos)). También se eligen al crear una categoría en
[Categorías](../categories/index.md). La lógica de negocio de límites está en `schema/logic.md`.

## Shell

La app es **una sola pantalla con pestañas**: `app.html` pinta el header arriba y la barra inferior
abajo, y en medio (`app__content`) un único `<router-outlet>` cambia solo el contenido. El shell reserva
el hueco de las dos barras fijas y de las zonas seguras (`padding` con `size-14`, `size-16` y
`env(safe-area-inset-*)`); las páginas no lo calculan. Bajo el contenido queda un aire extra de `space-8` sobre la barra inferior (arriba, `space-4`).
La barra inferior **se esconde mientras hay un campo de texto con el foco** (`TabBar`, clase `tab-bar--typing`;
qué campos abren el teclado lo dice `opensKeyboard`, en `shared/keyboard/`, que también usa `dn-dialog`): al abrir el teclado Android reduce la pantalla y la barra, fija abajo, subía sobre él. Los interruptores, casillas y botones no la esconden.

`frameFor(url)` (en `app.ts`, con test) decide el marco de cada pantalla:

| Marco  | Pantallas                                   | Qué pinta el shell                                   |
| ------ | ------------------------------------------- | ---------------------------------------------------- |
| `tabs` | Todas menos la bienvenida                   | Header, contenido con sus huecos y barra inferior    |
| `full` | [`/welcome`](../welcome/index.md)           | Solo el contenido, sin huecos (`app--full`)          |

Hasta que acaba la primera navegación no se pinta ninguna barra, para que la bienvenida no parpadee con
el marco de pestañas.

### Transiciones entre pantallas

`withViewTransitions(VIEW_TRANSITION_OPTIONS)` en `app.config.ts` (View Transitions del navegador, sin
dependencias). Estilos en `src/styles/s03_base/_motion.scss`.

| Caso                         | Qué se ve                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------ |
| Cambiar de pestaña           | Fundido del contenido (`duration-4`, 400 ms, `easing-standard`). Header y barra tienen su propio `view-transition-name` y no se mueven. |
| Salir de la bienvenida («Empezar» o «Saltar») | Más lenta (`duration-6`, 600 ms): la bienvenida se encoge mientras se va, Inicio entra subiendo y header y barra aparecen con un fundido. Va con la clase `welcome-transition` en `<html>`, que se quita al acabar. |
| Primera pantalla al abrir    | Sin transición (`skipInitialTransition`).                                            |
| Animaciones reducidas        | Sin transición (`skipTransition()`), ver abajo.                                      |
| Entrar o salir de una ruta modal, o mismo destino con otra URL | Sin transición (`skipTransition()`): el diálogo se anima solo y la View Transition pintaría el header por encima de su fondo oscurecido. |

**Rutas modales.** `MODAL_ROUTE_PATHS` (`app.config.ts`) lista las rutas que son un diálogo: `categories/new`,
`categories/:id`, `categories/:id/edit`, `expenses/new`, `expenses/:id` y `expenses/:id/edit`. **Toda ruta modal nueva se añade a esa lista**; si
no, la View Transition se pinta por encima del modal. Con `expenses/new` fuera de la lista, en el móvil el
header se veía a medio cargar al abrir «+».

### Reducir animaciones

Servicio `ReduceMotion` (`src/app/shared/reduce-motion/`). Son **dos ajustes separados** que no se tocan
entre sí:

- `system`: el móvil pide reducir (`prefers-reduced-motion: reduce`, escucha sus cambios).
- `setting`: «Reducir animaciones» de [Ajustes](../settings/index.md) (`settings.reduceMotion`).
- `active` = `system || setting`. Pone la clase `reduce-motion` en `<html>` y decide `skipTransition()`.

Con la clase (o con la media query del sistema) todos los `--dn-sys-duration-*` pasan a `0s` y los
`--dn-sys-scale-*` a `1`, y los `::view-transition-*` van sin animación. Por eso todo movimiento usa esos
tokens. La única excepción es `duration-kept-6` (ver [design-system](../../design-system.md)).

### Header

`dn-app-header` (`src/app/shared/app-header/`), fijo arriba en todas las pestañas:

- Izquierda: logo provisional (icono `logo` en un cuadrado tintado) y «DUNA» en Roboto Serif.
- Derecha: la fecha de hoy del móvil, `capitalizedWeekdayDayMonthLabel(date)` → `Sábado, 19 de diciembre`, dentro de un
  `<time datetime="2026-12-19">` (`isoDate`). Las dos funciones son de `data/values/dates/` (ver [data](../data/index.md)).
- La fecha se calcula al crear el header: si la app sigue abierta al cambiar de día, no se actualiza.

## Qué muestra

- **Saludo** (ver [más abajo](#saludo)): una frase grande en Roboto Serif encima de la cabecera, solo con los
  datos cargados.
- **Cabecera** (`dn-month-card`, `components/month-card/`; tarjeta de fondo plano `surface-raised`): el mes actual en Unbounded (`Diciembre 2026`, token `numeric`) y,
  dos columnas con la misma estructura (etiqueta, cifra y nota), alineadas por arriba. Las cifras van en
  Unbounded y **siempre comparten fila**: miden `font-size-8` y, si son largas, las dos se encogen por igual según
  el ancho libre y sus caracteres. Si hay presupuesto pero hoy no hay gasto, el total ocupa el alto de
  cifra y nota (`month-card__stats--tall`): crece hasta `font-size-15` si cabe, y la cifra derecha baja a `font-size-6`:
  - Izquierda: «Gastado este mes» y el total, con la divisa de `settings`.
    Debajo, si hay gasto con la fecha de hoy, una nota «Hoy: 30,50 €» (`today` en `home.ts`, que calcula los textos y se los pasa a la tarjeta). Antes era una
    frase del saludo y lo sustituía; el saludo ya no depende del gasto de hoy.
  - Derecha, si hay presupuesto (`summary.budget`, ver [Resumen del mes](#resumen-del-mes)): «Te queda»,
    lo que queda y «de 250,00 € de límites». Si se ha pasado: «Excedido» y la
    cantidad en positivo, en color `danger` (`month-card__stat--over`).
  - Sin ningún límite: debajo, «Pon un límite a una categoría para ver lo que te queda.».

  Debajo, una **barra segmentada**
  que reparte el total entre las categorías activas con gasto (color de cada categoría) y una leyenda de
  puntos de color con sus nombres. Con total 0, la barra queda vacía y sin leyenda.
- **Accesos directos**: bajo la cabecera, el título «Fijadas» y la lista de tarjetas (ver
  [Accesos directos](#accesos-directos)). La cabecera, el presupuesto, la barra segmentada y el saludo
  **no** dependen de ellos: cuentan todas las categorías activas.
- El header y la barra inferior son del [shell](#shell), no de esta página.

El mes y «hoy» son los del móvil (`monthKey(new Date())`).

## Saludo

Funciones puras en `logic/greeting.ts` (con test). `pickGreeting(context, roll)` elige una frase entre las que
encajan con el contexto: nombre, fecha y hora del móvil y estado de los límites de las categorías activas.

- **Easter egg**: `EASTER_EGGS` (en `greeting.ts`) guarda grupos de nombres con sus propias frases (`ilymaiki`, `nekan`/`neklock`, `nepro`/`nepro_todo`, `elmachote97`, `vicvenpet`/`vensis`). El nombre escrito se normaliza antes de comparar (sin mayúsculas, sin `@` y sin espacios en los extremos), así que en `names` van en minúsculas y sin `@`; `{n}` en una frase es el nombre. Si el nombre coincide, sus frases se añaden a las normales (no las sustituyen), así que salen de vez en cuando; un grupo con `phrases: []` no cambia nada. Para añadir frases o nombres basta editar ese array.
- **Primera vez**: al terminar la [bienvenida](../welcome/index.md) con un nombre de easter egg, el primer saludo de Inicio sale **siempre** de sus frases (no de las normales). Lo avisa `FirstGreeting` (`shared/first-greeting/`): la bienvenida lo marca y Inicio lo recoge una sola vez (`pickGreeting(context, roll, firstVisit)`). También vale tras «Borrar todo», que vuelve a la bienvenida.
- **Frases largas**: cualquier saludo de más de 24 caracteres (`LONG_GREETING_LENGTH`) no cabe en una línea: se muestra más pequeño (`c-heading--section`, `font-size-6`) y con salto de línea en vez de cortarse con «…» (`g--truncate`). Vale para todas las frases, no solo las del easter egg.

- **Una frase por arranque**: `roll` es un `Math.random()` que se toma una vez al cargar el módulo de la
  página (`LAUNCH_ROLL`). Al cambiar de pestaña y volver, la frase no cambia; al cambiar el nombre en
  Ajustes, sale con el nombre nuevo. Volver a la app desde segundo plano no cuenta como arrancar.
- Todas las frases que encajan tienen la misma probabilidad.
- Las frases habituales son cortas para que quepan en **una línea** en un móvil estrecho (~20 caracteres más el
  nombre), con puntos suspensivos como red de seguridad; las largas, ver arriba.

| Cuándo                                | Frases                                                        |
| ------------------------------------- | ------------------------------------------------------------- |
| Siempre                               | «Hola, X», «¿Qué tal, X?», «¿Gasto hoy, X?», «Cuentas claras, X», «¿Anotamos, X?», «Paso a paso, X», «Vamos a ello, X», «A ver qué hay, X», «Listo para hoy, X» |
| De 6:00 a 12:59                       | «Buenos días, X», «¡Buen día, X!», «Despierta, X»         |
| De 13:00 a 20:59                      | «Buenas tardes, X», «¿Cómo va hoy, X?», «Vamos con hoy, X» |
| De 21:00 a 5:59                       | «Buenas noches, X», «¿Repaso, X?», «Cierra el día, X» |
| Viernes                               | «¡Por fin viernes, X!»                                        |
| Sábado y domingo                      | «Buen finde, X», «¿Plan barato, X?»                |
| Días 1 a 3 del mes                    | «Mes nuevo, X»                             |
| Últimos 3 días del mes                | «Recta final, X»                                      |
| Algún límite superado                 | «Ojo, X: te pasaste»                              |
| Si no, alguno cerca del límite        | «X, límite justo»                                    |
| Si no, hay límites y todos van bien   | «Todo en orden, X»                                        |

El nombre es opcional: sin él, la frase sale sin el nombre y sin su coma («¿Gasto hoy?», «Límite
justo»). Hay un test que recorre todas las frases sin nombre.

## Resumen del mes

`summarizeMonth`, `buildBudget`, `limitStatus` y `limitPercent` están en `data/categories/` (ver
[data](../data/index.md#validación-y-conversión)). El título del mes sale de `capitalizedMonthYearLabel`.

`buildSegments(categories, totalCents)` → `BarSegment[]` (`id`, `name`, `color`, `permille`), en
`components/month-card/month-card-segments.ts` (con test): solo las categorías con gasto. Cada ancho va en
tantos por mil, como diferencia de repartos acumulados redondeados hacia abajo: el redondeo no se acumula y la
suma es siempre `<= 1000`. Total 0 → lista vacía. Como solo reparte las categorías activas, con gasto en
categorías archivadas la barra puede quedar parcialmente vacía.

## Accesos directos

Hasta 5 categorías (`MAX_SHORTCUTS`, ver [data](../data/index.md)) que el usuario elige y ordena. Solo
se pintan con `DataStore.status()` en `ready`.

`shortcutCards(categories, shortcuts)` (`components/shortcut-list/shortcut-cards.ts`, con test) toma las `CategorySummary` de
`summary().categories` en el orden de `shortcuts` y salta las que no estén.

**Título.** `h2` «Fijadas» y, a la derecha, un botón de icono `edit` («Editar fijadas»).
En edición pasa a «Listo» (`text`), que solo sale del modo: no hay «Cancelar» porque cada cambio ya está
guardado. El estado de edición es una signal de `Home`. También se entra con `/?edit=1`: al leerlo, `Home`
navega a `/` con `replaceUrl` para quitar el parámetro. `/?edit=1&add=1` entra además con el modal de
añadir abierto.

**Lista.** `dn-shortcut-list` (`components/shortcut-list/`) pinta las tarjetas. Entradas `cards`, `currency`,
`moneyFormat`, `editing`, `saving` y `added` (ids recién fijados); salidas `removed`, `moved` y `entered`. No
escribe: `Home` llama a `DataStore`.

**Modo normal.** Cada fijada es un enlace (`<a>`) a `/categories/:id` que envuelve a
`dn-category-card` ([tarjeta](#tarjeta-de-categoría)), con foco visible (anillo `accent`) y `scale-7`
al pulsar. Sin fijadas: «No tienes fijadas» y un botón «Añadir» que abre el modal.

**Modo edición (animado).** Las mismas tarjetas compactas siguen en un `cdkDropList`
(`@angular/cdk/drag-drop`, solo aquí). Aparecen con `duration-4` el asa `grip` a la izquierda
(`cdkDragHandle`, `aria-label` «Mover») y la X a la derecha. Fuera de edición las dos llevan `inert`.

- La X (`aria-label` «Quitar <nombre> de fijadas») llama a `removeShortcut`: quita la fijada, no borra la
  categoría.
- Al soltar, `moveShortcut(previousIndex, currentIndex)` (nada si no cambia de sitio). Solo se reordena
  arrastrando desde el asa, sin flechas. La vista previa del arrastre se pinta fuera de la lista: conserva el
  estilo del asa y oculta la X.
- Cada cambio se guarda al momento. Mientras guarda, «Quitar» y «Añadir» salen desactivados; si falla:
  «No se ha podido guardar».
- Debajo, botón «Añadir» (icono `add`). Con 5 queda desactivado y aparece «Máximo 5».
- Los estilos de arrastre (`cdk-drag-*`) están en `s02_vendor` (ver [design-system](../../design-system.md)).

**Modal «Añadir».** `dn-shortcut-add` (`components/shortcut-add/`) sobre `dn-dialog`, con el título «Añadir
fijada». `Home` guarda la búsqueda y el estado de guardado; el componente solo pinta y emite
(`closed`, `queryChange`, `add`).

- Buscador `input type="search"` con icono `search` y «Buscar categoría».
- `availableForShortcut(categories, shortcuts, query)` (`components/shortcut-add/shortcut-options.ts`, con test): categorías
  activas que aún no son acceso directo, en el orden del JSON, filtradas por nombre sin mayúsculas ni
  tildes (`categoryNameKey`). Búsqueda vacía: todas.
- Cada resultado es un botón con icono y nombre que llama a `addShortcut` y, al guardar, **cierra el
  modal** (la nueva sale al final de la lista). Sin resultados: «No hay categorías» o, con búsqueda,
  «No hay resultados». Si falla: «No se ha podido guardar» y se queda abierto.
- **Selección múltiple.** Mantener pulsada una categoría (450 ms) la deja seleccionada; desde ahí cada toque
  marca o desmarca (máximo los huecos libres de fijadas, `slots`). Aparece «Añadir (n)» (emite `addMany`;
  `Home.addShortcuts` las guarda una a una y cierra el modal) y «Cancelar». Sin selección, un toque añade
  una sola como antes. Los botones ocupan el mismo hueco que «¿No existe la categoría…? Créala» (se intercambian en una celda de rejilla), así el modal no se mueve ni deja espacio vacío.
- **Páginas de 5.** Con más de cinco resultados se ve de cinco en cinco, con flechas «Anteriores» y
  «Siguientes» y «1 / 3» bajo la lista. La lista mantiene el alto de cinco filas para que el modal no cambie
  de tamaño. La selección se conserva entre páginas; al escribir en el buscador se vuelve a la primera.
- Siempre al final: «¿No existe la categoría que buscas? Créala», enlace a
  `/categories/new?from=home&name=<búsqueda>` (sin `name` si está vacía).

**Flujo «Créala».** El [formulario de categoría](../categories/index.md#formulario) con `from=home` no
lleva el interruptor y crea la categoría **sin** acceso directo. Al guardar, el formulario deja paso a otro modal como en cualquier
relevo de modales (`leaveTop`) y aparece «¿Fijar categoría?» con «Sí» y «No». «Sí» la fija y navega a
`/?edit=1` con `replaceUrl`: vuelve a Inicio en modo edición con la nueva al final. «No», la X o el atrás de
Android navegan a `/?edit=1&add=1` (de vuelta al modal de añadir, con la categoría ya creada en la lista). Con «Cancelar», «Volver» o el atrás de Android
(`backAction` devuelve `'home-edit'`) navega a `/?edit=1&add=1`: vuelve a Inicio en edición con el modal de
añadir abierto, para elegir otra. Al cerrar (X, «Cancelar» vía `dialog.close()`, atrás de Android) el formulario (`from=home`) se copia en un fantasma que se queda en pantalla con el fondo oscuro (`dialog--ghost-dim`) hasta que Inicio abre su modal. En todo relevo entre modales (también los de Categorías) el modal nuevo nace opaco y con su tamaño final (`dialog--morph`, sin animar el alto) y el fantasma del anterior se desvanece encima a la vez, rápido (`MORPH_FADE` en `dialog-ghost.ts`). Al cerrar el formulario hacia Inicio, el panel del fantasma empieza a desvanecerse al momento (`fadeGhostPanel`) y solo el fondo oscuro espera a que Inicio abra su modal. Si Inicio nunca abre su modal, el fantasma se retira a los 2 s. El fondo oscuro nunca se suma ni baja (`dialog--backdrop-off`, `OpenDialogs.releaseDimGhost`). Al volver así (`?add=1`), «Añadir» no entra animado (`c-actions--entering` no se pone). La navegación con la que Inicio quita `?edit=1&add=1` de la URL no lanza transición de vista (`app.config.ts`: se omite si origen y destino son la misma pantalla): pintaría el header y la barra por encima del fondo oscuro del modal. El fantasma necesita los estilos de los componentes ya destruidos, por eso `app.config.ts` desactiva `REMOVE_STYLES_ON_COMPONENT_DESTROY` (si no, los iconos salían en blanco). Atrás en Inicio sigue cerrando la app.

**Animación al fijar y al quitar.** Al fijar, la fila nueva abre su hueco (lo de debajo, el botón
«Añadir», baja) y luego la tarjeta aparece con un fundido; al quitar, la tarjeta se desvanece y luego su fila
se cierra (`playRemoval` en `shortcut-list.ts`). Es la misma animación en espejo, ~480 ms; al fijar, el fundido de la tarjeta espera 200 ms (`duration-2`, nada al reducir animaciones).

## Tarjeta de categoría

`dn-category-card` (`features/categories/components/category-card/`; la usan Inicio y el detalle de categoría). Es un `<article>` que no se pulsa por sí mismo: en Inicio va dentro
del enlace del [acceso directo](#accesos-directos). Lleva borde fino y sombra
sutil; el icono va en un contenedor tintado con el color de la categoría y lo gastado en Unbounded. La
barra, más gruesa y redondeada, toma el color del estado del límite, no el de la categoría.

| Caso       | Contenido                                                                             |
| ---------- | ------------------------------------------------------------------------------------- |
| Sin límite | Icono en contenedor tintado, nombre y lo gastado. Sin barra ni porcentaje.            |
| Con límite | Lo anterior, más una línea con «Quedan X» (a la izquierda) y «N % de L» (a la derecha), y una barra (`role="progressbar"`, tope 100 %). Pasado el límite: «Excedido X» en color `danger`. |

**Modo compacto** (`compact`, el que usa Inicio; el detalle de categoría usa `bare`). Para que los 5
accesos directos con límite quepan sin hacer scroll: una rejilla con el icono (36 px) a la izquierda,
y a su derecha el nombre y lo gastado, la barra (8 px) debajo y la línea «Quedan X» / «N % de L» bajo la
barra. 8 px entre tarjetas. Sin detalles (sin límite o en edición), la primera fila se queda con todo el alto
(`grid-template-rows: 1fr 0fr`) para que el nombre siga centrado con el icono: con dos filas `auto` subiría. El relleno vertical y los huecos internos **dependen del alto de la pantalla**:
mínimos (`space-2` y `space-1`) hasta 864 px (`size-216`) y crecen hasta `space-3` y `space-2` en pantallas más altas.
El resumen no se comprime. Por debajo de unos 850 px de alto no caben las cinco y **Inicio hace scroll**, solo lo que falta. El texto «Cerca del límite» / «Límite superado» queda solo
para lectores de pantalla; el estado se ve por el color de la barra y por «Excedido X».

La línea bajo la barra **nunca se parte**: si no cabe, encoge la letra (por eso se cuentan sus caracteres). Lo gastado encoge a partir de 11
caracteres para dejar sitio al nombre.

Estado del límite (la barra y el texto cambian de color):

| Gastado       | Estado    | Texto (con icono `warning`) |
| ------------- | --------- | --------------------------- |
| Menos del 80 %| `success` | Ninguno                     |
| 80 % a 100 %  | `warning` | «Cerca del límite»          |
| Más del 100 % | `danger`  | «Límite superado»           |

Un límite de 0 con gasto es `danger`; con gasto 0, `success`.

## Estados de la página

| `DataStore.status()` | Qué se ve                                                                      |
| -------------------- | ------------------------------------------------------------------------------ |
| `loading`            | Solo el título del mes (el arranque espera a la carga). Sin «+».               |
| `ready`              | Cabecera completa, tarjetas de los accesos directos y «+» en la barra inferior. |
| `error`              | «No se han podido leer los datos» con icono `warning`. Sin lista ni «+».       |

## Barra inferior de pestañas

`dn-tab-bar` (`src/app/shared/tab-bar/`), en el shell (`app.html`) bajo el contenido: visible en
todas las rutas, fija abajo, de alto `size-16` más la zona segura inferior. Cinco columnas iguales,
con el «+» en el centro y dos pestañas a cada lado.

La pestaña activa la calcula `activeTab(url, background)` (`active-tab.ts`, con test): si la ruta es un
modal (detalle o formulario de categoría, o de gasto: `/expenses/new`, `/expenses/:id`), cuenta la **página de debajo** (`BackgroundPage.url`), no la
ruta del modal. Así, un modal abierto desde Inicio deja «Inicio» marcada y no salta a «Categorías».

| Posición | Elemento                              | Ruta            |
| -------- | ------------------------------------- | --------------- |
| 1        | Inicio (icono `home`)                 | `/`             |
| 2        | Categorías (icono `categories`)       | `/categories`   |
| 3        | «+» central destacado, «Añadir gasto» | `/expenses/new` |
| 4        | Historial (icono `calendar`)          | `/history`      |
| 5        | Ajustes (icono `settings`)            | `/settings`     |

- La pestaña activa va en color `accent` y con `aria-current="page"` (Inicio solo con la ruta exacta `/`).
- El «+» es un botón redondo (`size-14`) con **el mismo fondo que la cabecera**: plano
  `surface-raised`, sin degradado ni brillo. Borde fino de `accent` al `tint-7` (35 %), icono `accent` y sombra
  `shadow-3`. Se probó un borde más tenue y un círculo liso sin borde ni brillo, y quedaba peor. Su centro queda en el borde superior de la barra. Solo aparece con
  `DataStore.status() === 'ready'`; si no, el hueco queda vacío.

## Rutas y página 404 («no encontrada»)

Todas cargan con `loadComponent` y llevan `title` en español (`src/app/app.routes.ts`). Las pestañas
cuelgan de una ruta padre `''` sin componente con `canActivateChild: [requireWelcome]`; la bienvenida va
aparte (guards en [bienvenida](../welcome/index.md#guards)). Las pantallas de `categories` están en
[Categorías](../categories/index.md) y `expenses/new`, un modal bajo `ModalLayout` como los de categoría, en
[Gastos](../expenses/index.md), y `history` en [Historial](../history/index.md).

| Ruta            | Página           | `title`          |
| --------------- | ---------------- | ---------------- |
| `welcome`       | `Welcome`        | Bienvenida       |
| `''`            | `Home`           | DUNA             |
| `categories`    | `CategoryList`   | Categorías       |
| `categories/new` | `CategoryForm`  | Nueva categoría  |
| `categories/:id` | `CategoryDetail` | Categoría       |
| `categories/:id/edit` | `CategoryForm` | Editar categoría |
| `categories/archived` | `CategoryArchived` | Archivadas |
| `history`       | `History`        | Historial        |
| `settings`      | `Settings`       | Ajustes          |
| `expenses/new`  | `ExpenseForm`    | Añadir gasto     |
| `expenses/:id`  | `ExpenseDetail`  | Gasto            |
| `expenses/:id/edit` | `ExpenseForm` | Editar gasto    |
| `**`            | `NotFound`       | Página no encontrada |

### Modales y página de debajo

Los modales con ruta cuelgan de `ModalLayout`, que pinta debajo la página desde la que se abrieron:
`BackgroundPage` guarda su URL (`url`) y su componente (`current()`) mientras la ruta no sea de modal
(`isDialogUrl`). Como el modal tiene su propia URL, el `ActivatedRoute` de la página de debajo vería una
query vacía. Para las páginas que dependen de su query, `BackgroundPage.queryParamMap()` devuelve la de la
página de debajo y `ModalLayout` la ofrece con el token `BACKGROUND_QUERY` en un `Injector` hijo de la
página. Es opt-in: solo [`History`](../history/index.md) lo lee, para no filtrar el filtro del Historial;
Inicio sigue con su `ActivatedRoute` y sus `?edit=`/`?add=`.

`NotFound` (`src/app/features/not-found/pages/not-found/`) solo pinta `dn-not-found-message`
(`components/not-found-message/`), que es también lo que muestran las páginas de categorías y gastos cuando el
id no existe: así ninguna importa una página ajena. Es, dentro del contenido de la pestaña, una ilustración SVG
(`dn-not-found-illustration`, `components/not-found-illustration/`) de un reloj de arena roto, con un detalle intermedio: medallón con el degradado y el brillo de acento del
resumen de Inicio, armazón dorado con degradados, cristal translúcido con un brillo y una rotura, arena que
se sale al suelo, dos cristales y dos destellos. Debajo, una etiqueta «Error 404», el título «Página no encontrada», la
frase «Se ha roto el reloj: esta pantalla no existe o todavía no está lista.» y el botón principal «Volver a
inicio» con el icono `home`, que lleva a `/`.

## Botón atrás de Android

En `src/app/app.ts`, solo en plataforma nativa (`Capacitor.isNativePlatform()`), con `@capacitor/app`:

`backAction(url)` (en `app.ts`, con test) decide qué hace, ignorando `?` y `#`. Antes,
`resolveBack(url, dialogs)` (con test) mira si `OpenDialogs` tiene algún diálogo abierto: si lo hay,
cierra el de arriba (`closeTop()`) y devuelve `'dialog'`, sin navegar; si no, delega en `backAction`.

| Acción | Cuándo                                         | Qué hace                         |
| ------ | ---------------------------------------------- | -------------------------------- |
| `dialog` | Hay algún diálogo abierto                    | Cierra el de arriba y no navega  |
| `back` | `/categories/<algo>` (detalle, `new`, `edit`) sin `from=home` | `GoBack.go()`: pantalla anterior |
| `home-edit` | `/categories/<algo>` con `from=home` (`cameFromHomeDialog`, en `shared/dialog/open-dialogs.ts`) | Navega a `/?edit=1&add=1` con `replaceUrl` |
| `home` | Cualquier otra pestaña distinta de `/`         | Navega a `/`                     |
| `exit` | `/` y la bienvenida (marco `full`)             | Cierra la app (`exitApp()`)      |

`GoBack` (`src/app/shared/go-back/go-back.ts`) es un servicio con `go(fallback = '/categories')`: si hubo
una navegación anterior en la app (`router.lastSuccessfulNavigation()?.previousNavigation`) llama a
`Location.back()`; si no, navega a la ruta de respaldo. Lo usan este botón atrás y los botones «Volver» y
«Cancelar» de Categorías y Gastos.

- El listener se quita al destruir el componente. No tiene test (en jsdom no es nativa).

## Decisiones

- **2026-12-19** · El botón atrás vuelve a la pantalla anterior dentro de `/categories/...`; en las pestañas lleva a `/` y en `/` cierra la app.
  *Por qué:* desde un detalle abierto en Categorías, ir a Inicio desorientaba.
- **2026-12-19** · El botón atrás cierra primero el diálogo abierto (el de arriba) y no navega ni cierra la app.
  *Por qué:* un diálogo es modal; atrás debe cerrarlo antes de salir de la pantalla, igual que Esc.
- **2026-12-19** · Saludo con frases según el contexto, una por arranque, encima del resumen de Inicio (no en el header).
  *Por qué:* el usuario lo quería como el saludo de Claude al abrir el chat; en el header no luciría.
- **2026-12-19** · El «+» usa el fondo de la cabecera (oscuro con brillo de acento, más intenso), sin aro.
  *Por qué:* el arena plano llamaba poco; se probó un degradado arena → naranja con aro oscuro y al usuario no le gustó.
- **2026-12-19** · Junto a lo gastado se ve lo que queda: por categoría (límite − gastado) y en la cabecera (suma de los límites − lo gastado en esas categorías). Pasado el límite se dice cuánto, en rojo.
  *Por qué:* el usuario solo veía lo gastado y nunca sabía lo que le quedaba. No hay límite global, así que la cabecera suma los de cada categoría.

- **2026-12-19** · Una sola pantalla con pestañas: header y barra fijos en el shell, y solo cambia el contenido. Se mantienen las rutas del router por debajo.
  *Por qué:* el usuario quiere que todo esté en la misma página; las rutas siguen sirviendo para el botón atrás y el `title`.
- **2026-12-19** · Barra inferior de cinco posiciones: Inicio · Categorías · «+» · Historial · Ajustes.
  *Por qué:* con cuatro el «+» no quedaba centrado. Categorías (gestionar categorías y límites) es la que faltaba; Ajustes queda para divisa y copia de seguridad.
- **2026-12-19** · Header fijo con logo, «DUNA» y la fecha de hoy. El mes («Diciembre 2026») se queda en el resumen.
  *Por qué:* da identidad y contexto en todas las pestañas sin repetir el mes.

- **2026-12-19** · Estado del límite: menos del 80 % correcto, del 80 al 100 % aviso, más del 100 % superado; siempre con texto además del color.
  *Por qué:* el design-system tiene tres estados y el aviso permite reaccionar antes de pasarse.
- **2026-12-19** · Las rutas desconocidas y los ids que no existen muestran el mismo contenido 404 («no encontrada»).
  *Por qué:* un solo «no encontrado» en toda la app, sin páginas provisionales repetidas.
- **2026-12-19** · Navegación por barra inferior de pestañas con «+» central, en lugar de iconos en la cabecera.
  *Por qué:* el usuario veía la página plana, como un panel de administración, y la barra da acceso permanente a los apartados con una mano.
- **2026-12-19** · El resumen del mes lleva una barra segmentada por categorías, no una barra contra límites.
  *Por qué:* no hay un límite global; se reparte lo gastado.

- **2026-12-19** · Fundido entre pestañas y una transición propia, más lenta, al salir de la bienvenida.
  *Por qué:* lo pidió el usuario; salir de la bienvenida es el inicio de la app y merece más presencia.
- **2026-12-20** · Los modales con ruta (detalle y formulario de categoría) mantienen la página de debajo visible, en vez de dejar solo el fondo mientras se cierran.
  *Por qué:* lo pidió el usuario; era feo ver la pestaña desaparecer y reaparecer. Ver [Detalle](../categories/index.md#detalle) y el criterio de animaciones en [design-system](../../design-system.md).
- **2026-12-19** · Reducir animaciones: el ajuste del móvil y el de la app van separados; si el móvil las quita, el de la app sale bloqueado. Se anulan por tokens, sin `!important`.
  *Por qué:* el usuario no quiere que se mezclen en un solo valor; `styles.md` reserva `!important` a `g--`.

- **2026-12-20** · Fijadas sube un poco: el saludo deja `space-3` debajo y el resumen del mes `space-2`.
  *Por qué:* con los 5 fijados el «+» quedaba demasiado cerca del quinto; el usuario pidió más aire.
- **2026-12-22** · Los importes largos encogen la letra; no apilan las columnas ni parten líneas. Pasado el límite se dice con una palabra, «Excedido».
  *Por qué:* lo pidió el usuario: al bajar de línea las tarjetas crecían y tapaban lo de abajo.
- **2026-12-22** · Para que quepan los 5 fijados solo se ajustan las tarjetas, según el alto de la pantalla; el resumen no se comprime.
  *Por qué:* comprimirlo todo quedaba feo y dejaba espacio sin usar; el usuario lo rechazó.
- **2026-12-22** · Inicio solo hace scroll si algo no cabe. Sin edición no hay aire extra bajo el contenido (`--app-padding-end-block: 0` en `_reset.scss`), así que con todo visible no se mueve.
  *Por qué:* el usuario no quiere que se mueva de normal, pero en un móvil bajo no puede quedar nada inalcanzable.
- **2026-12-20** · Las tarjetas de los accesos directos de Inicio son compactas (icono, nombre y gastado en una fila, barra y límite debajo, sin frase de estado visible).
  *Por qué:* con los 5 fijados y su límite las tarjetas ocupaban tanto que obligaban a hacer scroll; el usuario quiere verlos todos de un vistazo.
- **2026-12-19** · Inicio muestra hasta 5 accesos directos elegidos por el usuario; los totales siguen contando todas las categorías.
  *Por qué:* con muchas categorías Inicio se llenaba de cosas que no se miran a diario; el resumen del mes tiene que ser completo.
- **2026-12-19** · En el modo edición de Inicio cada cambio se guarda al momento y se reordena solo arrastrando desde un asa; no hay «Cancelar» ni flechas.
  *Por qué:* las mutaciones de la app escriben al momento; el usuario prefirió no cargar las filas con botones.

## Pendiente

- Probar en el móvil físico el arrastre táctil y el botón atrás del flujo «Créala».
- El logo definitivo para el header.
- Recuperación de un JSON ilegible (hoy solo se avisa).
- Comprobación visual a 360 px y en el móvil físico (fuentes sin conexión, botón atrás, barra inferior y cabecera).
