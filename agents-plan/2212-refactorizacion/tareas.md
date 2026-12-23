---
description: Refactorización de estilos (escalas en px, s04-s06, páginas sin .scss), de carpetas de src/app y schema de frontend ampliado, en seis fases.
sources:
  - resource: /wiki/design-system.md
---

# Refactorización de estilos y estructura

Que cada valor, estilo y función tenga un único sitio previsible, sin cambiar lo que hace la app, y que el
schema lo deje escrito para que no vuelva a desordenarse.

## Intención

El usuario no encuentra las cosas en su propio código:

- Las variables están todas juntas, sin orden, en `rem`, con números poco redondos (`0.38`) y solo con los
  valores ya usados. El día que hace falta otro, hay que inventarlo.
- `s04_components` y `s06_global` están vacíos. Cada pantalla crea su `.scss` y sus propias variables, así que
  el mismo estilo se repite (unas 11 insignias de icono, 8 tarjetas y 10 filas).
- En `src/app`, `data/values`, `data-store`, `history` y `home` tienen ficheros sueltos y mezclados.

Al acabar, para cambiar algo hay un solo sitio donde mirar, y un valor nuevo ya existe en su escala. El schema
tiene que impedir que se repita, aquí y en proyectos futuros (por eso hay también una versión genérica).

**Es una refactorización:** el comportamiento no cambia y el aspecto solo cambia lo que obliga el redondeo.

## Contexto

- **Reglas actuales:** `schema/frontend/` (`arch.md`, `styles.md`, `recipes.md`; `naming.md` está vacío).
- **Estilos:** `src/styles/`, unos 30 `.scss` en `src/app`, 39 `rem`. `$breakpoints` y el mixin `responsive` no
  se usan. `category-archived` reutiliza el `.scss` de `category-list`.
- **TypeScript lee tokens:** `home.ts:36` (`--dn-sys-duration-dialog`), `dialog-ghost.ts:22`
  (`--dn-sys-easing-gentle`) y `:54,83` (`--dialog-duration`), `theme.ts:74` (`--dn-sys-color-background`) y
  `values/color.ts:19` (`--dn-sys-color-category-N`).
- **TypeScript y tests buscan clases CSS:** `dialog.ts:169-171`, `open-dialogs.ts:44`, `dialog-ghost.ts`,
  `category-list.ts:180`, y specs con `.category-detail__*` y `.expense-row__subtitle`. `_reset.scss` depende de
  `.home`, `.home--editing` y `.app`.
- **Comentarios:** 36 ficheros los tienen, aunque `arch.md` los prohíbe.
- **Datos:** 5 mutaciones de `DataStore` repiten a mano lo que hace `commit`. `MONTHS` está copiado 3 veces.
- **Commit de partida:** `034678f`.

### Lo que dice logongas.es (DIW)

