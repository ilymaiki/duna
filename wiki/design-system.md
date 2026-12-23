---
description: "Identidad visual de DUNA: paleta por gamas y temas claro y oscuro, tipografía, botones, iconos, espaciado y radios, con el valor de cada escala que usa la app, los componentes ya implementados y el catálogo de bloques, layouts y utilidades."
---

# Identidad visual

Dos tonos, a elegir en [Ajustes](features/settings/index.md#tono-de-la-aplicación): **claro de duna** (arena clara) y
**oscuro** (negro neutro, el de por defecto), más «Sistema» (el del móvil). Idea: arena y reloj de arena (tiempo y
gestión). Esta página recoge lo decidido y lo que ya está en `src/`. Las vistas previas están en
`raw/marca/botones.html` e `iconos.html`.

## Colores

Los colores salen de `$palette` y cada tema apunta a un tono de ella. Cómo funciona (gamas, tonos, funciones y
tokens) está en [styles.md](../schema/frontend/styles.md#paleta-y-temas); los hexadecimales de todos los tonos, en
`src/styles/s01_utilities/_variables.scss`.

Gamas: `sand`, `carbon`, `ochre`, `orange`, `coral`, `red`, `pink`, `mauve`, `violet`, `indigo`, `azure`,
`petrol`, `teal`, `green` y `yellow`, más `black` y `white`. Los tonos que ningún tema usa están de reserva.

### Temas

| Grupo      | Función                     | Claro (`$colors-white`) | Oscuro (`$colors-dark`)  |
| ---------- | --------------------------- | ----------------------- | ------------------------ |
| Fondos     | `background`                | `sand` 7 #F2E4C9        | `carbon` 1 #0B0B0C       |
|            | `surface`                   | `sand` 8 #F9F0DC        | `carbon` 2 #151516       |
|            | `surface-raised`            | `sand` 9 #FFF9EA        | `carbon` 3 #202022       |
|            | `border`                    | `sand` 6 #D2BB91        | `carbon` 4 #38383B       |
|            | `scrim` (tras los diálogos) | `sand` 1 #2A1F14        | `black` #000000          |
| Texto      | `text`                      | `sand` 1 #2A1F14        | `carbon` 9 #F4F4F2       |
|            | `text-secondary`            | `sand` 2 #5A4A36        | `carbon` 7 #BDBDB9       |
|            | `text-muted`                | `sand` 3 #6F5D45        | `carbon` 6 #90908C       |
| Acento     | `accent`                    | `ochre` 3 #9A5518       | `ochre` 7 #E8B86D        |
|            | `accent-strong`             | `ochre` 4 #C4701F       | `ochre` 6 #F0A040        |
|            | `accent-pressed`            | `ochre` 2 #7F4412       | `ochre` 5 #D9A55A        |
|            | `on-accent`                 | `ochre` 9 #FFF8EA       | `ochre` 1 #1A1206        |
| Estado     | `success`                   | `green` 3 #456F32       | `green` 7 #8FBF7A        |
|            | `warning`                   | `yellow` 3 #80590C      | `yellow` 7 #F2C14E       |
|            | `danger`                    | `red` 4 #B03A2E         | `red` 7 #EC6A5E          |
|            | `danger-pressed`            | `red` 3 #962F25         | `red` 6 #E55A4D          |
|            | `on-danger`                 | `ochre` 9 #FFF8EA       | `red` 1 #1A0A08          |
|            | `info`                      | `petrol` 3 #2C6A86      | `petrol` 7 #7FB2C9       |
| Categorías | `category-1`                | `orange` 4 #B8691F      | `orange` 7 #E8A05A       |
|            | `category-2`                | `coral` 4 #C45A4C       | `coral` 6 #D9786C        |
|            | `category-3`                | `mauve` 4 #A8629A       | `mauve` 7 #C98BB9        |
|            | `category-4`                | `indigo` 4 #5F73B8      | `indigo` 7 #8E9FD6       |
|            | `category-5`                | `teal` 4 #34828F        | `teal` 7 #6FB8C4         |
|            | `category-6`                | `green` 5 #5E8F4A       | `green` 7 #8FBF7A        |
|            | `category-7`                | `yellow` 5 #C29A1F      | `yellow` 8 #ECD060       |
|            | `category-8`                | `ochre` 3 #9A5518       | `ochre` 7 #E8B86D        |
|            | `category-9`                | `azure` 5 #3E97D3       | `azure` 7 #6CBCF0        |
|            | `category-10`               | `violet` 4 #7C4DBD      | `violet` 7 #A98BE0       |
|            | `category-11`               | `pink` 4 #D0457C        | `pink` 7 #F080A8         |

- **Fondos:** las capas se aclaran hacia arriba. **Texto:** `text-muted` solo para texto no esencial.
- **Acento:** `accent` en el botón principal y el elemento activo; `accent-strong` en énfasis y progreso. Sobre
  `accent` el texto es `on-accent`, nunca blanco puro.
- **Estado:** límites correcto, cerca y superado. `danger-pressed` y `on-danger` son el fondo pulsado y el texto de
  la variante `danger` de `dnButton`.
- **Categorías:** un color por categoría, por orden. `category-8` es el propio `accent`: guiño al color de DUNA.
- El aviso (`warning`) se parece al acento: el acento solo va en elementos interactivos, y el estado de un
  límite siempre lleva texto o icono además del color.
- Las categorías 6 y 2 se parecen a `success` y `danger`: la categoría se muestra siempre con nombre o icono.
- Textos y estados cumplen contraste AA (4,5:1) sobre `background` y `surface`. Las categorías llegan a 3:1
  (elemento gráfico).
- Cada tono cambia también `color-scheme`, el `theme-color` y las sombras (marrón suave en claro, negras en
  oscuro). El fondo de los diálogos es `scrim` al `tint-9` (45 %) en ambos.

### Oscuro

Es el inverso del claro: **negro y grises neutros, sin tinte marrón**, de modo que la arena de duna (`accent`)
solo aparece en lo relevante (botón principal, elemento activo, foco, enlaces) y destaca. Contraste medido: texto
14,8-17,9:1, `text-secondary` 8,6-10,4:1, `text-muted` 5,1-6,1:1 y `accent` 8,9-10,8:1 sobre los tres fondos (AA
en todos).

### Paleta secundaria fría

Propuesta: el mismo tono girado 180° hacia el azul (frío frente al calor de Arena). **No tiene uso
decidido** (tema alternativo u otro) y no está en el código.

| Token | Valor | | Token | Valor |
| ----- | ----- | - | ----- | ----- |
| `background` | #0D1014 | | `text` | #DDE7F5 |
| `surface` | #14181D | | `text-secondary` | #8F9DB5 |
| `surface-raised` | #1A2027 | | `text-muted` | #68758A |
| `border` | #262F3A | | `on-accent` | #060E1A |

Escala del acento: #248BF9, #4292FA, #5C9BFA, #79A6FB, **#92B4FC** (central), #B0C5FD, #C9D5FD, #E6EAFE,
#FFFFFF. Estados y categorías no cambian. `text-muted` queda en 4,09:1 sobre `background` (no llega a AA):
si se usa, aclararlo hasta unos #7584A0.

Vistas previas antiguas en `raw/marca/paletas/antiguo/`. Las actuales: `raw/marca/paletas.html` (los dos
tonos) y `raw/marca/identidad.md` (resumen en español de colores, tipografía y rumbo).

## Tokens implementados

Las escalas, con todas sus claves y valores, están en [styles.md](../schema/frontend/styles.md#escalas). Aquí
queda qué paso usa la app para cada cosa.

| Escala (`--dn-sys-…`) | Qué usa la app |
| --------------------- | -------------- |
| `font-family`         | `body` (Inter), `display` (Roboto Serif, solo títulos) y `numeric` (Unbounded, todo lo que son cifras) |
| `font-stretch`        | `display` en los títulos |
| `font-size`           | 2, 3, 4, 6, 8, 12 y 15 (12, 14, 16, 20, 24, 32 y 44 px) |
| `radius`              | `4` (8 px): campos, desplegables y controles pequeños; `6` (16 px): botones y tarjetas; `full`: etiquetas y pastillas |
| `size`, controles     | `12` (48 px): zona táctil, botones y campos; `8`: alto de `dn-select` y del botón «Borrar» de Ajustes, y logo; `30` (120 px): ancho mínimo de los controles de Ajustes; `13`, `8` y `6`: pista, alto y bolita de `dnSwitch`; `24` (96 px): alto mínimo de un `<textarea>` `dnField` |
| `size`, piezas        | `6`: icono; `10`: insignia de icono; `14`: «+», celdas de los selectores (muestra de color `12`) y header; `16`: barra inferior; `3`: barras de límite y del resumen |
| `size`, anchos y altos | `52` (208 px): ancho mínimo de la lista de `dn-select`; `40`: columna fija de `l-grid--fixed-end`; `56`: ilustración 404; `96` (384 px): formulario suelto; `120` (480 px): diálogo; `160` (640 px): diálogo `tall`; `screen`: alto de pantalla |
| `border-width`        | `1`: bordes; `2`: anillos de selección y trazo fino de la ilustración 404; `4`: trazo grueso de la ilustración |
| `opacity`             | `4`: desactivado; `5`: hueco de la fila que se arrastra; `0` y `10`: oculto y visible |
| `tint`                | `4`: insignias y panel del diálogo; `3`: fondo de lo elegido (fila, chip y tarjeta); `7`: borde de la superficie destacada; `9`: fondo tras el diálogo y botón «Borrar»; ilustración 404: `3` y `1` (cristal), `12` (borde), `16` (brillos), `11` (dorado oscurecido), `15` (sombra del suelo) |
| `shadow`              | `2`: tarjetas; `3`: «+» y logo de la bienvenida; `4`: diálogos, menús, barra inferior, resumen y arrastre |
| `duration`            | `2` (200 ms): arrastre; `4` (400 ms): cambio de pestaña, fundidos, interruptor, desplegables y deslizamientos; `6` (600 ms): diálogo, relevo de modales, bienvenida, modo edición y fijar un acceso directo; `7` (700 ms): cambio de tono y fondo del diálogo |
| `duration-kept`       | `6`: solo `switch--kept-on`, para que se vea moverse al activar «Reducir animaciones». **Nunca** se reduce |
| `easing`              | `standard` (general), `gentle` (diálogos, desplegables y cambio de tono) y `out` (entrada de un acceso directo) |
| `scale`               | `7`: pulsado y diálogo cerrado; `4`: salida de la bienvenida; `9`: relevo de modales |
| `layer`               | `10`: header y barra inferior; `5`: menús desplegables; `1`: dentro del selector de color |

**Cómo los usan los componentes.** Las reglas, incluido cuándo se crea un token de bloque, están en
[styles.md](../schema/frontend/styles.md#tokens).

Todo movimiento usa los tokens `duration-*` y `scale-*`: así «Reducir animaciones» lo quita entero
(`src/styles/s03_base/_motion.scss`, detalle en [la página principal](features/home/index.md#reducir-animaciones)).
Un movimiento escrito con valores a mano no se anularía.

### Criterio de animaciones

Las transiciones y animaciones tienen que sentirse **premium y suaves**, con una duración decente: ni tan
rápidas que parezcan un salto, ni tan lentas que hagan esperar (rango habitual 400-900 ms según el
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

## Tipografía

- Cuerpo: **Inter**. Títulos y nombre: **Roboto Serif** (serif). Cifras (importes, fechas, totales): **Unbounded**, con el token `numeric`. Son tres fuentes: títulos, texto y números.
- Cifras tabulares en el cuerpo para alinear importes.
- Tamaños de 12 a 44 px (ver [tokens](#tokens-implementados)). Pesos 400, 500 y 600.
- Las fuentes son variables `.woff2` en `public/fonts/` (`inter.woff2`, `unbounded.woff2`, `roboto-serif.woff2`) con su licencia
  OFL en `OFL.txt`. Los `@font-face` están en `src/styles/s03_base/_typography.scss`. El `body` usa Inter
  con cifras tabulares.

## Espaciado y forma

- Espacios en múltiplos de 4 px.
- Radios: 8 px (campos), 16 px (botones y tarjetas), completo (etiquetas).
- Zona táctil mínima: 48 px.

## Botones

- Botón principal: fondo `accent`, texto `on-accent` (oscuro), alto de 48 px.
- Radio de **16 px** (`radius-6`): intermedio entre rectángulo y pastilla. Vista previa en `raw/marca/botones.html`.
- Secundario, de contorno y de borrar comparten forma. Estados: pulsado (más oscuro y algo más pequeño),
  foco (anillo `accent`, o `danger` en la variante `danger`) y desactivado (40 % de opacidad).

## Componentes

- **`dnButton`** (`src/app/shared/button/`): atributo sobre `<button>` y `<a>`. `variant`: `primary`
  (arena, texto `on-accent`, alto `size-12`, radio `radius-6`), `danger` (fondo `danger`, texto
  `on-danger`, pulsado `danger-pressed`, foco `danger`), `outline` (sin fondo, texto `text`, borde interior de `border-width-1` en `border`; no cambia el tamaño; pulsado `surface-raised`), `icon` (cuadrado de `size-12`,
  sin fondo, color `text`) y `text` (sin fondo, texto `text-secondary`; «Saltar» de la bienvenida). Pulsado: fondo `accent-pressed` (o el de la variante) y `scale-7`. Foco: anillo `accent` (o `danger` en la variante `danger`).
  Desactivado (`:disabled` o `[aria-disabled=true]`): `opacity-4`. El icono que va antes del texto lleva la clase
  `button__icon`; la separación es `--button-icon-gap` (`space-2`). Hay además la variante `row-danger` (el
  «Borrar» de una fila de [Ajustes](features/settings/index.md#borrar-datos): `size-8` × `size-30`, radio
  `radius-4`, borde `border`, fondo `danger` al `tint-9`) y la clase `button--compact` (menos relleno lateral y
  `space-3` entre icono y texto; «Nueva categoría»).
- **`dnField`** (`src/app/shared/field/`): atributo sobre `<input>` y `<textarea>`. Ancho completo, alto
  `size-12`, radio `radius-4`, fondo `surface`, borde fino `border` que pasa a `accent` con el foco;
  placeholder `text-muted`. En `<textarea>` el alto es automático con un mínimo de `size-24`
  y se puede estirar en vertical (`resize: vertical`). Lo usan la bienvenida, Ajustes y el formulario de
  [Categorías](features/categories/index.md).
- **`dn-select`** (`src/app/shared/select/`): desplegable propio (no el `<select>` nativo de Android, que no
  respeta los colores de la app). Entradas `options` (`{ value, label, short? }`), `value` y `labelledby` (id
  del título visible, obligatorias) y `sizeWith` (opcional, lista de textos); salida `changed` con el valor elegido (no emite si es el actual). Botón
  de `size-8` (32 px) con el texto cerrado (`short` si lo hay, para que quepa junto a su título),
  borde `border`, fondo `surface` (el mismo que las tarjetas de Ajustes) y un `chevron` que gira; con foco o abierto, borde `accent`. **Tamaño estable:** el botón lleva ocultos (`select__sizer`, `visibility: hidden`, `aria-hidden`), apilados en una misma celda de rejilla con el texto visible, los textos cerrados de todas sus opciones y los de `sizeWith`; así mide siempre lo que el más largo y no cambia al elegir otra opción. Pasando a varios desplegables la unión de sus textos, todos miden igual (ancho mínimo `size-30`). La lista y sus opciones usan [`c-menu`](#bloques). La lista
  (`role="listbox"`, fondo `surface`, la fila bajo el dedo o el foco en `surface-raised`, `shadow-4`, `layer-5`, al menos `size-52`, alineada a la derecha) pinta el
  texto completo de cada opción en filas de `size-12`; la elegida va en `accent` con un `check`. Se
  cierra con clic fuera, otro clic en el botón, Esc (devuelve el foco al botón) o Tab. Teclado: flechas
  abren y mueven, Inicio/Fin, Intro o espacio eligen. Aparece con un fundido y un pequeño desplazamiento
  (`duration-4`, se anula con «Reducir animaciones»). Lo usan los desplegables de Preferencias en
  [Ajustes](features/settings/index.md#mismo-tamaño-en-los-desplegables).
- **`dnSwitch`** (`src/app/shared/switch/`): atributo sobre `<input type="checkbox">`; pone `role="switch"`.
  Pista `size-13` × `size-8` y bolita `size-6`. Apagado: pista
  `surface-raised` con borde `border` y bolita `text-secondary`. Encendido: pista `accent` y bolita
  `on-accent`. La bolita se desliza con `duration-4` y `easing-standard`. Desactivado: `opacity-4`.
  Foco: anillo `accent`. Modificador `switch--kept-on`: al encenderse usa `duration-kept-6`, así se ve
  moverse aunque se acaben de quitar las animaciones (solo en «Reducir animaciones»).
- **`dn-dialog`** (`src/app/shared/dialog/`): diálogo modal sobre `<dialog>` nativo. Entradas `open`
  (por defecto `false`), `tall` (altura fija `size-160`, 640 px, el contenido hace scroll dentro), `anchorTop` (por defecto `false`: en vez de centrado, queda fijo a `--dialog-anchor-top` = `space-8` del borde superior más la zona segura; con el teclado el viewport se encoge y solo se recorta por abajo, y su `max-block-size` deja un hueco inferior de `--dialog-margin` (~16 px) más la zona segura, ver [Gastos](features/expenses/index.md#decisiones)) y `title` (obligatoria, se pinta un `h2` enlazado con `aria-labelledby`); salida
  `closed`. El contenido se proyecta en el cuerpo y la zona de acciones usa el atributo
  `dialogActions`. Abre con `showModal()` y cierra con `close()` según `open`; se cierra (y emite
  `closed`, **después de que acabe la animación de salida**, para que el padre no lo quite antes; con un máximo de 1 s, porque un WebView frenado puede no avisar de que ha terminado) con Esc (`cancel`), clic fuera del cuadro y el botón de icono `close` «Cerrar». Fondo
  `surface-raised` algo oscurecido con `scrim` (`tint-4`), radio `radius-6`, sombra `shadow-4`, ancho máximo `size-120`, relleno `space-6`, márgenes `space-4` más
  zonas seguras, y `::backdrop` con `color-mix` de `scrim` al
  `tint-9`. Entrada y salida con `transition` y `@starting-style` (el cuadro entra y sale con opacidad y un pequeño desplazamiento y escala, `duration-6` y `easing-gentle`; fondo
  `::backdrop` que se oscurece progresivamente (sin difuminar) y vuelve a aclararse progresivamente con `duration-7` y `easing-gentle` (arranca de inmediato y se asienta despacio)) (se anula con «Reducir
  animaciones»). El servicio `OpenDialogs` (en la misma carpeta) lleva la pila de diálogos abiertos
  (`register`, `unregister`, `hasOpen`, `closeTop`): el botón atrás de Android cierra el de arriba sin
  navegar (ver [Inicio](features/home/index.md#botón-atrás-de-android)). Mientras un campo que abre el teclado
  (`opensKeyboard`, `shared/keyboard/`) tiene el foco, no se recoloca (ver
  [Ajustes](features/settings/index.md#primer-día-del-mes)). El relevo entre modales está en
  [Inicio](features/home/index.md#accesos-directos).
- **`dn-icon`** (`src/app/shared/icon/`): pinta un icono de línea fina por su `name`. Tamaño `--icon-size`,
  por defecto `size-6`. El host es `inline-flex`: si fuera en línea se apoyaría en la línea base del
  texto y el icono quedaría descentrado dentro de su contenedor. Iconos implementados (29): los 12 de categoría
  (`CATEGORY_ICONS`: `home`, `food`, `transport`, `leisure`, `health`, `shopping`, `clothes`, `education`,
  `travel`, `gift`, `pets`, `other`) y de
  interfaz `add`, `pin`, `chevron` (apunta a la derecha; `back` es su opuesto), `calendar`, `categories` (cuatro cuadrados), `settings`, `back`, `warning`, `close`,
  `delete`, `edit`, `check`, `search` (lupa) y `grip` (asa de 6 puntos para arrastrar; **excepción**: usa
  puntos rellenos con `fill="currentColor"`, no trazo), `logo` (dunas con
  sol, **provisional** hasta que haya logo), y los logos de marca `github` y `x` (rellenos, de Simple Icons,
  CC0; solo para el pie de Ajustes). Los demás se copian de `raw/marca/iconos.html` cuando hagan falta.
- **Selectores de categoría** (`src/app/features/categories/components/`, ver [Categorías](features/categories/index.md)):
  `dn-icon-picker` (rejilla de los 12 iconos de categoría) y `dn-color-picker` (los 11 colores
  `category-n` y el color propio). Radios nativos dentro de un `radiogroup`, con `aria-label` en español. Cada opción mide
  `size-14` (la muestra de color, `size-12`); la elegida lleva un anillo `accent`. El icono se pinta con el color de categoría elegido.
- **`dn-date-picker`** (`src/app/shared/date-picker/`): calendario propio en un `dn-dialog` anidado «Elegir
  fecha», que sustituye al `<input type="date">` de Android. Entradas `open`, `value` y `max`; salidas
  `closed` y `chosen`. Cuadrícula de 7 columnas (lunes primero), día elegido con anillo `accent`, hoy
  marcado, días posteriores a `max` desactivados. Detalle de uso en [Gastos](features/expenses/index.md#calendario).
- **`dn-expense-row`** (`src/app/features/expenses/components/expense-row/`): fila de gasto, un enlace a `/expenses/:id`.
  Es un `c-row c-row--roomy` con un `c-icon-badge` en el color de la categoría, sin estilos propios salvo el
  `display` del host: título en `font-weight-medium`, subtítulo en `text-secondary` y `font-size-3`, e importe con
  la fuente `display` (`c-row__value--strong`). Alto mínimo `size-12` más dos `space-3` (72 px). Con teclado
  muestra el foco de `c-row`. Detalle en [Gastos](features/expenses/index.md#fila-de-gasto).
- **Componentes del Historial** (`src/app/features/history/components/`, detalle en
  [Historial](features/history/index.md)). Usan los [bloques](#bloques) y dejan en su `.scss` solo lo propio:
  - **`dn-view-switch`**: pastilla segmentada (`role="radiogroup"`) de alto `size-12`, fondo `surface`,
    borde `border-width-1` en `border`, radio `radius-full` y relleno `space-1`. Un único fondo `accent`
    se desliza hasta la opción elegida (texto `on-accent`, `font-weight-medium`) con `duration-4` y
    `easing-standard`, como el pomo de `dnSwitch`; con las animaciones reducidas salta sin moverse.
  - **`dn-category-chips`**: fila con flechas de icono y 5 círculos de `size-12` solo con icono
    (`c-carousel--grid` y `c-chip--round`)
    (`role="radiogroup"`), fondo `surface`, borde `border-width-1`, radio `radius-full` y separación
    `space-2`; el elegido lleva borde `accent` y un tinte `color-mix`, y las archivadas borde discontinuo.
    Sin texto visible: ni debajo ni dentro de los chips. Al pasar de página se deslizan con `duration-4`
    y `easing-standard`.
  - **`dn-day-list`**: lista de gastos por día; cabeceras de día y de mes con su total y, por día, un `c-list`
    de filas `dn-expense-row`.
  - **`dn-bar-chart`**: barras HTML/CSS. Cada columna es un `button` de pista `space-12` × 4 de alto
    (`bar-chart-plot-size`), separación `space-1` y radio `radius-4` en la barra; segmentos con el color
    de la categoría, barra vacía con mínimo `space-1` en `border`, etiqueta en `text-muted` y `font-size-2`
    (en `accent` y con fondo `surface-raised` si está marcada). Transición con `duration-4`.
  - **`dn-category-breakdown`**: `c-list--spaced` de tarjetas `c-card--compact` con insignia
    `c-icon-badge--compact` (36 px), nombre, total y %; en Mes, el % del límite con una barra
    `c-progress--compact` (8 px) y el color de estado (`success`, `warning`, `danger`).
- **Estilos de arrastre** (`src/styles/s02_vendor/_drag-and-drop.scss`, reenviado desde `_index.scss`): el
  único contenido de `s02_vendor`. Son las clases de `@angular/cdk/drag-drop`: `.cdk-drag-preview` (`radius-6`,
  `shadow-4`), `.cdk-drag-placeholder` (`opacity-5`) y `.cdk-drag-animating` /
  `.cdk-drop-list-dragging .cdk-drag:not(.cdk-drag-placeholder)` (`transition` de `transform` con
  `duration-2` y `easing-standard`). Al usar tokens de duración, «Reducir animaciones» los anula. Los usa
  el modo edición de [Inicio](features/home/index.md#accesos-directos).
- **`dn-app-header`** (`src/app/shared/app-header/`): barra superior fija, en el shell. Fondo `background`,
  borde inferior `border-width-1`, alto `size-14` más la zona segura. Logo en un cuadrado
  `size-8` tintado de `accent` y «DUNA» en Roboto Serif; a la derecha, la fecha de hoy en `text-secondary`.
  Detalle en [la página principal](features/home/index.md).
- **`dn-tab-bar`** (`src/app/shared/tab-bar/`): barra inferior de navegación, en el shell, flotante: separada
  `space-4` de los lados y `space-2` del suelo (más la zona segura), rectángulo con `radius-6` y
  `shadow-4`. Fondo `surface`, borde `border-width-1`, activo en `accent`, «+» central redondo `size-14` con
  el fondo de superficie destacada (ver abajo). Se oculta mientras se escribe. Detalle en [la página principal](features/home/index.md).
- **Superficie destacada** (el «+» y el logo de la bienvenida): fondo plano `surface-raised`, borde fino de
  `accent` al `tint-7` y el icono en `accent`. **Sin degradados**: ni lineales ni brillos radiales
  (parecían generados por IA). Tampoco el degradado arena → naranja, que se probó en el «+» y no gustó.
- **Superficies con relieve** (`c-card--featured`, el resumen de Inicio, y `c-card--raised`, las tarjetas de categoría): borde fino, `shadow-2`
  o `shadow-4`, y tintes de color con `color-mix` (`tint-4`).

### Paginación y pulsación larga

- **Paginación** (`createPagination`, en `shared/pagination/`, con test): páginas de 5 (`PAGE_SIZE`) para el
  listado de categorías, «Elegir categoría», «Añadir fijada» y los chips del Historial. Recibe la lista y, si la
  página tiene que sobrevivir al componente, el signal donde guardarla.
- **Botonera** `nav[dnPager]` (`shared/pager/`): anterior, «n / total» y siguiente, con el bloque `c-pager`. Los
  chips del Historial ponen sus flechas a los lados y el calendario cambia de mes, así que no la usan.
- **Pulsación larga** (`createLongPress`, en `shared/long-press/`, con test): 450 ms (`LONG_PRESS_MS`), la misma en
  toda la app.

## Bloques

Clases `c-` de `src/styles/s04_components/`, un fichero `_c-<nombre>.scss` por bloque: piezas sin componente
Angular. Solo existen los modificadores y elementos que usa la app.

| Bloque | Qué es | Modificadores (`--`) y elementos (`__`) | Lo usan |
| ------ | ------ | --------------------------------------- | ------- |
| `c-actions` | Grupo de botones | `--fill`, `--center`, `--end`, `--start`, `--grid`, `--entering`, `__wide` | Formularios, detalles, diálogos, Inicio y «Añadir fijada» |
| `c-card` | Tarjeta con borde | `--compact`, `--rows` (sin relleno vertical), `--flush` (sin relleno), `--raised`, `--featured`, `--selected`, `--locked` | Resumen de Inicio, tarjeta y fila de categoría, reparto, detalles, Ajustes y panel de color |
| `c-carousel` | Páginas que se deslizan (`--carousel-page`) | `__track`, `__page`, `--grid`, `--bleed` | Listado de categorías, chips del Historial y selector de categoría |
| `c-chip` | Opción pulsable pequeña (`--chip-icon-color`) | `--round`, `--neutral`, `--selected`, `--inactive` (discontinuo), `--inline`, `--grow`, `__icon`, `__text`, `__text--figure` | Chips del Historial y formulario de gasto |
| `c-choice` | Casilla de elección con el input invisible encima (`--choice-color`) | `__input`, `__tile`, `--square`, `--round`, `--selected` | `dn-icon-picker`, `dn-color-picker` y chips del formulario de gasto |
| `c-form-field` | Campo con su etiqueta | `__heading`, `__label`, `__counter`, `__row`, `__symbol`, `__control`, `--figure`, `--loose` | Formularios de categoría y de gasto, y bienvenida |
| `c-heading` | Título con la fuente `display` | `--section`, `--display`, `--group`, `--body` (fuente del cuerpo) | Títulos de pantallas y diálogos, header y saludo |
| `c-icon-badge` | Icono sobre el tinte (`tint-4`) de su color (`--icon-badge-color`) | `--compact`, `--shared-tint`, `--featured` | Filas, tarjetas, reparto, detalles y logo de la bienvenida |
| `c-list` | Lista con borde y separadores | `__item`, `--spaced`, `--loose`, `--paged` (alto fijo de 5 filas) | Historial, detalle y archivadas, Inicio, selector de categoría, «Añadir fijada» y borrar datos |
| `c-menu` | Menú desplegable | `__trigger`, `__label`, `__value`, `__chevron`, `__list`, `__list--open`, `__option`, `__text`, `__check`, `--stretch` | `dn-select` (lista y opciones) y `dn-category-sort-menu` |
| `c-message` | Texto de estado | `--hint`, `--error`, `--success`, `--clamp` (2 líneas), `--empty` | Pantallas y componentes |
| `c-option-list` | Lista para elegir, con buscador y pie | `__footer`, `__layer`, `__layer--hidden`, `__link` | Selector de categoría y «Añadir fijada» |
| `c-pager` | Anterior, «n / total» y siguiente | `__page`, `__previous` | Listado de categorías, selector de categoría, «Añadir fijada» y calendario |
| `c-progress` | Barra de progreso, `size-3`; sin modificador de estado es `success` | `__fill`, `__segment`, `--compact`, `--segmented`, `--warning`, `--danger` | Resumen de Inicio, tarjeta de categoría y reparto |
| `c-row` | Fila de lista (`--row-category-color`) | `__body`, `__body--split`, `__title`, `__title--grow`, `__subtitle`, `__value`, `__value--figure`, `__value--strong`, `__icon`, `__icon--accent`, `__icon--category`, `--roomy`, `--flush`, `--divided`, `--quiet`, `--selected`, `--long-press` | Filas de categoría y de gasto, detalle, Ajustes, selector de categoría y «Añadir fijada» |
| `c-search` | Buscador con lupa | `__icon`, `__field` | Selector de categoría y «Añadir fijada» |
| `c-tag` | Etiqueta en pastilla | `--filled`, `--accent` | «Archivada», «Próximamente» y «Error 404» |

- `c-row` pinta el foco de teclado hacia dentro (4 px, `accent`).
- `c-icon-badge--shared-tint`: el fondo usa el tinte de `category-1` y el icono conserva su color. Así salen las
  insignias de «Elegir categoría», «Añadir fijada» y las filas de categoría.

## Layouts

Clases `l-` de `src/styles/s05_layouts/`: solo colocan, sin conocer el contenido. `<n>` es un paso de `space`.

| Layout | Qué coloca | Modificadores (`--`) y elementos (`__`) | Lo usan |
| ------ | ---------- | --------------------------------------- | ------- |
| `l-flex` | Flexbox | `--column`, `--wrap`, `--gap-{1,2,3,4,6,8}`, `--align-items-{start,center}`, `--justify-content-{center,between}`, `__area-grow` (ocupa el resto) | Pantallas y componentes |
| `l-grid` | Rejilla (2 columnas por defecto) | `--2`, `--6`, `--fixed-end`, `--gap-{2,3}`, `--align-items-start`, `--justify-items-center`, `--fill-odd` (la última celda impar ocupa la fila) | Formularios y selectores de icono y color |
| `l-page` | Márgenes de página (`space-4` a los lados), `display: block` | `--flush` (sin márgenes laterales), `--center` (centrada a pantalla completa, con zonas seguras), `--fit` (marca para que Inicio no rebote, ver `_reset.scss`) | Todas las páginas, con `host` |
| `l-page-header` | Título y acción | `--wrap`, `--gap-2`, `--margin-block-end-{0,2,3}`, `__area-overlap` (la acción no agranda la línea) | Inicio, categorías y Ajustes |

## Utilidades

Clases `g--` de `src/styles/s06_global/`, sin variantes por ancho. Solo se generan las que usa la app.

| Fichero         | Clases |
| --------------- | ------ |
| `_g-spacing`    | `g--margin-0`, `g--margin-block-start-{2,3,4,6}`, `g--margin-block-end-{2,3,6}`, `g--padding-inline-4`, `g--padding-block-{3,6,12}` (`space`) |
| `_g-typography` | `g--font-family-display`, `g--font-size-{2,3,8}`, `g--font-weight-{regular,medium,semibold}`, `g--line-height-5`, `g--text-align-{center,end}`, `g--text-wrap-balance`, `g--white-space-pre-line`, `g--overflow-wrap-anywhere`, `g--truncate`, `g--sr-only` |
| `_g-box`        | `g--max-inline-size-96`, `g--inline-size-full`, `g--min-inline-size-2ch`, `g--flex-none`, `g--align-self-{stretch,center}` |
| `_g-color`      | `g--color-{text,text-secondary,text-muted}` |

## Iconografía

- Estilo **línea fina**: SVG en cuadrícula de 24 px, trazo de 1,5 px, puntas y uniones redondeadas, sin
  relleno, color `currentColor`. Vista previa en `raw/marca/iconos.html`.
- Juego propio, dibujado a mano:
  - Categoría (12): hogar, comida, transporte, ocio, salud, compras, ropa, educación, viajes, regalos, mascotas,
    otros. Ahorro
    se dejó fuera (la app registra gastos).
  - Interfaz (12): añadir, atrás, editar, borrar, ajustes, calendario, exportar, importar, aceptar, cerrar,
    aviso, reloj de arena.
- Los iconos toman el color del texto o de la categoría; no llevan color propio.

## Decisiones

- **2026-12-19** · Diálogos con un componente propio `dn-dialog` sobre `<dialog>` nativo; de `@angular/cdk` solo se usa `drag-drop`.
  *Por qué:* `arch.md` pide elementos nativos y no hay librería de UI; el usuario solo autorizó el arrastre.
- **2026-12-19** · Acento principal arena y no el naranja. El naranja queda para énfasis.
  *Por qué:* encaja con la idea de arena y se distingue de las apps de finanzas (verde y azul). Probada y
  descartada la variante «Atardecer» (acento naranja): menos identidad.
- **2026-12-19** · Botón principal arena, ni pastilla ni rectángulo (radio de 16 px, `radius-6`). Iconos de línea fina.
  *Por qué:* es lo que se probó y prefirió frente a pastilla, rectángulo, tonal y a los iconos con relleno
  suave o trazo grueso.

- **2026-12-21** · Los títulos van en Roboto Serif (variable en peso 100-900 y ancho 50-150 %, latino) con ancho 110 % (`font-stretch-display`), y las cifras en Unbounded (`font-family-numeric`). Descartadas para los títulos Fraunces (parecía «de IA»), Playfair Display y Merriweather (estrechas y apretadas). *Por qué:* serif de letras anchas y muy usada; las cifras conservan su fuente.
- **2026-12-20** · El cuerpo va en Inter, no en DM Sans. *Por qué:* decisión de estilo del usuario.
- **2026-12-19** · Las fuentes Inter y Unbounded van como `.woff2` en `public/fonts/`, no desde Google Fonts ni con `@fontsource`.
  *Por qué:* la app funciona sin internet y así no se añaden dependencias.

- **2026-12-20** · Tema claro de duna: fondo arena, acento ocre con texto crema, y estados y categorías oscurecidos para mantener el contraste. *Por qué:* la paleta oscura con tinte marrón se veía apagada y genérica, y el ajuste de contraste entre capas no convenció. Las escalas de `raw/marca/paletas/antiguo/` son de aquella paleta. Queda por revisar el logo, la ilustración 404 y la bienvenida con el móvil.

- **2026-12-20** · Hay tono oscuro y «Tono de la aplicación» en Ajustes (Claro / Oscuro / Sistema, por defecto Oscuro). El claro de duna sigue siendo la referencia. *Por qué:* al probar el claro gustó, y se quiere poder elegir el oscuro sin perder la arena como color principal. Los tonos se implementan con `data-theme` en `<html>` y los mismos tokens `--dn-sys-color-*`; ningún componente cambia.

- **2026-12-20** · El tono oscuro pasa de marrón chocolate a negro neutro (`#0B0B0C`), tonalidad inversa del claro. *Por qué:* el marrón se notaba «chocolate»; así la arena queda reservada al acento y tiene hueco en la interfaz.

- **2026-12-20** · «Tono de la aplicación» usa un desplegable propio `dn-select`, no el `<select>` nativo, compacto, y la tercera opción se llama solo «Sistema». *Por qué:* el nativo de Android no seguía los colores de la app, era demasiado grande y el título ocupaba dos líneas.

- **2026-12-20** · Al cambiar de tono hay un fundido suave de 700 ms (`duration-7`, `easing-gentle`) con la View Transition de `document.startViewTransition`, activada con la clase `theme-transition` en `<html>` (como la de la bienvenida). No se anima al leer el tono guardado al arrancar, ni con «Reducir animaciones», ni si el navegador no tiene View Transitions. El desplegable pasa a usar el fondo `surface` de las tarjetas de Preferencias. *Por qué:* un cambio brusco de blanco a negro era un salto; y el desplegable en `surface-raised` desentonaba con la tabla.

- **2026-12-20** · `dn-select` se dimensiona con los textos de todas sus opciones y, si se pasa, con `sizeWith` (ocultos en una rejilla), no con un ancho fijo. *Por qué:* que el control no se mueva ni cambie de tamaño al elegir otra opción y que varios desplegables seguidos midan igual. Descartado: ancho fijo en números mágicos (se rompe al cambiar un texto o la fuente).

## Pendiente

- La opción del menú «Ordenar por» mide 40 px, menos que la zona táctil de 48 px. Se deja así hasta que el
  usuario lo decida.
- Logo (lo trabaja otro agente en `raw/designs/`). Mientras, el header usa el icono provisional `logo`.
- Paleta secundaria fría: sin uso decidido ni implementación.
- Al pasar las pantallas al catálogo se conservaron estas diferencias: el texto de los diálogos de confirmación
  va en color normal (`g--color-text`); los botones de archivar y borrar (categoría y gasto) no tienen separación
  entre sí; y «No se han podido leer los datos» del formulario de categoría no va en rojo.
