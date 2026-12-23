# Estilos

Reglas del SCSS. Siguen el sistema de diseño de los apuntes de clase (logongas.es: carpetas, BEM, tokens,
globales y layouts). Al final está [en qué se aparta](#en-qué-se-aparta-de-logongas).

Aquí está **dónde va cada estilo y cómo se escribe**. Lo demás tiene su sitio:

- Qué bloques, layouts y utilidades existen y para qué se usa cada color:
  [wiki/design-system.md](../../wiki/design-system.md).
- Carpetas de `src/app`: [arch.md](arch.md). Nombres: [naming.md](naming.md). Pasos para crear una página, un
  componente o un color: [recipes.md](recipes.md).

## Dónde va cada estilo

Es lo primero que se decide. Busca la primera fila que encaje:

| Lo que quieres escribir                                     | Dónde va                                         |
| ----------------------------------------------------------- | ------------------------------------------------ |
| Un **valor**: color, medida, tiempo, sombra…                | `s01_utilities/_variables.scss`                  |
| Un mixin o una función de SASS                              | `s01_utilities/_mixins.scss`                     |
| Estilos para las clases de una **librería de terceros**     | `s02_vendor/`                                    |
| Un token de sistema, el reset, una fuente o una animación global | `s03_base/`                                 |
| Un **bloque sin componente Angular** (tarjeta, etiqueta…)   | `s04_components/`, clase `c-`                    |
| **Colocación**: márgenes de página, columnas, separación    | `s05_layouts/`, clase `l-`                       |
| **Una sola propiedad** en una etiqueta                      | `s06_global/`, clase `g--`                       |
| Un **componente Angular reutilizable**                      | Su `.scss`, junto al componente                  |
| Una **página**                                              | **En ningún `.scss`. Una página nunca lo tiene** |

Una página es lo que carga `app.routes.ts`. Se monta en su `.html` con componentes y con clases `c-`, `l-` y
`g--`. Tampoco lleva `styleUrl`, `styles` ni `style=""`.

**Correcto:** la página usa piezas que ya existen.

```html
<section class="c-card">
  <h2 class="c-heading">Este mes</h2>
  <p class="g--color-text-secondary">Todavía no hay gastos.</p>
</section>
```

**Incorrecto:** la página crea su propio `.scss` y vuelve a escribir una tarjeta.

```scss
.home {
  &__summary {
    padding: var(--dn-sys-space-4);
    border-radius: var(--dn-sys-radius-6);
    background: var(--dn-sys-color-surface-raised);
  }
}
```

_Por qué:_ si cada página tiene sus estilos, la misma tarjeta acaba escrita varias veces y para cambiarla hay que
buscarlas todas.

### Cuando una página necesita algo propio

Por este orden. Se pasa al siguiente solo si el anterior no basta:

1. **Usa lo que hay:** un componente, un `c-`, un `l-` o una `g--`.
2. **Amplía lo que hay:** un modificador en un bloque o un layout, o una familia más de `g--`.
3. **Crea un `c-` o un `l-`**, si es una pieza que se entiende fuera de esa página.
4. **Crea un componente Angular** en `components/` de su feature, con su `.scss`. Es lo que toca cuando la pieza es
   propia de la pantalla o tiene comportamiento.

No se crea un componente solo para guardar estilos si basta un bloque.

El componente de una página no tiene `.scss`, así que no puede usar `:host`. Los márgenes y el `display: block`
se los da un layout:

```ts
@Component({
  templateUrl: './history.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'l-page' },
})
```

## Árbol

```text
src/styles/
├── s01_utilities/    _variables.scss (paleta, temas y escalas) y _mixins.scss.
├── s02_vendor/       _drag-and-drop.scss. Un fichero por cada uso de una librería.
├── s03_base/         _system-tokens.scss, _reset.scss, _typography.scss (@font-face) y _motion.scss.
├── s04_components/   c-*: bloques sin componente Angular.
├── s05_layouts/      l-*: colocación.
└── s06_global/       g--*: _g-spacing, _g-typography, _g-box y _g-color.
```

- Cada carpeta tiene un `_index.scss` que hace `@forward` de sus ficheros. Un fichero nuevo se añade ahí.
- `s01_utilities` no emite CSS: solo variables, mixins y funciones de SASS.
- Un fichero de `s02_vendor` se llama por su función, no por la librería: `_drag-and-drop.scss`.
- No se crean ficheros vacíos, salvo los `_index.scss`.

### Orden de `_variables.scss`

Es un único fichero. El código no lleva comentarios, así que las secciones se reconocen por este orden, por el
nombre de los mapas y por una línea en blanco entre ellos:

| Nº  | Sección            | Mapas                                                                     |
| --- | ------------------ | ------------------------------------------------------------------------- |
| 1   | Paleta             | `$palette`                                                                |
| 2   | Temas              | `$colors-white`, `$colors-dark`                                           |
| 3   | Tipografía         | `$font-family`, `$font-stretch`, `$font-weight`, `$font-size`, `$line-height` |
| 4   | Espacios           | `$space`                                                                  |
| 5   | Tamaños            | `$size`                                                                   |
| 6   | Bordes y radios    | `$border-width`, `$radius`                                                |
| 7   | Sombras            | `$shadow-white`, `$shadow-dark`                                           |
| 8   | Opacidad y tintes  | `$opacity`, `$tint`                                                       |
| 9   | Movimiento         | `$duration`, `$easing`, `$scale`                                          |
| 10  | Capas              | `$layer`                                                                  |
| 11  | Breakpoints        | `$breakpoints`                                                            |

### Orden de `_motion.scss`

1. `@keyframes`.
2. Transición entre páginas.
3. Bienvenida.
4. Cambio de tema.
5. Reducir animaciones.

Aquí solo van los `@keyframes` que usa más de un sitio, con prefijo `dn-` (`dn-fade-in`). Los de un único
componente se quedan en su `.scss`.

## `styles.scss`

- Se usa `@use`, nunca `@import`.
- Orden: `s01_utilities` como `u`, `s02_vendor` como `vendor` y `s03`…`s06` en orden.
- Un fichero que necesita mapas o mixins hace `@use '../s01_utilities' as u;`. Para leer un `--dn-sys-*` no hace
  falta ningún `@use`.

## Escalas

Si un valor no está en una escala, no se usa. Si de verdad hace falta, se añade a su escala
([recipes.md](recipes.md)).

Cada mapa se convierte en tokens de sistema: `--dn-sys-<escala>-<clave>`. Por ejemplo, `$space` da
`--dn-sys-space-4`.

| Mapa                           | Claves                                                                  | Valor                                                                 |
| ------------------------------ | ----------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `$space`                       | 0-16                                                                    | N × 4 px                                                              |
| `$size`                        | 0-20, 24, 30, 40, 44, 52, 56, 64, 80, 96, 120, 160, 216                 | N × 4 px                                                              |
| `$size`                        | `screen`                                                                | `100dvh`                                                              |
| `$font-size`                   | 1-16                                                                    | 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 36, 40, 44, 48 px     |
| `$line-height`                 | 1-7                                                                     | 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6                                       |
| `$font-weight`                 | `regular`, `medium`, `semibold`                                         | 400, 500, 600                                                         |
| `$font-family`                 | `body`, `display`, `numeric`                                            | Texto, títulos y cifras                                               |
| `$font-stretch`                | `display`                                                               | 110%                                                                  |
| `$radius`                      | 0-8, `full`                                                             | 0, 2, 4, 6, 8, 12, 16, 20, 24 px; `full` = 9999px                     |
| `$border-width`                | 0-4                                                                     | N px                                                                  |
| `$opacity`                     | 0-10                                                                    | N × 0.1                                                               |
| `$tint`                        | 0-20                                                                    | N × 5 %                                                               |
| `$scale`                       | 0-10                                                                    | 0.90 + N × 0.01                                                       |
| `$duration`                    | 0-10                                                                    | N × 100 ms                                                            |
| `$easing`                      | `standard`, `gentle`, `out`                                             | Dos curvas propias; `out` = `ease-out`                                |
| `$layer`                       | 0-10                                                                    | N (`z-index`)                                                         |
| `$shadow-white`, `$shadow-dark` | 0-5                                                                    | De ninguna a la más marcada. Se emiten como `--dn-sys-shadow-N`       |
| `$breakpoints`                 | `tablet`, `desktop`, `fulldesktop`                                      | Ver [Breakpoints](#breakpoints). No se emiten                         |

- **Número × paso.** En las escalas regulares el valor se calcula: `space-4` = 4 × 4 = 16 px, `duration-6` =
  6 × 100 = 600 ms. En `$font-size`, `$line-height`, `$radius` y las sombras el número es solo la posición: se mira
  en la tabla.
- **Siempre `px`, nunca `rem`.**
- **La clave es un número, no un uso.** No hay `opacity-disabled` ni `size-touch`: el uso lo nombra el token del
  bloque (`--button-opacity-disabled`). Solo tienen nombre las claves que no son una cantidad, como `full` o
  `semibold`.
- **`space` separa y `size` mide.** `space` es para `margin`, `padding`, `gap` y desplazamientos; `size`, para el
  ancho y el alto.
- Las escalas están completas a propósito: que un valor no se use no es motivo para borrarlo.
- La zona táctil mínima, 48 px, es `size-12`.
- `$tint` es el porcentaje de un color dentro de `color-mix`:

```scss
background: color-mix(in srgb, var(--dn-sys-color-danger) var(--dn-sys-tint-4), transparent);
```

### Qué valores no son del sistema

Estos no van en ninguna escala. Se escriben en su bloque, y llevan un token de bloque si el número solo no se
entiende (`--month-summary-digit-width: 0.67`):

- Número de columnas o de caracteres y ancho de un dígito.
- Valores relativos: `100%`, `50%`, `1fr`, `100cqi`, `1lh`, `2ch`.
- Ángulos, el arcoíris de `color-picker` y las medidas internas de un dibujo SVG.
- El `1px` y el `inset(50%)` de `g--sr-only`, que esconden el texto sin quitarlo para el lector de pantalla.
- Palabras de CSS (`auto`, `transparent`, `inherit`, `currentColor`), `env(safe-area-inset-*)` y el `0` que quita
  algo (`margin: 0`, `border: 0`).
- `black` y `white` en el dibujo del selector de color (el degradado de saturación y brillo y sus anillos): son
  fijos y no cambian con el tema.

`calc()` se puede usar si sus medidas salen de tokens: `calc(-1 * var(--dn-sys-space-2))`.

La opacidad, el interlineado y el `z-index` sí tienen escala, aunque el valor sea 0 o 1.

## Paleta y temas

La app tiene dos temas, claro y oscuro. En Ajustes se elige uno de los dos o «Sistema», que sigue al móvil.

Un color pasa por tres niveles:

| Nivel       | Ejemplo                     | Qué es                                                 | Quién lo usa               |
| ----------- | --------------------------- | ------------------------------------------------------ | -------------------------- |
| **Gama**    | `sand`, tono 7              | Un color de `$palette`. Aquí está el hexadecimal       | Solo los temas             |
| **Función** | `background`                | Para qué sirve el color. Cada tema le da un tono       | Componentes, `c-` y `g--`  |
| **Token**   | `--dn-sys-color-background` | La función en CSS. Cambia sola al cambiar de tema      | Las propiedades            |

- Cada gama tiene **9 tonos: 1 es el más oscuro y 9 el más claro**. `black` y `white` van aparte, sin tonos.
- `$colors-white` (claro) y `$colors-dark` (oscuro) tienen **las mismas funciones**. Cada una guarda gama y tono
  (o `black` / `white`, que no tienen tonos), nunca un hexadecimal.
- Un componente usa **la función**, nunca la gama ni un hexadecimal.

```scss
$colors-white: (
  background: (sand, 7),
  text: (sand, 1),
);

$colors-dark: (
  background: (carbon, 1),
  text: (carbon, 9),
);
```

| Correcto                                  | Incorrecto                             | Por qué falla                               |
| ----------------------------------------- | -------------------------------------- | ------------------------------------------- |
| `color: var(--dn-sys-color-text)`         | `color: var(--dn-sys-color-sand-1)`    | En el tema oscuro seguiría siendo marrón    |
| `background: var(--dn-sys-color-surface)` | `background: #f9f0dc`                  | No cambia con el tema ni con la paleta      |

- Las sombras también cambian con el tema: se usa `--dn-sys-shadow-N` y cada tema pone la suya.
- Hexadecimales fuera de `_variables.scss` solo hay tres excepciones: el arcoíris de
  `color-picker`, su color inicial en `color-picker.ts` y el `theme-color` de `index.html`.

## BEM

- En cada etiqueta, **una sola clase de bloque o de elemento**. Si hacen falta dos, se anida otra etiqueta.
- Las clases de elemento (`bloque__elemento`) van dentro de su bloque.
- Un bloque o un elemento solo lleva otras clases si son modificadores suyos (`--modificador`) o globales `g--`.
- Un componente de atributo, como `dnButton`, pone él mismo la clase de su bloque. Esa no cuenta: la etiqueta puede
  llevar además un elemento del bloque que la contiene.
- Prefijos:

| Prefijo   | Qué es                                                    | Dónde                             |
| --------- | --------------------------------------------------------- | --------------------------------- |
| `c-`      | Bloque sin componente Angular                             | `s04_components/_c-<name>.scss`   |
| `l-`      | Layout                                                    | `s05_layouts/_l-<name>.scss`      |
| `g--`     | Utilidad global                                           | `s06_global/_g-<type>.scss`       |
| (ninguno) | Bloque de un componente Angular, con su nombre (`switch`) | `<name>.scss` junto al componente |

- Un fichero por bloque. Todo anidado con `&`: `&__elemento`, `&--modificador`.
- El `.scss` de un componente Angular tiene su bloque y, si hace falta, `:host` para el `display`. Si una parte ya
  la da un `c-`, un `l-` o una `g--`, se usa en el `.html` y no se vuelve a escribir.
- `!important` solo en las globales `g--`.
- Dos peligros:
  - **Nombrar el contenido en vez de la función**: `__title`, no `__welcome`; `--warning`, no `--red`.
  - **Crear dos elementos que son uno con un modificador**: `__item` y `__item--active`, no `__item` y
    `__active-item`.

## Tokens

| Tipo           | Nombre                        | Dónde se declara                             |
| -------------- | ----------------------------- | -------------------------------------------- |
| De sistema     | `--dn-sys-<escala>-<clave>`   | `s03_base/_system-tokens.scss`, con un mixin |
| De bloque      | `--<bloque>-<decisión>`       | Al principio del bloque                      |
| Estado privado | `--<bloque>-privateState-<x>` | Después de los de bloque                     |

- Los de sistema se generan desde los mapas de `_variables.scss`. No se escriben a mano.
- Los de bloque van sin `c-`: `.c-card` usa `--card-padding`. Los de un layout conservan la `l-`: `--l-flex-gap`.
- Todo valor acaba en un `--dn-sys-*`, salvo [los que no son del sistema](#qué-valores-no-son-del-sistema).

### Antes de crear un token de bloque

Una propiedad **puede leer un `--dn-sys-*` directamente**. Es lo normal. Solo se crea un token de bloque si se
cumple una de estas tres condiciones:

| ¿Qué pasa con el valor?                                    | Qué se hace                                                      |
| ---------------------------------------------------------- | ---------------------------------------------------------------- |
| Es fijo y la propiedad ya dice para qué es                 | **Sin token.** `padding: var(--dn-sys-space-4)`                  |
| Cambia con un modificador o un estado                      | Token de bloque y [estado privado](#estado-privado)              |
| Se personaliza desde fuera del bloque                      | Token de bloque: `--button-inline-size`                          |
| El nombre explica un uso que la propiedad sola no dice     | Token de bloque: `--switch-thumb-size: var(--dn-sys-size-6)`     |

No se copian tokens de sistema uno a uno. Si el nombre del token repite el de la escala, sobra:

```scss
.month-summary {
  --month-summary-space-4: var(--dn-sys-space-4);
  --month-summary-font-size-3: var(--dn-sys-font-size-3);

  padding: var(--month-summary-space-4);
  font-size: var(--month-summary-font-size-3);
}
```

Así es correcto. `bar-size` se queda porque nombra un uso:

```scss
.month-summary {
  --month-summary-bar-size: var(--dn-sys-size-3);

  padding: var(--dn-sys-space-4);
  font-size: var(--dn-sys-font-size-3);

  &__bar {
    block-size: var(--month-summary-bar-size);
  }
}
```

### Estado privado

Guarda lo que cambia con los modificadores y los estados (`--danger`, `:hover`, `:disabled`).

- Toma su valor de un token de bloque, y lo leen las propiedades.
- Los modificadores y los estados solo cambian el estado privado, nunca los tokens de bloque.
- Desde fuera del bloque no se toca.

```scss
.c-tag {
  --tag-background: var(--dn-sys-color-surface-raised);
  --tag-background-active: var(--dn-sys-color-accent);

  --tag-privateState-background: var(--tag-background);

  padding-inline: var(--dn-sys-space-2);
  border-radius: var(--dn-sys-radius-full);
  background: var(--tag-privateState-background);

  &--active {
    --tag-privateState-background: var(--tag-background-active);
  }
}
```

`padding-inline` y `border-radius` no cambian: leen el sistema directamente. El fondo cambia: lleva token y estado
privado.

### Personalizar un bloque desde fuera

| Quién lo cambia                                 | Cómo                                                                    |
| ----------------------------------------------- | ----------------------------------------------------------------------- |
| Una página                                      | Con un modificador del bloque o una entrada (`input()`) del componente  |
| Un componente, a un `dnButton` o `dnField` suyo | Su elemento cambia el token: `&__action { --button-inline-size: 100%; }` |
| Un dato que solo se sabe al ejecutar            | En el `.html`: `[style.--expense-row-color]="colorVar()"`               |

El token se cambia **en la misma etiqueta** que lleva el bloque. En una etiqueta de fuera no funciona, porque el
bloque lo vuelve a declarar.

TypeScript también lee algunos tokens. Antes de renombrar uno, búscalo en los `.ts`, no solo en los `.scss`.

## Movimiento

- Toda animación o transición usa `--dn-sys-duration-*`, `--dn-sys-easing-*` y, si cambia de tamaño,
  `--dn-sys-scale-*`. Con un valor a mano, «Reducir animaciones» no la quitaría.
- Al reducir animaciones, `--dn-sys-duration-*` pasa a `0s` y `--dn-sys-scale-*` a `1`. Lo hace un único mixin de
  `_mixins.scss`, que usan el ajuste de la app (`:root.reduce-motion`) y el del móvil (`prefers-reduced-motion`).
  Un componente no lo programa por su cuenta.
- `$duration` se emite dos veces. `--dn-sys-duration-kept-N` vale lo mismo que `--dn-sys-duration-N`, pero **no se
  anula**. Es una excepción: solo la usa el interruptor de «Reducir animaciones», para que se vea que ha cambiado.

## Layouts

- Solo posición y tamaño. Nada de colores, fuentes ni bordes.
- Dos niveles cuando reparte a sus hijos: el padre (`l-<name>`) y sus áreas (`l-<name>__area` o
  `__area-<nombre>`), cuando un hijo necesita algo propio. `l-page` solo pone los márgenes de la página, así que no
  necesita áreas.
- `gap`, `align-items`, `justify-content` y `wrap` son modificadores del layout (`l-flex--gap-6`,
  `l-flex--align-items-center`).
- `text-align` no es del layout: va en `_g-typography`.
- Layouts genéricos antes que layouts de una pantalla. Solo se crea uno nuevo cuando una pantalla lo necesita.
- Las variantes por ancho son modificadores con sufijo (`l-grid--2\@tablet`), generadas con el mixin `responsive` al
  final del fichero, y solo si una pantalla las usa.

## Globales

- Nombre: `g--<propiedad>-<clave de la escala>` (`g--margin-block-end-3`, `g--font-size-8`, `g--color-text-secondary`). La
  clave es la misma que la del `--dn-sys-*`.
- Cada una cambia **una sola propiedad**, con `var(--dn-sys-…)` y `!important`. Si alguna tiene que saltarse esta
  regla, se anota aquí.
- Dos se saltan la regla de una sola propiedad, porque cada una es un efecto que no funciona por partes:
  `g--truncate` (una línea que acaba en puntos suspensivos) y `g--sr-only` (texto que solo lee el lector de
  pantalla).
- Las que no salen de una escala llevan el valor de CSS como clave (`g--text-align-center`, `g--flex-none`); el
  `100%` es `full` (`g--inline-size-full`).
- Se generan con `@each` sobre una lista con las claves que se usan. No se escriben una a una.
- Cuatro ficheros: `_g-spacing`, `_g-typography`, `_g-box` y `_g-color`.
- Solo se generan las clases que se usan: para una nueva se añade su clave a la lista, y la que se queda sin uso se
  quita. Lo mismo vale para los modificadores de un `c-` o un `l-`. _Por qué:_ todo este CSS se descarga al abrir la
  app.
- Las variantes por ancho llevan el sufijo `\@tablet`, `\@desktop` o `\@fulldesktop`, y se generan con el mixin
  `responsive` al final del fichero, solo si una pantalla las usa. `_g-color` nunca las tiene.
- Si una etiqueta necesita muchas `g--`, lo que falta es un bloque `c-`.

## Breakpoints

| Nombre        | Desde  |
| ------------- | ------ |
| `tablet`      | 600px  |
| `desktop`     | 960px  |
| `fulldesktop` | 1280px |

- Están en `$breakpoints` de `_variables.scss`. No se emiten como token, porque un `@media` no puede leer un
  `var()`.
- Nunca se escriben px a mano en un `@media`: se usa el mixin `responsive` o
  `map.get(u.$breakpoints, <name>)`.
- La app es móvil primero: lo normal es el ancho de un móvil y los breakpoints son la excepción.

## Recetas

Las de un color nuevo y un valor nuevo de una escala están en [recipes.md](recipes.md). Cada fichero nuevo se añade
con `@forward` al `_index.scss` de su carpeta, y se documenta en la wiki.

**Un bloque `c-`** (sin componente Angular)

1. Comprueba que no existe ya, ni se resuelve con un modificador de otro.
2. Crea `s04_components/_c-<name>.scss` con un único `.c-<name>`.
3. Dentro, en este orden: tokens de bloque (solo [los que hacen falta](#antes-de-crear-un-token-de-bloque)), estado
   privado, propiedades, `&__elemento` y `&--modificador`.

**Un layout `l-`**

1. Crea `s05_layouts/_l-<name>.scss`: el padre y, si reparte a sus hijos, sus `__area`. Solo posición y tamaño.
2. `gap`, alineación y `wrap` como modificadores, solo los que se usan; si son varios, con un bucle sobre sus
   claves.
3. Si una pantalla necesita variantes por ancho, al final, con `@include u.responsive using ($bp) { … }`.

**Una utilidad `g--`**

1. Añádela al `_g-<type>.scss` de su familia como `g--<propiedad>-<clave>`, generada con un bucle:

   ```scss
   @each $key in 2, 3, 6 {
     .g--margin-block-end-#{$key} {
       margin-block-end: var(--dn-sys-space-#{$key}) !important;
     }
   }
   ```

2. Si una pantalla necesita la variante por ancho, añádela al final del fichero:

   ```scss
   @use '../s01_utilities' as u;

   @include u.responsive using ($bp) {
     @each $key in 2, 3, 6 {
       .g--margin-block-end-#{$key}\@#{$bp} {
         margin-block-end: var(--dn-sys-space-#{$key}) !important;
       }
     }
   }
   ```

## En qué se aparta de logongas

- **Escalas de más:** opacidad, tintes, escala de tamaño, tiempos y capas. Sus apuntes no las dan.
- **Un único `space`** para `margin` y `padding`, en vez de una escala para cada uno. El paso es el mismo, de 4 en
  4 px.
- **Escalas más largas:** `space` llega a 16 (64 px) y `font-size` a 16 (48 px).
