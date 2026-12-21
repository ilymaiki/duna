---
description: "Ajustes: Perfil (nombre opcional), Preferencias (idioma «Próximamente», moneda, formato de importes, primer día del mes, tono de la aplicación, reducir animaciones), Avanzado (copia de seguridad «Próximamente» y borrar datos), Acerca de (licencia y código) y los enlaces del autor al final."
---

# Ajustes

Pantalla `/settings`, en `src/app/features/settings/`. Funcionan el nombre y «Reducir animaciones»; el
resto se irá rellenando.

## Qué muestra

Título «Ajustes» en Roboto Serif, cuatro secciones (`<section>` con su `<h2>`) en tarjetas, separadas por `space-4`, y los enlaces del autor al final:

| Sección            | Contenido                                                                     | Estado       |
| ------------------ | ----------------------------------------------------------------------------- | ------------ |
| Perfil             | «Tu nombre»: campo `dnField`, ayuda «Opcional. Sale en el saludo del inicio.» y «Guardar» | Funciona |
| Preferencias       | «Idioma» (`Español`), primero por ser más importante. Se traducirá al inglés más adelante | Próximamente |
|                    | «Moneda»: desplegable `dn-select` con Euro (€), Dólar ($) y Libra (£)         | Funciona     |
|                    | «Formato de importes»: desplegable con la misma cantidad en cada estilo (`1.234,56 €`, `1234,56 €`, `€1,234.56`), con la moneda elegida | Funciona |
|                    | «Primer día del mes»: desplegable con Día 1, 5, 15, 25 u Otro (ver [Primer día del mes](#primer-día-del-mes)) | Funciona |
|                    | «Tono de la aplicación»: desplegable `dn-select` con Claro, Oscuro y Sistema | Funciona     |
|                    | «Reducir animaciones» con un interruptor `dn-switch`                           | Funciona     |
| Acerca de          | «Licencia» (MIT, abre un diálogo) y «Código fuente» (fila-enlace al repositorio en GitHub)     | Funciona     |
| Avanzado           | «Exportar datos» e «Importar datos»                                           | Próximamente |
|                    | «Borrar datos» (botón `danger` pequeño que abre un diálogo, ver [Borrar datos](#borrar-datos))   | Funciona     |

Las filas sin hacer (hoy solo «Idioma» y la copia de seguridad) llevan una etiqueta «Próximamente» y no se pueden pulsar. Si los datos no se pueden
leer, la pantalla solo dice «No se han podido leer los datos».

### Filas

Las tarjetas de filas (`settings__card--rows`) no tienen relleno vertical; cada fila tiene el mismo
`padding-block` (`space-1`) y alto mínimo `size-touch`, así todas miden igual (48 px) con o sin desplegable
(`size-select` 32 px, menos alto que la fila). Así el texto queda a la misma distancia del borde
de la tarjeta y del separador en todas las filas. Nombre a la izquierda; valor, etiqueta o interruptor a
la derecha.

### Enlaces del autor

Al final de la pantalla, tras «Acerca de» (un `<nav>`), sin tarjeta y **sin texto**: tres iconos circulares centrados (`size-icon-badge`,
zona táctil `size-touch`), enlaces con `target="_blank"` y `rel="noopener noreferrer"`. En Android,
Capacitor los abre en el navegador del móvil. Van en el flujo normal: se llega a ellos desplazándose, no quedan fijos.

| Icono                                 | Enlace                           | `aria-label`               |
| ------------------------------------- | -------------------------------- | -------------------------- |
| `logo`, del mismo color que GitHub y X     | https://github.com/ilymaiki/duna | Código de DUNA en GitHub   |
| `github`, círculo neutro              | https://github.com/ilymaiki      | GitHub de ilymaiki         |
| `x`, círculo neutro                   | https://x.com/ilymaiki           | X (Twitter) de @ilymaiki   |

## Scroll

Ajustes **se desplaza**: con las filas nuevas ya no cabe en una pantalla, así que se quitó el bloqueo `html:has(.settings)` de
`_reset.scss`. Inicio sigue sin desplazarse.

## Primer día del mes

- Desplegable con **Día 1, Día 5, Día 15, Día 25 y Otro…**: los días de cobro habituales. «Otro…» abre un `dn-dialog` «Primer día del mes» con un campo numérico (prefijado con el día actual) y «Guardar» / «Cancelar»; «Guardar» se activa con un día de **1 a 28** (el 29–31 no existe en todos los meses). Si el día guardado no es uno de los cuatro, sale también como opción («Día 12»), y «Otro…» sirve para cambiarlo.
- **Por qué un diálogo y no un campo en la fila:** al escribir en la página, Android reduce la pantalla por el teclado y desplaza la página hasta abajo del todo (sobre todo con el campo ya en la página, más abajo que el nombre). En un diálogo no hay página que desplazar; los campos de los diálogos ya se comportan bien. El diálogo sigue **centrado**. Al enfocar un campo de texto, `dn-dialog` fija su posición (`margin-block-start` en px, medido justo antes de que salga el teclado): Android reduce la pantalla y un diálogo centrado subía. Al soltar el foco vuelve a centrarse tras 400 ms. Vale para todos los diálogos. Se descartaron `anchorTop` (pegado arriba, feo) y `windowSoftInputMode="adjustNothing"` (iba contra el diseño de los formularios, cuyos campos de abajo quedarían tapados). Además, mientras haya un diálogo modal abierto se bloquea el scroll de la página de detrás (`html:has(dialog:modal)` en `_reset.scss`, como ya hacía Inicio): el `<dialog>` no lo bloquea solo y Android desplazaba el fondo al abrirse el teclado. Se probaron antes guardar al terminar y centrar el campo con `scrollIntoView`, sin arreglarlo.
- Cambia qué gastos cuentan en «el mes» en Inicio y Categorías (`monthKey` / `isInMonth`, ver [data](../data/index.md)). Con
  el día 25, el mes «Diciembre 2026» va del 25-12 al 24-01. Solo se guarda el día: nada se reescribe ni se pierde, y al volver
  al 1 todo queda como estaba.
- Los límites siguen siendo por mes (`AAAA-MM`) y heredan igual; el mes se llama como el día en que **empieza**.

## Formato de importes

Tres estilos; cada opción es su propio ejemplo (`123456` céntimos) en la moneda elegida: `comma` (`1.234,56 €`, el de siempre),
`plain` (`1234,56 €`, sin separador de miles) y `point` (`€1,234.56`). Lo usa `formatMoney` en Inicio, Categorías y su detalle.
**El campo de importe de los formularios sigue admitiendo coma o punto** y se rellena con coma; no cambia con este ajuste.

## Acerca de

«Licencia» (MIT) es una fila-botón que abre un `dn-dialog` pequeño («Licencia MIT», con las mismas animaciones que los otros diálogos de Ajustes): qué permite la licencia, que se ofrece «tal cual», que los datos solo están en el móvil, copyright, tipografías (SIL OFL 1.1) y repositorio; se cierra con «Cerrar». Después, la fila-enlace «Código fuente» al repositorio. La versión **no sale**: `package.json` (0.0.0) y Android (1.0) no
coinciden y leerla bien pide `@capacitor/app` (dependencia nueva; se pregunta antes).

## Nombre

- El campo empieza con el nombre guardado. «Guardar» se activa si el borrador limpio
  (`normalizeOptionalName`) es válido **y distinto** del guardado. Vacío vale: **quita el nombre**.
- Disposición: etiqueta «Tu nombre» con el estado («Guardado» o el error) y «Borrar nombre»; debajo el campo con «Guardar» al lado; debajo la ayuda.
- Al guardar: `DataStore.setName()`. Bien: «Guardado» con un `check` (`role="status"`). Mal: «No se ha podido guardar».
  El mensaje se borra al volver a escribir.
- «Borrar nombre» es un texto pequeño, apagado (`text-muted`) y sin subrayado, **sin caja de botón**, a la derecha de la etiqueta «Tu nombre», con el mismo ancho que «Guardar» (`size-control-inline`) y el texto centrado, para que los dos queden alineados. Solo sale si hay nombre; guarda `""` de un toque.
- Animaciones (`animate.enter` / `animate.leave`, fundido solo de opacidad (sin movimiento), `duration-switch`, se anulan con
  «Reducir animaciones»): entran y salen «Borrar nombre», «Guardado» y el error. El texto que sale deja de ocupar sitio
  (`position: absolute`) para que el nuevo no salte.
- El saludo de Inicio usa el nombre nuevo al volver a la pestaña.

## Borrar datos

Sección «Avanzado» (antes «Copia de seguridad»), al final, con **una sola fila «Borrar datos»** y un botón `danger`
de `size-select` de alto y `size-control-inline` (7,5 rem) de ancho, igual que los desplegables de Moneda y Tono, también en diseño (fondo `surface`, borde `border`, radio `radius-field`, texto `sm` medio); solo cambia el fondo, un rojo claro (`danger` mezclado con `surface` al 45 %, `tint-danger-soft`), y el texto es el de siempre; los futuros botones de Exportar e Importar usarán lo mismo (la fila mide 48 px como las demás). Abre un `dn-dialog` en dos pasos:

1. **Elegir**: dos opciones en tarjetas con nombre (en `danger`) y descripción, de menos a más:

| Fila            | Qué hace                                                                 | `DataStore`           |
| --------------- | ------------------------------------------------------------------------ | --------------------- |
| Borrar gastos   | Quita todos los gastos. Se quedan tus categorías, límites y ajustes     | `deleteAllExpenses()` |
| Borrar todo     | Deja la app como recién instalada y lleva a la bienvenida                | `resetAll()`          |

2. **Confirmar**: el título pasa al nombre de la opción, con su descripción, «No se puede deshacer» y un campo «Escribe
   BORRAR para confirmar» (`isEraseConfirmed`: ignora mayúsculas y espacios). «Borrar» (`danger`) está desactivado
   hasta que coincide; «Atrás» vuelve al paso 1.

Cada descripción son **dos frases** claras que llenan dos líneas (unos 70 caracteres a 360 px) y se reparten por igual con `text-wrap: balance`, para que la segunda no acabe a medias. En el paso 2, «No se puede deshacer.» va aparte, en `danger`. Cada paso entra con la
misma animación que los controles de edición de Inicio (opacidad y deslizamiento, `duration-edit`, `easing-standard`; se anula
con «Reducir animaciones»).

- Tras «Borrar gastos» sale «Gastos borrados» bajo la tarjeta. Tras «Borrar todo» navega a `/welcome`. Si falla:
  «No se ha podido borrar» en el diálogo.
- Sin hacer: avisar de exportar antes (Exportar sigue en «Próximamente»).

## Moneda

- Mismo desplegable [`dn-select`](../../design-system.md#componentes) que el tono, a la derecha de la fila.
  Opciones: **Euro (€)**, **Dólar ($)** y **Libra (£)**; el símbolo sale de `currencySymbol`. Cerrado
  muestra `settings.currency` (por defecto `EUR`).
- Al elegir llama a `DataStore.setCurrency()` ([data](../data/index.md)). Si falla, sale «No se ha podido
  guardar» (`role="alert"`) y el desplegable sigue mostrando el valor guardado.
- Todos los importes de la app (`formatMoney` / `currencySymbol`) leen `settings.currency`, así que el
  cambio se ve en Inicio, Categorías y Gastos.
- **Solo cambia el símbolo; no convierte cantidades** (ver [Decisiones](#decisiones)).

## Mismo tamaño en los dos desplegables

Moneda y Tono pasan a `dn-select` la unión de sus textos cerrados (`sizeWith`, constante `SELECT_TEXTS`). El
control mide siempre lo que el texto más largo («Dólar ($)» y similares) y no cambia de tamaño al elegir
otra opción: los dos miden igual (117 × 40 px, medido). Cómo funciona, en el
[sistema de diseño](../../design-system.md#componentes).

## Tono de la aplicación

- Desplegable propio [`dn-select`](../../design-system.md#componentes), a la derecha de la fila, con tres
  opciones en este orden: **Claro**, **Oscuro** y **Sistema** (sigue el tono del móvil). Cerrado muestra el valor de
  `settings.theme` (por defecto `dark`). El texto es corto para que el título quepa en una línea.
- Al elegir llama a `DataStore.setTheme()`. Si falla, sale «No se ha podido guardar» (`role="alert"`) y el
  desplegable sigue mostrando el valor guardado.
- Lo aplica `AppTheme` (`src/app/shared/theme/theme.ts`, arrancado en `app.config.ts`): pone
  `data-theme="light|dark"` en `<html>`. Con `system` sigue `prefers-color-scheme` y reacciona si el móvil
  cambia de tono. Al cambiar (no al arrancar) hace un fundido de 700 ms con una View Transition, salvo con
  «Reducir animaciones». También actualiza el `<meta name="color-scheme">` y el `theme-color` (leído de
  `--dn-sys-color-background`). Hasta que cargan los datos se usa el oscuro.
- Paletas y tokens: [Identidad visual](../../design-system.md).

## Reducir animaciones

- El interruptor muestra `settings.reduceMotion` y al cambiarlo llama a `DataStore.setReduceMotion()`. Si
  falla, sale «No se ha podido guardar» (`role="alert"`, debajo de la tarjeta) y vuelve al valor guardado.
- Si el móvil tiene las animaciones quitadas (`ReduceMotion.system()`), sale **bloqueado y activado**, con
  la línea «Desactivada por el dispositivo» (`aria-describedby`). No se guarda nada: lo guardado sigue igual.
- Al **activarlo**, la bolita se mueve aunque ya no haya animaciones (`switch--kept-on`). Al desactivarlo
  cambia de golpe, porque en ese momento las animaciones siguen quitadas.
- Qué quita, en la [página principal](../home/index.md#reducir-animaciones).

## Decisiones

- **2026-12-19** · Ajustes se hace por partes: primero la estructura con el nombre; moneda, idioma y copia de seguridad llegan después.
  *Por qué:* lo pidió el usuario.
- **2026-12-19** · Filas sin texto de ayuda y todas con el mismo alto y relleno.
  *Por qué:* el título ya explica la opción, y una fila más alta rompía la simetría de la tarjeta.
- **2026-12-19** · Los enlaces del autor van en un pie discreto de iconos, sin sección ni texto («Hecho por…» sobraba).
  *Por qué:* no es algo que se tenga que ver; solo sirve para saber quién la ha hecho y contactar.

- **2026-12-20** · Cambiar la moneda **solo cambia el símbolo**, no convierte los importes guardados.
  *Por qué:* los importes del JSON no llevan moneda (son céntimos sueltos) y la app no conoce tipos de cambio; es una preferencia de presentación. Descartado: convertir las cantidades al cambiar.
- **2026-12-20** · Moneda y Tono miden lo mismo porque cada `dn-select` se dimensiona con los textos de ambos (`sizeWith`).
  *Por qué:* que el control no se mueva ni cambie de tamaño al elegir otra opción. Descartado: un ancho fijo con números mágicos (se rompe al cambiar un texto o la fuente).

- **2026-12-20** · Todas las filas de Preferencias miden 48 px (estrechas), no 56.
  *Por qué:* Idioma y «Reducir animaciones» eran más bajas que Moneda y Tono (con desplegable de 40 px más relleno de `space-2`); el usuario prefería estrecho.
- **2026-12-20** · «Borrar nombre» pasa a texto pequeño junto a la etiqueta y «Guardado» sale solo junto a «Guardar».
  *Por qué:* un botón de texto con el tamaño de uno normal parecía raro para una acción secundaria, y «Guardado» al lado de «Borrar nombre» no casaba.

## Pendiente

- Idioma inglés.
- **Eliminar datos**: hecha la base (ver [Borrar datos](#borrar-datos)); falta pulirla y la oferta de exportar antes. Idea original: en una sección «Avanzado» junto a la copia de seguridad, no en una «Zona de peligro». Se marca con el botón `danger` de los tokens, al final y separado de Exportar e Importar. Pide confirmar en un `dn-dialog` (con aviso de que no se puede deshacer y oferta de exportar antes). Por decidir: una opción (todo, como recién instalada) o dos (también solo gastos), y escribir «BORRAR» o mantener pulsado. Mejor tras Exportar e Importar.
- Exportar e importar el JSON (ver [data](../data/index.md)).

- **2026-12-20** · `size-select` baja de 2,5 rem a 2 rem (32 px), y con él el botón «Borrar» de Avanzado.
  *Por qué:* a 40 px casi llenaban la fila de 48 px y parecían más grandes que su celda.
- **2026-12-20** · Ajustes no se desplaza y los enlaces del autor suben junto al título. *(Sustituida: ver más abajo, Ajustes vuelve a desplazarse.)*
  *Por qué:* lo pidió el usuario («por ahora»). A 390 × 844 sobraban ~124 px, así que también se compactó el perfil y las separaciones.

- **2026-12-20** · Primer día del mes limitado a 1–28 y con cuatro atajos (1, 5, 15, 25) más «Otro».
  *Por qué:* lo pidió el usuario: son los días habituales y no hace falta una lista de 28. El mes se llama como el día en que **empieza** (del 25-12 al 24-01 es diciembre). Descartado: 29–31 (no existen todos los meses).
- **2026-12-20** · Ajustes vuelve a desplazarse y los enlaces del autor pasan al final, sin quedar fijos.
  *Por qué:* con las filas nuevas ya no cabe; el usuario prefiere los iconos al final aunque haya que bajar.
- **2026-12-20** · Formatos de importes `1.234,56`, `1234,56` y `€1,234.56`; el de espacio fino se descartó y el de coma agrupa siempre.
  *Por qué:* el usuario veía absurda la diferencia entre `1234,56` y `1 234,56`; además `es-ES` dejaba sin punto los de 4 cifras pero no los de 5.

