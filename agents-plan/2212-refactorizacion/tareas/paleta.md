---
description: Gamas y tonos exactos de $palette, y qué tono usa cada color de $colors-white y $colors-dark.
---

# Paleta y temas

Tono 1 = más oscuro, 9 = más claro, como en logongas. En **negrita**, los colores que la app ya usaba: no se
cambian. El resto se ha interpolado en OKLCH y está de reserva; se puede retocar sin que cambie nada a la vista.

## `$palette`

| Gama | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| `sand` | **#2a1f14** | **#5a4a36** | **#6f5d45** | #8f7b5d | #b09a77 | **#d2bb91** | **#f2e4c9** | **#f9f0dc** | **#fff9ea** |
| `carbon` | **#0b0b0c** | **#151516** | **#202022** | **#38383b** | #626262 | **#90908c** | **#bdbdb9** | #d8d8d5 | **#f4f4f2** |
| `ochre` | **#1a1206** | **#7f4412** | **#9a5518** | **#c4701f** | **#d9a55a** | **#f0a040** | **#e8b86d** | #f4d8ad | **#fff8ea** |
| `orange` | #361901 | #5e3207 | #8a4d12 | **#b8691f** | #c87b35 | #d88d48 | **#e8a05a** | #f4c8a0 | #feefe1 |
| `coral` | #3a140f | #652922 | #934136 | **#c45a4c** | #cf695c | **#d9786c** | #e99f95 | #f7c5be | #ffedea |
| `red` | **#1a0a08** | #541d16 | **#962f25** | **#b03a2e** | #ca4a3d | **#e55a4d** | **#ec6a5e** | #fdaca1 | #ffedeb |
| `pink` | #3e0b20 | #6b1d3c | #9c305b | **#d0457c** | #db5a8a | #e66d99 | **#f080a8** | #fcb6cc | #ffecf1 |
| `mauve` | #31172c | #562e4e | #7e4773 | **#a8629a** | #b370a4 | #be7daf | **#c98bb9** | #e3bcd8 | #fbedf7 |
| `violet` | #281740 | #422867 | #5e3a91 | **#7c4dbd** | #8b62c9 | #9a77d4 | **#a98be0** | #cdbdf1 | #f4efff |
| `indigo` | #192039 | #2e3a61 | #46568b | **#5f73b8** | #6e82c2 | #7e90cc | **#8e9fd6** | #bdc8ea | #edf1fd |
| `azure` | #03243a | #0f3e5d | #1e5a82 | #2e78aa | **#3e97d3** | #56a9e1 | **#6cbcf0** | #abd8f8 | #e5f4ff |
| `petrol` | #0e252f | #1d4659 | **#2c6a86** | #417b96 | #568da7 | #6a9fb8 | **#7fb2c9** | #b4d3e1 | #eaf4f9 |
| `teal` | #09262b | #17434a | #25616c | **#34828f** | #4894a0 | #5ca6b2 | **#6fb8c4** | #acd6dd | #e7f5f7 |
| `green` | #172710 | #2d4920 | **#456f32** | #517f3e | **#5e8f4a** | #76a762 | **#8fbf7a** | #bddab1 | #ebf5e7 |
| `yellow` | #2d1f06 | #553b0a | **#80590c** | #a07915 | **#c29a1f** | #daad38 | **#f2c14e** | **#ecd060** | #f7f2de |

Fuera de las gamas: `black` `#000000` y `white` `#ffffff`, sin tonos.

## Temas

Cada función apunta a un tono, nunca a un hexadecimal.

| Función | `$colors-white` | `$colors-dark` |
|---|---|---|
| `background` | sand 7 | carbon 1 |
| `surface` | sand 8 | carbon 2 |
| `surface-raised` | sand 9 | carbon 3 |
| `border` | sand 6 | carbon 4 |
| `scrim` | sand 1 | black |
| `text` | sand 1 | carbon 9 |
| `text-secondary` | sand 2 | carbon 7 |
| `text-muted` | sand 3 | carbon 6 |
| `accent` | ochre 3 | ochre 7 |
| `accent-strong` | ochre 4 | ochre 6 |
| `accent-pressed` | ochre 2 | ochre 5 |
| `on-accent` | ochre 9 | ochre 1 |
| `success` | green 3 | green 7 |
| `warning` | yellow 3 | yellow 7 |
| `danger` | red 4 | red 7 |
| `danger-pressed` | red 3 | red 6 |
| `on-danger` | ochre 9 | red 1 |
| `info` | petrol 3 | petrol 7 |
| `category-1` | orange 4 | orange 7 |
| `category-2` | coral 4 | coral 6 |
| `category-3` | mauve 4 | mauve 7 |
| `category-4` | indigo 4 | indigo 7 |
| `category-5` | teal 4 | teal 7 |
| `category-6` | green 5 | green 7 |
| `category-7` | yellow 5 | yellow 8 |
| `category-8` | ochre 3 | ochre 7 |
| `category-9` | azure 5 | azure 7 |
| `category-10` | violet 4 | violet 7 |
| `category-11` | pink 4 | pink 7 |
