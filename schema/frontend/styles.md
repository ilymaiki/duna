# Estilos

Reglas base del SCSS. Siguen el sistema de diseño de los apuntes de clase (logongas.es: estructura de
carpetas, BEM, tokens, globales y layout).

Aquí está solo **cómo se hace**. Los colores, las escalas y los componentes concretos se irán definiendo
**a medida que se diseñe la interfaz**; cada vez que se añadan, se documentan en la wiki. El tema es
**oscuro siempre**.

## Árbol

```text
src/styles/
├── s01_utilities/    _variables.scss (escalas: colores, espacios, tipografía, breakpoints…) y _mixins.scss.
├── s02_vendor/       Reservada para estilos de terceros. Vacía mientras no se use ninguno.
├── s03_base/         _system-tokens.scss (--dn-sys-*) y _reset.scss.
├── s04_components/   c-*: bloques solo CSS que usan varios componentes.
├── s05_layouts/      l-*: colocación (_l-center, _l-flex, _l-columns…).
└── s06_global/       g--*: utilidades (_g-spacing, _g-typography, _g-box, _g-color).
```

- Las seis carpetas `sNN_` existen siempre, aunque solo tengan su `_index.scss` o un `.gitkeep`.
- Cada carpeta tiene un `_index.scss` que hace `@forward` de sus ficheros. Un fichero nuevo se añade ahí.
- `s01_utilities` no emite CSS: solo variables, mixins y funciones de SASS.
- No se crean ficheros vacíos hasta que tengan contenido.

## `styles.scss`

- Se usa `@use`, nunca `@import`.
- Orden: `s01_utilities` como `u`, `s02_vendor` como `vendor` y `s03`…`s06` en orden.
- Un fichero que necesita escalas o mixins hace `@use '../s01_utilities' as u;`.

## BEM

- En cada etiqueta, **una sola clase de bloque o de elemento**. Si hacen falta dos, se anida otra
  etiqueta.
- Las clases de elemento (`bloque__elemento`) van dentro de su bloque.
- Un bloque o un elemento solo lleva otras clases si son modificadores suyos (`--modificador`) o
  globales `g--`.
- Prefijos:

| Prefijo   | Qué es                                                    | Dónde                             |
| --------- | --------------------------------------------------------- | --------------------------------- |
| `c-`      | Bloque solo CSS, sin componente Angular                   | `s04_components/_c-<name>.scss`   |
| `l-`      | Layout                                                    | `s05_layouts/_l-<name>.scss`      |
| `g--`     | Utilidad global                                           | `s06_global/_g-<type>.scss`       |
| (ninguno) | Bloque de un componente Angular, con su nombre (`footer`) | `<name>.scss` junto al componente |

- Un fichero por bloque. Todo anidado con `&`: `&__elemento`, `&--modificador`.
- `!important` solo en las globales `g--`.
- Dos peligros:
  - **Nombrar el contenido en vez de la función**: `__title`, no `__welcome`; `--warning`, no `--red`.
  - **Crear dos elementos que son uno con un modificador**: `__item` y `__item--active`, no `__item` y
    `__active-item`.

## Tokens

| Tipo           | Nombre                        | Dónde se declara                           |
| -------------- | ----------------------------- | ------------------------------------------ |
| De sistema     | `--dn-sys-<escala>-<clave>`   | `s03_base/_system-tokens.scss`, con bucles |
| De diseño      | `--<bloque>-<decisión>`       | Al principio del bloque                    |
| Estado privado | `--<bloque>-privateState-<x>` | Después de los de diseño                   |

- Los de sistema se generan desde los mapas de `_variables.scss`. No se escriben a mano.
- Los de diseño van en kebab y sin `c-`, con un `--dn-sys-*` por defecto:
  `--footer-padding-block: var(--dn-sys-space-5)`. _Por qué:_ es la convención de logongas, y el bloque se
  personaliza cambiando un token.
- El estado privado guarda lo que cambia con los modificadores y los estados. Toma su valor de un token de
  diseño, y lo leen las propiedades.
- Los modificadores y los estados (`--disabled`, `:hover`) solo cambian el estado privado, nunca los
  tokens de diseño.
- Todo valor es un `var(--dn-sys-…)` (o un token del bloque que acaba en uno): nada de colores ni medidas
  a mano.

## Layouts

- Siempre dos niveles: el padre (`l-<name>`) y sus áreas (`l-<name>__area` o `__area-<nombre>`).
- Solo posición y tamaño. Nada de colores, fuentes ni bordes.
- `gap`, `align-items`, `justify-content` y `wrap` son modificadores del layout
  (`l-flex--gap-5`, `l-flex--align-items-center`).
- `text-align` no es del layout: va en `_g-typography`.
- Layouts genéricos antes que layouts de una pantalla. Solo se crea uno nuevo cuando una pantalla lo
  necesita.
- Las variantes por ancho son modificadores con sufijo (`l-columns--2\@tablet`), generadas con el mixin
  `responsive` al final del fichero.

## Globales

- Nombre: `g--<propiedad>-<clave de la escala>` (`g--margin-4`, `g--font-size-xl`). La clave es la misma
  que la del `--dn-sys-*`.
- Cada una cambia **una sola propiedad**, con `var(--dn-sys-…)` y `!important`.
- Se generan con `@each` o `@for` sobre los mapas de `s01_utilities`. No se escriben una a una.
- Las responsivas llevan el sufijo `\@tablet`, `\@desktop` o `\@fulldesktop`, generadas con
  `@include u.responsive using ($bp) { … }` al final del fichero.
- Cuatro familias, un fichero cada una: `_g-spacing`, `_g-typography`, `_g-box` (con responsivas) y
  `_g-color` (sin responsivas).

## Breakpoints

| Nombre        | Desde  |
| ------------- | ------ |
| `tablet`      | 600px  |
| `desktop`     | 960px  |
| `fulldesktop` | 1280px |

- Están en `$breakpoints` de `_variables.scss`. Nunca se escriben px a mano en un `@media`: se usa el
  mixin `responsive` o `map.get(u.$breakpoints, <name>)`.
- La app es móvil primero: lo normal es el ancho de un móvil y los breakpoints son la excepción.

## Recetas

Cada fichero nuevo se añade con `@forward` al `_index.scss` de su carpeta, y se documenta en la wiki.

**Un token de sistema**

1. Añade el valor a su mapa de `s01_utilities/_variables.scss`.
2. Comprueba que el bucle de `s03_base/_system-tokens.scss` genera su `--dn-sys-*`. Si es un mapa nuevo,
   añade el bucle.
3. Úsalo como valor por defecto de un token de diseño, no directamente en las propiedades.

**Un bloque `c-`** (solo CSS, sin componente Angular)

1. Crea `s04_components/_c-<name>.scss` con un único `.c-<name>`.
2. Dentro, en este orden: tokens de diseño, estado privado, propiedades, y `&__elemento` /
   `&--modificador`.

**Un layout `l-`**

1. Crea `s05_layouts/_l-<name>.scss`: el padre y sus `__area`. Solo posición y tamaño.
2. `gap`, alineación y `wrap` como modificadores, generados con bucles sobre las escalas.
3. Las variantes por ancho, al final, con `@include u.responsive using ($bp) { … }`.

**Una utilidad `g--`**

1. Añádela al `_g-<type>.scss` de su familia como `g--<propiedad>-<clave>`, generada con un bucle.
2. Si la familia tiene responsivas, añade la variante en el bloque `u.responsive` del final del fichero.
