---
description: "Identidad visual de DUNA: paleta Arena, tipografía, botones, iconos, espaciado y radios, con los tokens, las fuentes y los componentes ya implementados."
---

# Identidad visual

Dos tonos, a elegir en [Ajustes](features/settings/index.md#tono-de-la-aplicación): **claro de duna** (arena clara, el de la tabla de abajo) y **oscuro** (negro neutro), más «Sistema» (el del móvil). Idea: arena y reloj de arena (tiempo y gestión). Esta página recoge lo decidido y
lo que ya está en `src/`. Las vistas previas están en `raw/marca/botones.html` e `iconos.html`.

## Colores

| Grupo      | Nombre (token `--dn-sys-color-<nombre>`)                                                     | Uso                                                       |
| ---------- | ------------------------------------------------------------------------- | --------------------------------------------------------- |
| Fondos     | `background` #F2E4C9, `surface` #F9F0DC, `surface-raised` #FFF9EA, `border` #D2BB91 | Arena clara de duna; las capas se aclaran hacia arriba     |
| Texto      | `text` #2A1F14, `text-secondary` #5A4A36, `text-muted` #6F5D45            | `text-muted` solo para texto no esencial (5,0:1 sobre `background`) |
| Acento     | `accent` #9A5518, `accent-strong` #C4701F, `accent-pressed` #7F4412, `on-accent` #FFF8EA            | `accent` (ocre de duna) en botón principal y elemento activo; `accent-strong` (naranja) en énfasis y progreso. Sobre `accent` el texto es `on-accent` (crema), nunca blanco puro |
| Estado     | `success` #456F32, `warning` #80590C, `danger` #B03A2E, `info` #2C6A86; `danger-pressed` #962F25 y `on-danger` #FFF8EA | Límites: correcto, cerca, superado. `danger-pressed` y `on-danger` son el fondo pulsado y el texto de la variante `danger` de `dnButton` |
| Categorías | #B8691F, #C45A4C, #A8629A, #5F73B8, #34828F, #5E8F4A, #C29A1F, #9A5518 (el `accent`: guiño al color de DUNA), #3E97D3, #7C4DBD, #D0457C    | Un color por categoría, por orden                         |

- El aviso (`warning`) se parece al acento: el acento solo va en elementos interactivos, y el estado de un
  límite siempre lleva texto o icono además del color.
- Las categorías 6 y 2 se parecen a `success` y `danger`: la categoría se muestra siempre con nombre o icono.
- Textos y estados cumplen contraste AA (4,5:1) sobre `background` y `surface`. Las categorías llegan a 3:1 (elemento gráfico).
- El tono claro lleva `color-scheme: light` a `light`, el `theme-color`, el fondo del icono de Android, las sombras (marrón suave, no negro) y el fondo de los diálogos, que oscurece con `scrim` al `tint-backdrop` (45 %) en ambos tonos.

### Tono oscuro

Mismos tokens y claves, con otros valores (`$colors-dark` en `_variables.scss`), que se activan con
`:root[data-theme='dark']` en `_system-tokens.scss`. Es el inverso del claro: **negro y grises neutros, sin
tinte marrón**, de modo que la arena de duna (`accent`) solo aparece en lo relevante (botón principal,
elemento activo, foco, enlaces) y destaca.

| Grupo      | Valores |
| ---------- | ------- |
| Fondos     | `background` #0B0B0C, `surface` #151516, `surface-raised` #202022, `border` #38383B |
| Texto      | `text` #F4F4F2, `text-secondary` #BDBDB9, `text-muted` #90908C |
| Acento     | `accent` #E8B86D, `accent-strong` #F0A040, `accent-pressed` #D9A55A, `on-accent` #1A1206 |
| Estado     | `success` #8FBF7A, `warning` #F2C14E, `danger` #EC6A5E, `danger-pressed` #E55A4D, `on-danger` #1A0A08, `info` #7FB2C9 |
| Categorías | #E8A05A, #D9786C, #C98BB9, #8E9FD6, #6FB8C4, #8FBF7A, #C9C26B, #B79A7A, #E0C36B, #7FA6E0, #B58FE0 |
| Otros      | `scrim` #000000 (fondo de los diálogos; en claro es #2A1F14) y sombras negras `shadow-card/raised/fab` de 0,35 / 0,5 / 0,55 (en claro, marrón suave) |

El tono oscuro cambia también `color-scheme` a `dark`. Contraste medido: texto 14,8-17,9:1, `text-secondary` 8,6-10,4:1, `text-muted` 5,1-6,1:1 y `accent` 8,9-10,8:1 sobre
los tres fondos (AA en todos).

### Escala del acento

El color central `accent` (#FCDA92) tiene 4 variantes más saturadas y 4 más claras, 9 pasos en total:

| 1 | 2 | 3 | 4 | **5 (central)** | 6 | 7 | 8 | 9 |
| - | - | - | - | - | - | - | - | - |
| #F99224 | #FAAA42 | #FABB5C | #FBCE79 | **#FCDA92** | #FDE8B0 | #FDF1C9 | #FEFAE6 | #FFFFFF |

El paso 1 es `accent-strong`. Los demás se usan para matices del acento (pulsado, fondos suaves, etc.) cuando
se necesiten.

### Paleta secundaria fría

Propuesta: el mismo tono girado 180° hacia el azul (frío frente al calor de Arena). **No tiene uso
decidido** (tema alternativo u otro).

| Token | Valor | | Token | Valor |
| ----- | ----- | - | ----- | ----- |
| `background` | #0D1014 | | `text` | #DDE7F5 |
| `surface` | #14181D | | `text-secondary` | #8F9DB5 |
| `surface-raised` | #1A2027 | | `text-muted` | #68758A |
| `border` | #262F3A | | `on-accent` | #060E1A |

Escala del acento: #248BF9, #4292FA, #5C9BFA, #79A6FB, **#92B4FC** (central), #B0C5FD, #C9D5FD, #E6EAFE,
#FFFFFF. Estados y categorías no cambian. `text-muted` queda en 4,09:1 sobre `background` (no llega a AA):
si se usa, aclararlo hasta unos #7584A0.

Vistas previas antiguas en `raw/marca/paletas/antiguo/`. Las actuales: `raw/marca/paletas/paletas.html` (los dos tonos) y `raw/marca/identidad.md` (resumen en español de colores, tipografía y rumbo).

## Tokens implementados

Las escalas están en `src/styles/s01_utilities/_variables.scss` y `s03_base/_system-tokens.scss` las
convierte en variables CSS `--dn-sys-<escala>-<clave>`. Los componentes no usan valores a mano.

| Token                        | Claves                                                                  |
| ---------------------------- | ----------------------------------------------------------------------- |
| `--dn-sys-color-*`           | Los colores de la tabla de arriba, más `accent-pressed` (#7F4412) y `category-1` a `category-11` |
| `--dn-sys-font-family-*`     | `body` (Inter), `display` (Roboto Serif, solo títulos) y `numeric` (Unbounded, todo lo que son cifras) |
| `--dn-sys-font-stretch-*`    | `display` 110 % (ancho de la serif de los títulos; 100 % es su ancho normal) |
| `--dn-sys-font-weight-*`     | `regular` 400, `medium` 500, `semibold` 600                             |
| `--dn-sys-radius-*`          | `field` 8 px, `button` 14 px, `card` 16 px, `full`                      |
| `--dn-sys-size-*`            | `touch` 48 px, `select` 2 rem (alto del botón de `dn-select`), `control-inline` 7,5 rem (ancho mínimo de los controles de las filas de Ajustes: `dn-select` y botones), `icon` 24 px, `tab-bar` 64 px, `app-header` 56 px, `logo` 32 px, `form-max` 24 rem (ancho máximo de un formulario suelto), `dialog-max` 30 rem (ancho máximo de un diálogo), `dialog-tall` 40 rem (alto fijo de un diálogo `tall`), `picker` 3,5 rem y `picker-swatch` 3 rem (celdas de los selectores de icono y color), `fab` 56 px, `icon-badge` 40 px, `bar` 12 px, `bar-thick` 10 px, `switch-inline` 52 px, `switch-block` 32 px, `switch-thumb` 24 px, `field-multiline` 6 rem (alto mínimo de un `<textarea>` `dnField`), `illustration` 14 rem (ancho de la ilustración de la página 404), `screen` 100dvh (alto mínimo de pantalla) |
| `--dn-sys-duration-*`        | `fade` 350 ms (cambio de pestaña y aparición del diálogo), `welcome` 600 ms (salida de la bienvenida), `theme` 700 ms (fundido al cambiar de tono), `switch` 400 ms, `backdrop` 700 ms (difuminado del fondo del diálogo), `dialog` 550 ms (entrada y salida del cuadro), `handoff` 550 ms (relevo de un modal a otro; antes 350 ms), `drag` 200 ms (arrastre de las filas de Inicio). Pasan a `0s` al reducir animaciones |
| `--dn-sys-duration-kept-*`   | `switch` 600 ms (más lento que el normal, para que se vea bien al activar «Reducir animaciones»). **Nunca** se reduce: solo para `switch--kept-on`        |
| `--dn-sys-easing-*`          | `standard` (`cubic-bezier(0.2, 0, 0, 1)`)                               |
| `--dn-sys-shadow-*`          | `card` (0 2px 8px), `raised` (0 6px 20px), `fab` (0 4px 14px), negro con opacidad 0,35 / 0,5 / 0,55 |
| `--dn-sys-tint-*`            | Porcentaje de color en `color-mix`: `icon-badge` 20 %, `danger-soft` 45 % (fondo rojo claro del botón «Borrar» de Ajustes), `fab-border` 35 %, `backdrop` 70 % (fondo oscurecido tras el diálogo), `dialog-dim` 20 % (oscurece el panel del diálogo: `scrim` mezclado con `surface-raised`); `dialog-dim` 20 % (oscurece el panel del diálogo mezclando `scrim` con `surface-raised`); para la ilustración 404: `glass` 16 % y `glass-faint` 4 % (cristal), `glass-edge` 60 % (borde del cristal), `shine` 80 % (brillos y grietas), `shade` 55 % (oscurece el dorado), `floor-shadow` 75 % (sombra del suelo) |
| `--dn-sys-layer-*`           | `tab-bar` 10 y `app-header` 10 (`z-index` de las dos barras fijas), `dropdown` 5 (menú desplegable) |
| `--dn-sys-border-width-thin` | 1 px                                                                    |
| `--dn-sys-border-width-drawing` | 3.5 px (trazo de la ilustración de la página 404) |
| `--dn-sys-border-width-drawing-fine` | 1.5 px (trazo fino de la ilustración de la página 404: cristal, grietas, rayos) |
| `--dn-sys-opacity-disabled`  | 0,38                                                                    |
| `--dn-sys-opacity-placeholder` | 0,5 (hueco de la fila que se está arrastrando)                        |
| `--dn-sys-scale-*`           | `pressed` 0,97 (pulsado) y `welcome-out` 0,94 (salida de la bienvenida). Pasan a `1` al reducir animaciones |

**Cómo los usan los componentes.** Una propiedad CSS nunca lee un `--dn-sys-*`: lee un token de diseño del
bloque (`--home-space-2`, `--tab-bar-label-font-size`) o un estado privado, y ese token toma por defecto el
de sistema. Así cada bloque se personaliza cambiando un token. Los tokens de diseño que solo repiten una
escala se llaman como ella (`--<bloque>-space-2`, `--<bloque>-font-size-xl`, `--<bloque>-radius-full`).

Todo movimiento usa los tokens `duration-*` y `scale-*`: así «Reducir animaciones» lo quita entero
(`src/styles/s03_base/_motion.scss`, detalle en [la página principal](features/home/index.md#reducir-animaciones)).
Un movimiento escrito con valores a mano no se anularía.

### Criterio de animaciones

Las transiciones y animaciones tienen que sentirse **premium y suaves**, con una duración decente: ni tan
rápidas que parezcan un salto, ni tan lentas que hagan esperar (rango habitual 350-900 ms según el
elemento, ver `duration-*`).

- Curvas suaves (`easing-standard`, `easing-gentle`); nada lineal ni brusco.
- **Nunca se ve un vacío:** mientras algo entra o sale, lo que hay debajo sigue visible (un modal no deja
  el fondo sin página: la página de debajo se oscurece al abrirse y se va revelando al cerrarse).
- **Cruce entre modales:** al pasar de un modal a otro (detalle → editar y al revés) el que sale sigue visible,
  desvaneciéndose, mientras el nuevo entra; el fondo oscuro no se mueve. Nunca uno detrás de otro.
- Entrada y salida son simétricas: lo que aparece con un efecto se va con el mismo, al revés.
- Todo usa tokens (`duration-*`, `scale-*`, `easing-*`) para que «Reducir animaciones» lo anule.
- El usuario va indicando pantalla a pantalla las transiciones que no le convencen; cada ajuste se anota
  aquí o en la página de su feature.

También existen `--dn-sys-space-*` y `--dn-sys-font-size-*` (las escalas de abajo). La paleta secundaria
fría y los pasos del acento distintos de `accent`, `accent-strong` y `accent-pressed` no están en el código.

## Tipografía

- Cuerpo: **Inter**. Títulos y nombre: **Roboto Serif** (serif). Cifras (importes, fechas, totales): **Unbounded**, con el token `numeric`. Son tres fuentes: títulos, texto y números.
- Cifras tabulares en el cuerpo para alinear importes.
- Escala 12 / 14 / 16 / 20 / 24 / 32 / 44 px. Pesos 400, 500 y 600.
- Las fuentes son variables `.woff2` en `public/fonts/` (`inter.woff2`, `unbounded.woff2`, `roboto-serif.woff2`) con su licencia
  OFL en `OFL.txt`. Los `@font-face` están en `src/styles/s03_base/_typography.scss`. El `body` usa Inter
  con cifras tabulares.

## Espaciado y forma

- Espacios en múltiplos de 4 px.
- Radios: 8 px (campos), 14 px (botones), 16 px (tarjetas), completo (etiquetas).
- Zona táctil mínima: 48 px.

## Botones

- Botón principal: fondo `accent`, texto `on-accent` (oscuro), alto de 48 px.
- Radio de **14 px**: intermedio entre rectángulo y pastilla. Vista previa en `raw/marca/botones.html`.
- Secundario, de contorno y de borrar comparten forma. Estados: pulsado (más oscuro y algo más pequeño),
  foco (anillo `accent`, o `danger` en la variante `danger`) y desactivado (38 % de opacidad).

## Componentes

- **`dnButton`** (`src/app/shared/button/`): atributo sobre `<button>` y `<a>`. `variant`: `primary`
  (arena, texto `on-accent`, alto `size-touch`, radio `radius-button`), `danger` (fondo `danger`, texto
  `on-danger`, pulsado `danger-pressed`, foco `danger`), `outline` (sin fondo, texto `text`, borde interior de `border-width-thin` en `border`; no cambia el tamaño; pulsado `surface-raised`), `icon` (cuadrado de `size-touch`,
  sin fondo, color `text`) y `text` (sin fondo, texto `text-secondary`; «Saltar» de la bienvenida). Pulsado: fondo `accent-pressed` (o el de la variante) y `scale-pressed`. Foco: anillo `accent` (o `danger` en la variante `danger`).
  Desactivado (`:disabled` o `[aria-disabled=true]`): `opacity-disabled`.
- **`dnField`** (`src/app/shared/field/`): atributo sobre `<input>` y `<textarea>`. Ancho completo, alto
  `size-touch`, radio `radius-field`, fondo `surface`, borde fino `border` que pasa a `accent` con el foco;
  placeholder `text-muted`. En `<textarea>` el alto es automático con un mínimo de `size-field-multiline`
  y se puede estirar en vertical (`resize: vertical`). Lo usan la bienvenida, Ajustes y el formulario de
  [Categorías](features/categories/index.md).
- **`dn-select`** (`src/app/shared/select/`): desplegable propio (no el `<select>` nativo de Android, que no
  respeta los colores de la app). Entradas `options` (`{ value, label, short? }`), `value` y `labelledby` (id
  del título visible, obligatorias) y `sizeWith` (opcional, lista de textos); salida `changed` con el valor elegido (no emite si es el actual). Botón
  de `size-select` (2 rem) con el texto cerrado (`short` si lo hay, para que quepa junto a su título),
  borde `border`, fondo `surface` (el mismo que las tarjetas de Ajustes) y un `chevron` que gira; con foco o abierto, borde `accent`. **Tamaño estable:** el botón lleva ocultos (`select__sizer`, `visibility: hidden`, `aria-hidden`), apilados en una misma celda de rejilla con el texto visible, los textos cerrados de todas sus opciones y los de `sizeWith`; así mide siempre lo que el más largo y no cambia al elegir otra opción. Pasando a varios desplegables la unión de sus textos, todos miden igual (Moneda y Tono: 120 × 32 px, el ancho mínimo `control-inline`). La lista
  (`role="listbox"`, fondo `surface`, la fila bajo el dedo o el foco en `surface-raised`, `shadow-raised`, `layer-dropdown`, al menos 13 rem, alineada a la derecha) pinta el
  texto completo de cada opción en filas de `size-touch`; la elegida va en `accent` con un `check`. Se
  cierra con clic fuera, otro clic en el botón, Esc (devuelve el foco al botón) o Tab. Teclado: flechas
  abren y mueven, Inicio/Fin, Intro o espacio eligen. Aparece con un fundido y un pequeño desplazamiento
  (`duration-switch`, se anula con «Reducir animaciones»). Lo usan «Moneda» y «Tono de la aplicación» en
  [Ajustes](features/settings/index.md#moneda).
- **`dnSwitch`** (`src/app/shared/switch/`): atributo sobre `<input type="checkbox">`; pone `role="switch"`.
  Pista `size-switch-inline` × `size-switch-block` y bolita `size-switch-thumb`. Apagado: pista
  `surface-raised` con borde `border` y bolita `text-secondary`. Encendido: pista `accent` y bolita
  `on-accent`. La bolita se desliza con `duration-switch` y `easing-standard`. Desactivado: `opacity-disabled`.
  Foco: anillo `accent`. Modificador `switch--kept-on`: al encenderse usa `duration-kept-switch`, así se ve
  moverse aunque se acaben de quitar las animaciones (solo en «Reducir animaciones»).
- **`dn-dialog`** (`src/app/shared/dialog/`): diálogo modal sobre `<dialog>` nativo. Entradas `open`
  (por defecto `false`), `tall` (altura fija `size-dialog-tall` 40 rem, el contenido hace scroll dentro), `anchorTop` (por defecto `false`: en vez de centrado, queda fijo a `--dialog-anchor-top` = `space-6` del borde superior más la zona segura; con el teclado el viewport se encoge y solo se recorta por abajo, y su `max-block-size` deja un hueco inferior de `--dialog-margin` (~16 px) más la zona segura, ver [Gastos](features/expenses/index.md#decisiones)) y `title` (obligatoria, se pinta un `h2` enlazado con `aria-labelledby`); salida
  `closed`. El contenido se proyecta en el cuerpo y la zona de acciones usa el atributo
  `dialogActions`. Abre con `showModal()` y cierra con `close()` según `open`; se cierra (y emite
  `closed`, **después de que acabe la animación de salida**, para que el padre no lo quite antes) con Esc (`cancel`), clic fuera del cuadro y el botón de icono `close` «Cerrar». Fondo
  `surface-raised`, radio `card`, sombra `raised`, ancho máximo `dialog-max`, relleno `space-5`, márgenes `space-4` más
  zonas seguras, y `::backdrop` con `color-mix` de `background` al
  `tint-backdrop`. Entrada y salida con `transition` y `@starting-style` (el cuadro entra y sale con opacidad y un pequeño desplazamiento y escala, `duration-dialog` 550 ms y `easing-gentle`; fondo
  `::backdrop` que se oscurece progresivamente (sin difuminar) y vuelve a aclararse progresivamente con `duration-backdrop` (700 ms) y `easing-gentle` (arranca de inmediato y se asienta despacio)), `easing-standard` (se anula con «Reducir
  animaciones»). El servicio `OpenDialogs` (en la misma carpeta) lleva la pila de diálogos abiertos
  (`register`, `unregister`, `hasOpen`, `closeTop`): el botón atrás de Android cierra el de arriba sin
  navegar (ver [Inicio](features/home/index.md#botón-atrás-de-android)).
- **`dn-icon`** (`src/app/shared/icon/`): pinta un icono de línea fina por su `name`. Tamaño `--icon-size`,
  por defecto `size-icon`. El host es `inline-flex`: si fuera en línea se apoyaría en la línea base del
  texto y el icono quedaría descentrado dentro de su contenedor. Iconos implementados (29): los 12 de categoría
  (`CATEGORY_ICONS`: `home`, `food`, `transport`, `leisure`, `health`, `shopping`, `clothes`, `education`,
  `travel`, `other`, `gift`, `pets`, los cinco últimos de `health` a `travel` añadidos con la gestión de categorías) y de
  interfaz `add`, `pin`, `chevron` (apunta a la derecha; `back` es su opuesto), `calendar`, `categories` (cuatro cuadrados), `settings`, `back`, `warning`, `close`,
  `delete`, `edit`, `check`, `search` (lupa) y `grip` (asa de 6 puntos para arrastrar; **excepción**: usa
  puntos rellenos con `fill="currentColor"`, no trazo), `logo` (dunas con
  sol, **provisional** hasta que haya logo), y los logos de marca `github` y `x` (rellenos, de Simple Icons,
  CC0; solo para el pie de Ajustes). Los demás se copian de `raw/marca/iconos.html` cuando hagan falta.
- **Selectores de categoría** (`src/app/features/categories/`, ver [Categorías](features/categories/index.md)):
  `dn-icon-picker` (rejilla de los 10 iconos de categoría) y `dn-color-picker` (los 8 colores
  `category-n`). Radios nativos dentro de un `radiogroup`, con `aria-label` en español. Cada opción mide
  `size-touch`; la elegida lleva un anillo `accent`. El icono se pinta con el color de categoría elegido.
- **`dn-date-picker`** (`src/app/shared/date-picker/`): calendario propio en un `dn-dialog` anidado «Elegir
  fecha», que sustituye al `<input type="date">` de Android. Entradas `open`, `value` y `max`; salidas
  `closed` y `chosen`. Cuadrícula de 7 columnas (lunes primero), día elegido con anillo `accent`, hoy
  marcado, días posteriores a `max` desactivados. Detalle de uso en [Gastos](features/expenses/index.md#calendario).
- **`dn-expense-row`** (`src/app/features/expenses/expense-row/`): fila de gasto, un enlace a `/expenses/:id`.
  Insignia de `size-icon-badge` con el icono de la categoría en su color (`tint-icon-badge` sobre `surface`),
  título en `font-weight-medium`, subtítulo en `text-secondary` y `font-size-sm`, e importe con la fuente
  `display` (`font-stretch-display`, `font-weight-semibold`). Alto mínimo `size-touch` más el relleno
  vertical. Detalle en [Gastos](features/expenses/index.md#fila-de-gasto).
- **Componentes del Historial** (`src/app/features/history/`, detalle en
  [Historial](features/history/index.md)). Todos con tokens `--dn-sys-*` ya existentes:
  - **`dn-view-switch`**: pastilla segmentada (`role="radiogroup"`) de alto `size-touch`, fondo `surface`,
    borde `border-width-thin` en `border`, radio `radius-full` y relleno `space-1`. Un único fondo `accent`
    se desliza hasta la opción elegida (texto `on-accent`, `font-weight-medium`) con `duration-switch` y
    `easing-standard`, como el pomo de `dnSwitch`; con las animaciones reducidas salta sin moverse.
  - **`dn-category-chips`**: fila con flechas de icono y 5 círculos de `size-touch` solo con icono
    (`role="radiogroup"`), fondo `surface`, borde `border-width-thin`, radio `radius-full` y separación
    `space-2`; el elegido lleva borde `accent` y un tinte `color-mix`, y las archivadas borde discontinuo.
    Sin texto visible: ni debajo ni dentro de los chips. Al pasar de página se deslizan con `duration-switch`
    y `easing-standard`.
  - **`dn-day-list`**: lista de gastos por día; cabeceras de día y de mes con su total y filas
    `dn-expense-row`.
  - **`dn-bar-chart`**: barras HTML/CSS. Cada columna es un `button` de pista `space-7` × 4 de alto
    (`bar-chart-plot-size`), separación `space-1` y radio `radius-field` en la barra; segmentos con el color
    de la categoría, barra vacía con mínimo `space-1` en `border`, etiqueta en `text-muted` y `font-size-xs`
    (en `accent` y con fondo `surface-raised` si está marcada). Transición con `duration-switch`.
  - **`dn-category-breakdown`**: lista de filas con insignia `size-icon-badge` (`tint-icon-badge`), nombre,
    total y %; en Mes, el % del límite con barra `size-bar-thick` y el color de estado (`success`,
    `warning`, `danger`).
- **Estilos de arrastre** (`src/styles/s02_vendor/_cdk-drag-drop.scss`, reenviado desde `_index.scss`): el
  único contenido de `s02_vendor`. Son las clases de `@angular/cdk/drag-drop`: `.cdk-drag-preview` (radio
  `card`, sombra `raised`), `.cdk-drag-placeholder` (`opacity-placeholder`) y `.cdk-drag-animating` /
  `.cdk-drop-list-dragging .cdk-drag:not(.cdk-drag-placeholder)` (`transition` de `transform` con
  `duration-drag` y `easing-standard`). Al usar tokens de duración, «Reducir animaciones» los anula. Los usa
  el modo edición de [Inicio](features/home/index.md#accesos-directos).
- **`dn-app-header`** (`src/app/shared/app-header/`): barra superior fija, en el shell. Fondo `background`,
  borde inferior `border-width-thin`, alto `size-app-header` más la zona segura. Logo en un cuadrado
  `size-logo` tintado de `accent` y «DUNA» en Roboto Serif; a la derecha, la fecha de hoy en `text-secondary`.
  Detalle en [la página principal](features/home/index.md).
- **`dn-tab-bar`** (`src/app/shared/tab-bar/`): barra inferior de navegación, en el shell, flotante: separada
  `space-4` de los lados y `space-2` del suelo (más la zona segura), rectángulo con radio `card` y
  `shadow-raised`. Fondo `surface`, borde `border-width-thin`, activo en `accent`, «+» central redondo `size-fab` con
  el fondo de superficie destacada (ver abajo). Detalle en [la página principal](features/home/index.md).
- **Superficie destacada** (el «+» y el logo de la bienvenida): fondo plano `surface-raised`, borde fino de
  `accent` al `tint-fab-border` y el icono en `accent`. **Sin degradados**: ni lineales ni brillos radiales
  (parecían generados por IA). Tampoco el degradado arena → naranja, que se probó en el «+» y no gustó.
- **Superficies con relieve** (cabecera de la página principal y `dn-category-card`): borde fino, `shadow-card`
  o `shadow-raised`, y tintes de color con `color-mix` (`tint-icon-badge`).

## Layouts

- **`l-flex`** (`src/styles/s05_layouts/_l-flex.scss`): layout genérico de flexbox, sin conocer el
  contenido. Modificadores: `--column`, `--gap-<n>` (escala de espaciado), `--align-items-{start,center,end}`
  y `--justify-content-{start,center,end,between}`. Áreas hijas: `l-flex__area` y `l-flex__area-grow`
  (ocupa el resto). Lo usan la página principal y la página 404.

## Iconografía

- Estilo **línea fina**: SVG en cuadrícula de 24 px, trazo de 1,5 px, puntas y uniones redondeadas, sin
  relleno, color `currentColor`. Vista previa en `raw/marca/iconos.html`.
- Juego propio, dibujado a mano:
  - Categoría (10): hogar, comida, transporte, ocio, salud, compras, ropa, educación, viajes, otros. Ahorro
    se dejó fuera (la app registra gastos).
  - Interfaz (12): añadir, atrás, editar, borrar, ajustes, calendario, exportar, importar, aceptar, cerrar,
    aviso, reloj de arena.
- Los iconos toman el color del texto o de la categoría; no llevan color propio.

## Decisiones

- **2026-12-19** · Diálogos con un componente propio `dn-dialog` sobre `<dialog>` nativo; de `@angular/cdk` solo se usa `drag-drop`.
  *Por qué:* `arch.md` pide elementos nativos y no hay librería de UI; el usuario solo autorizó el arrastre.
- **2026-12-19** · Acento principal arena (`#FCDA92`) y no el naranja. El naranja queda para énfasis.
  *Por qué:* encaja con la idea de arena y se distingue de las apps de finanzas (verde y azul). Probada y
  descartada la variante «Atardecer» (acento naranja): menos identidad.
- **2026-12-19** · Botón principal arena con texto oscuro y radio de 14 px, ni pastilla ni rectángulo. Iconos de línea fina.
  *Por qué:* es lo que se probó y prefirió frente a pastilla, rectángulo, tonal y a los iconos con relleno
  suave o trazo grueso.

- **2026-12-21** · Los títulos pasan de Unbounded a Roboto Serif (variable en peso 100-900 y ancho 50-150 %, latino; antes se probaron Playfair Display y Merriweather, descartadas por estrechas y apretadas) con ancho 110 %, token `--dn-sys-font-stretch-display` y nace el token `font-family-numeric` (Unbounded, la fuente que ya tenían) para importes, totales y fechas. *Por qué:* serif de letras anchas y muy usada; las cifras conservan su fuente de siempre.
- **2026-12-20** · Los títulos pasan de Fraunces a Unbounded (variable, 400-700, subconjunto latino). *Por qué:* Fraunces parecía demasiado «de IA»; se cambia solo el token `font-family-display`.
- **2026-12-20** · El cuerpo pasa de DM Sans a Inter. *Por qué:* decisión de estilo del usuario, junto con Unbounded en los títulos.
- **2026-12-19** · Las fuentes Inter y Unbounded van como `.woff2` en `public/fonts/`, no desde Google Fonts ni con `@fontsource`.
  *Por qué:* la app funciona sin internet y así no se añaden dependencias.

- **2026-12-20** · Más contraste entre capas en la paleta Arena: `surface` #221C16, `surface-raised` #2E271E, `border` #4D4132, `text-secondary` #C2B49B y `text-muted` #9A8D77. `background` no cambia (lo comparten `theme-color` y el fondo del icono de Android). El acento sigue solo en elementos interactivos. *Por qué:* la interfaz se veía apagada y «genérica»; se mantiene la identidad de desierto y se gana nitidez. `raw/marca/paletas` conserva los valores anteriores (inmutable); manda la wiki.

- **2026-12-20** · Tema claro de duna: fondo arena `#F2E4C9`, acento ocre `#9A5518` con texto crema. Sustituye al tema oscuro (y al ajuste de contraste del mismo día, que no convenció). *Por qué:* la paleta oscura se veía apagada y genérica; el color principal pasa a ser el de una duna en tono claro. Las escalas de `raw/marca/paletas/` y la escala del acento de arriba son de la paleta oscura anterior; mandan los valores de esta tabla. Estados y categorías se oscurecen para mantener el contraste sobre fondo claro. Queda por revisar el logo, la ilustración 404 y la bienvenida con el móvil.

- **2026-12-20** · Se añade el tono oscuro de desierto y «Tono de la aplicación» en Ajustes (Claro / Oscuro / Sistema, por defecto Sistema). El claro de duna sigue siendo la referencia. *Por qué:* al probar el claro gustó, y se quiere poder elegir el oscuro sin perder la arena como color principal. Los tonos se implementan con `data-theme` en `<html>` y los mismos tokens `--dn-sys-color-*`; ningún componente cambia.

- **2026-12-20** · El tono oscuro pasa de marrón chocolate a negro neutro (`#0B0B0C`), tonalidad inversa del claro. *Por qué:* el marrón se notaba «chocolate»; así la arena queda reservada al acento y tiene hueco en la interfaz.

- **2026-12-20** · «Tono de la aplicación» usa un desplegable propio `dn-select`, no el `<select>` nativo; el botón es compacto (2,5 rem) y la tercera opción se llama solo «Sistema». *Por qué:* el nativo de Android no seguía los colores de la app, era demasiado grande y el título ocupaba dos líneas.

- **2026-12-20** · Al cambiar de tono hay un fundido suave de 700 ms (`duration-theme`, `easing-gentle`) con la View Transition de `document.startViewTransition`, activada con la clase `theme-transition` en `<html>` (como la de la bienvenida). No se anima al leer el tono guardado al arrancar, ni con «Reducir animaciones», ni si el navegador no tiene View Transitions. El desplegable pasa a usar el fondo `surface` de las tarjetas de Preferencias. *Por qué:* un cambio brusco de blanco a negro era un salto; y el desplegable en `surface-raised` desentonaba con la tabla.

- **2026-12-20** · `dn-select` se dimensiona con los textos de todas sus opciones y, si se pasa, con `sizeWith` (ocultos en una rejilla), no con un ancho fijo. *Por qué:* que el control no se mueva ni cambie de tamaño al elegir otra opción y que varios desplegables seguidos midan igual. Descartado: ancho fijo en números mágicos (se rompe al cambiar un texto o la fuente).

## Pendiente

- Logo (lo trabaja otro agente en `raw/designs/`). Mientras, el header usa el icono provisional `logo`.
- Paleta secundaria fría: sin uso decidido ni implementación.
