---
description: Escalas completas en px de _variables.scss y a qué valor nuevo pasa cada token actual.
---

# Escalas

Todas en `s01_utilities/_variables.scss`, como mapas, y emitidas en `:root` como `--dn-sys-<escala>-<clave>`.
Los valores de cada escala que hoy no se usan se crean igualmente: están de reserva a propósito.

| Escala | Claves | Valor |
|---|---|---|
| `$space` | 0-16 | N × 4 px (0…64) |
| `$size` | 0-20, 24, 30, 40, 44, 52, 56, 64, 80, 96, 120, 160, 216 | N × 4 px |
| `$size` | `screen` | `100dvh` |
| `$font-size` | 1-16 | 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 36, 40, 44, 48 px |
| `$line-height` | 1-7 | 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6 |
| `$font-weight` | `regular`, `medium`, `semibold` | 400, 500, 600 |
| `$font-family`, `$font-stretch` | las actuales | sin cambios |
| `$radius` | 0-8, `full` | 0, 2, 4, 6, 8, 12, 16, 20, 24 px; 9999px |
| `$border-width` | 0-4 | N px |
| `$opacity` | 0-10 | N × 0.1 |
| `$tint` | 0-20 | N × 5 % |
| `$scale` | 0-10 | 0.90 + N × 0.01 |
| `$duration` | 0-10 | N × 100 ms |
| `$easing` | `standard`, `gentle`, `out` | las actuales; `out` = `ease-out` |
| `$layer` | 0-10 | N |
| `$shadow-white`, `$shadow-dark` | 0-5 | ver abajo |
| `$breakpoints` | las actuales | sin cambios |

`$duration` se emite dos veces: `--dn-sys-duration-N`, que pasa a `0s` al reducir animaciones, y
`--dn-sys-duration-kept-N`, que no cambia. Es la excepción que ya existe para el interruptor.

## De lo actual a lo nuevo

**Cuidado:** varias claves nuevas coinciden con claves viejas (`space-5` → `space-6`, `space-6` → `space-8`).
Hay que sustituir todas de una sola pasada, con un script que use un mapa y no reemplazos encadenados. Una
segunda pasada estropearía los valores.

| Actual | Nuevo |
|---|---|
| `space` 1, 2, 3, 4, 5, 6, 7 | 1, 2, 3, 4, 6, 8, 12 |
| `font-size` xs, sm, md, lg, xl, xxl, xxxl | 2, 3, 4, 6, 8, 12, 15 |
| `radius` field, button, card, full | 4, 6 (14 → 16 px), 6, full |
| `border-width` thin, drawing-fine, drawing | 1, 2 (1,5 → 2 px), 4 (3,5 → 4 px) |
| `opacity` disabled, placeholder | 4 (0,38 → 0,4), 5 |
| `scale` pressed, welcome-out, dialog-in | 7, 4, 7 |
| `duration` drag, fade, switch | 2, 4 (350 → 400 ms), 4 |
| `duration` edit, welcome, dialog, handoff | 6 (dialog y handoff, 550 → 600 ms) |
| `duration` theme, backdrop | 7 |
| `duration-kept` switch | `duration-kept-6` |
| `layer` dropdown, tab-bar, app-header | 5, 10, 10 |
| `shadow` card, fab, raised | 2, 3, 4 |

| `size` actual | Nuevo | `size` actual | Nuevo |
|---|---|---|---|
| touch | 12 | fab | 14 |
| select | 8 | icon-badge | 10 |
| control-inline | 30 | bar | 3 |
| icon | 6 | bar-thick | 3 (10 → 12 px) |
| tab-bar | 16 | switch-inline | 13 |
| app-header | 14 | switch-block | 8 |
| logo | 8 | switch-thumb | 6 |
| form-max | 96 | field-multiline | 24 |
| dialog-max | 120 | illustration | 56 |
| dialog-tall | 160 | screen | screen |
| picker | 14 | picker-swatch | 12 |

| `tint` actual | Nuevo | `tint` actual | Nuevo |
|---|---|---|---|
| icon-badge, dialog-dim | 4 | glass | 3 (16 → 15 %) |
| danger-soft, backdrop | 9 | glass-faint | 1 (4 → 5 %) |
| fab-border | 7 | glass-edge | 12 |
| shade | 11 | shine | 16 |
| floor-shadow | 15 | | |

**Valores escritos a mano en componentes:** `14%` → tint 3; `54rem` → size 216; `1.75rem` → size 7; `11rem` →
size 44; `13rem` → size 52; `9.5rem` → size 40; `1.5rem`, `1.25rem`, `.75rem` → size 6, 5, 3; `.125rem` →
border-width 2; `150ms` → duration 2; escala `.99` → scale 9; opacidad 0 y 1 → opacity 0 y 10; line-height 1.2
y 1.25 → 3, 1.4 → 5, 1.5 → 6; `z-index: 1` → layer 1; `0rem` → `0px`.

No son medidas del sistema y se quedan en el token de su bloque: número de columnas o de caracteres, ancho de
dígito, `100%`, `50%`, `100cqi`, ángulos, `1lh`, `2ch`, el arcoíris de `color-picker` y los valores internos de
los dibujos SVG.

## Sombras

Las que ya existen no cambian. La 1 y la 5 son nuevas, siguiendo los niveles de Lorenzo.

| Clave | `$shadow-white` | `$shadow-dark` |
|---|---|---|
| 0 | `none` | `none` |
| 1 | `0 1px 3px rgb(60 40 15 / 0.1)` | `0 1px 3px rgb(0 0 0 / 0.3)` |
| 2 | `0 2px 8px rgb(60 40 15 / 0.14)` | `0 2px 8px rgb(0 0 0 / 0.35)` |
| 3 | `0 4px 14px rgb(60 40 15 / 0.22)` | `0 4px 14px rgb(0 0 0 / 0.55)` |
| 4 | `0 6px 20px rgb(60 40 15 / 0.2)` | `0 6px 20px rgb(0 0 0 / 0.5)` |
| 5 | `0 15px 35px rgb(60 40 15 / 0.25)` | `0 15px 35px rgb(0 0 0 / 0.6)` |