- [Estructura de carpetas](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-estructura-carpetas) y
  [en Angular](https://logongas.es/doku.php?id=clase:daw:diw:angular-estructura-carpetas): `s01` no genera CSS;
  `s02` lleva una subcarpeta o fichero por librería; las fuentes van en `s03_base/_typography.scss`; `s04` y
  `s05` solo tienen bloques **sin** componente Angular. Un componente Angular lleva su `.scss`.
  «Ninguna página tiene .scss». Una feature puede usar los componentes de otra, nunca sus páginas.
- [Tokens](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-tokens): gamas con tonos de 1 (oscuro) a
  9 (claro), colores semánticos que apuntan a un tono, márgenes 0-10 de 4 en 4 px, textos 1-11 de 10 a 30 px.
- [Sistema de diseño](https://logongas.es/doku.php?id=clase:daw:diw:diseno-web-sistema-diseno): «Si un valor no
  está en el sistema, no se usa. Si de verdad hace falta, se añade al sistema».
- [Responsive](https://logongas.es/doku.php?id=clase:daw:diw:css-responsivo): recomienda «usar siempre px».
- [BEM](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-bem) y
  [globales](https://logongas.es/doku.php?id=clase:daw:diw:sistema-diseno-globales): prefijos `c-`, `l-`, `g--`.
- No da escala de opacidad, tiempos ni capas: las de aquí son de DUNA.

## Fases

Anexos que usan todas: [escalas](tareas/escalas.md), [paleta](tareas/paleta.md) y
[comprobación](tareas/comprobacion.md).

1. [Schema](tareas-001.md): reglas nuevas de DUNA, documento genérico y capturas de partida.
2. [Base](tareas-002.md): variables, tokens, vendor y motion.
3. [Bloques](tareas-003.md): `s04`, `s05`, `s06` y componentes de `shared/`.
4. [Páginas](tareas-004.md): ninguna página con `.scss`.
5. [Datos](tareas-005.md): `values/`, `DataStore` y dominios.
6. [Features](tareas-006.md): `pages/`, `components/`, `logic/` y limpieza final.

**Antes de empezar:** el usuario quiere vaciar los temporales de Claude de todos los proyectos. Lo hace él, con
todas las sesiones de Claude cerradas: `rm -rf /tmp/claude-1000`. El plan no lo hace, porque borraría los de
las sesiones abiertas.

## Decisiones

- **Estilos como Lorenzo.** Páginas sin `.scss`; los componentes Angular reutilizables conservan el suyo; lo que
  no tiene componente Angular va en `s04`-`s06`. Se documenta de forma muy clara en el schema.
- **Paleta y dos temas.** `$palette` con tonos, y `$colors-white` y `$colors-dark` que apuntan a ella.
- **Escalas numéricas en px**, «número × paso», sin alias globales con nombre. El uso lo nombra el token de cada
  bloque. Un único `space` para margin y padding.
- **Ajustes visuales mínimos:** se redondea al valor más cercano.
- **`_variables.scss` y `_motion.scss`: un fichero cada uno**, con secciones. Como no hay comentarios, las
  secciones se distinguen por el orden, los nombres y una línea en blanco.
- **`s02_vendor/_drag-and-drop.scss`** en vez de `_cdk-drag-drop.scss`.
- **Tipografía como Lorenzo:** valores en `s01`, `@font-face` en `s03`, clases `g--` en `s06`.
- **Features con `pages/`, `components/` y `logic/`**, solo las que hagan falta. La lógica de un único
  componente va junto a él.
- **Componentes de dominio en su feature:** `expense-row` en `expenses`, `category-card` en `categories`. En
  `shared/`, solo lo que no conoce gastos ni categorías. `category-picker` se queda en `expenses`.
- **`values/` por temas** (`money`, `dates`, `color`, `text`), con los formatos de fecha reunidos en `dates`.
- **`DataStore` es una fachada** sobre funciones puras por dominio. Sigue habiendo un solo estado.
- **`greeting-easter-eggs.ts` se fusiona en `greeting.ts`.**
- **Ningún comentario en el código**, sin excepciones.
- **El schema y `CLAUDE.md` dejan de decir «oscuro siempre».** El usuario ha aprobado los cambios de schema de
  este plan.
- **Dos documentos:** el schema de DUNA y un genérico en `~/Documentos/Wiki/Frontend.md`, un solo fichero.
- **Se comprueba con capturas y tests**, todo ordenado en el temporal de DUNA.

Las reglas que afectan a todo el código van a `schema/frontend/`, no a un ADR. Candidatas a ADR: las dos de
«Documentación».

## Documentación

- **Fase 1:** `wiki/log.md`, entrada `schema`. `wiki/overview.md`, si dice algo del tema oscuro único.
- **Fase 2:** `wiki/design-system.md`: paleta con gamas y tonos, temas y escalas nuevas, sin copiar las reglas
  del schema.
- **Fase 3:** `wiki/design-system.md`: catálogo de bloques `c-`, layouts `l-` y utilidades `g--`.
- **Fase 4:** `wiki/features/{home,categories,expenses,history,settings,welcome}/index.md`: componentes nuevos.
- **Fase 5:** `wiki/features/data/index.md`: dominios, `values/` y papel de `DataStore`. ADR propuesto:
  «`DataStore` solo guarda el estado y persiste; cada cambio es una función pura de su dominio que devuelve los
  datos nuevos o `null`. No se divide en varios servicios: hay un único JSON.»
- **Fase 6:** rutas de ficheros en las páginas de todas las features. ADR propuesto en
  `wiki/features/expenses/index.md`: «`expense-row` vive en `expenses` y lo importan otras features; no sube a
  `shared/` porque conoce los gastos.»
- Actualizar en cada fase `wiki/index.md` y `wiki/log.md`. `wiki/experimental.md` habla de otra rama: no se toca.

## Dudas pendientes

Ninguna.

## Descartado

- **Todos los estilos en `src/styles/`**, sin `.scss` en componentes: se aparta de Lorenzo y pierde la
  encapsulación.
- **Un fichero de variables por tema:** el usuario prefiere uno solo con secciones.
- **`rem`:** el usuario quiere px y Lorenzo lo recomienda.
- **Nombre = valor (`space-16`)** y **mantener `xs`…`xxxl`:** no siguen a Lorenzo.
- **Alias globales (`opacity-disabled`, `size-touch`):** dos formas de decir lo mismo.
- **Varios stores:** contradice el estado único.
- **Subir a `shared/` lo que usan varias features:** `shared/` acabaría conociendo el dominio.
- **Comentarios como títulos de sección.**

## Fuera de alcance

- Funciones nuevas, rediseño, gastos recurrentes y dependencias nuevas.
- Cambiar el JSON guardado o la clave `duna-data`.
- Reorganizar `shared/` (el usuario la ve bien): solo cambian sus estilos.
- `raw/`, `android/`, `schema/git/` y la wiki de IA de `~/Documentos/Wiki`.
- Commits y push, salvo que el usuario los pida.
