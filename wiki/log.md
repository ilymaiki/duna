# Log

## [2026-12-23] schema | carpetas de `shared/`
- `schema/frontend/arch.md`: `pagination/`, `pager/` y `long-press/` en el árbol.

## [2026-12-23] update | paginación y pulsación larga, en `shared/`
- `design-system.md`: `createPagination`, `nav[dnPager]` y `createLongPress`. `features/{expenses,history}/index.md`: enlazan ahí; desaparece `chip-pages.ts`. El comportamiento no cambia.

## [2026-12-23] update | features en `pages/`, `components/` y `logic/`
- `features/*/index.md` y `design-system.md`: rutas de ficheros nuevas; `dn-not-found-message`, `matchingExpenses`, `buildCategoryListGroups`, `settings-options.ts`, `cameFromHomeDialog`, `shared/keyboard/` y los porqués que estaban en comentarios del código. ADR nuevo en `expenses` (`expense-row`).
- Corregidos desfases con el código: el formulario de categoría es un modal (ADR reescrito), «Archivadas» tiene ruta propia y el listado permite borrar varias, textos de «fijadas», 12 iconos de categoría, frases y easter eggs del saludo, ejemplos del título del gasto, orden de Ajustes y sus cuatro desplegables.
- ADR: reescrito en `home` el de la 404; quitado en `settings` el sustituido «Ajustes no se desplaza»; recolocados los que estaban bajo «Pendiente».
- `index.md`: líneas de Ajustes e Historial iguales a su `description`.

## [2026-12-23] update | data: dominios, `values/` por temas y `DataStore` como fachada
- `features/data/index.md`: carpetas por dominios, `DataStore` con funciones puras y `commit`, textos de fecha (`date-labels.ts`), límites y resumen del mes; ADR nuevo. Corregidos las longitudes de texto, los colores (1–11 o hex) y las mutaciones que faltaban.
- `features/{categories,expenses,history,home}/index.md`: nombres de funciones y rutas de fechas, límites y resumen. El JSON y su clave no cambian.

## [2026-12-23] update | páginas sin `.scss`: componentes de feature
- `features/{home,categories,expenses,settings}/index.md`: componentes nuevos (`dn-month-card`, `dn-shortcut-list`, `dn-category-row`, `dn-category-sort-menu`, `dn-expense-amount`, `dn-erase-data-dialog`, `dn-author-links`, `dn-profile-name`, `dn-not-found-illustration`). Reescrito en `home` el modo edición y puesto al día con los textos «Fijadas»; quitado el pendiente de `home.scss`. `welcome`: sin estilos propios.
- `design-system.md`: catálogo sin lo podado y con lo nuevo (`row-danger`, `button--compact`, `l-page--flush/--fit`, `c-row`, `c-message`, utilidades generadas) y diferencias conservadas en «Pendiente».
- Cambios visibles: «Hoy» y «Ayer» ~2 px más anchos; el asa de la vista previa al arrastrar ya no salta ni se oscurece; el foco de teclado de «Archivadas» y «Ver historial» es el contorno de `c-row`.

## [2026-12-23] update | estilos: catálogo de bloques y layouts
- `design-system.md`: catálogo de bloques `c-` y layouts `l-`, `button__icon`, y qué bloques usan `dn-select`, `dn-expense-row` y los componentes del Historial. Pendiente: la opción de «Ordenar por» mide 40 px.
- `features/{home,categories,expenses}/index.md`: barra compacta de 8 px, rejillas y casillas de los selectores, foco de la fila de gasto e insignias de «Elegir categoría». En `home`, corregido el título del modal: «Añadir fijada».

## [2026-12-23] update | estilos: escalas en px y paleta por gamas
- `design-system.md`: temas como gama y tono de `$palette`, y qué paso de cada escala usa la app. Quitadas la escala del acento y las tablas de tokens anteriores. Cambios visibles: botón con radio 16 px, barra gruesa 12 px, trazos de 2 y 4 px, desactivado al 40 %, tintes de foco al 15 %, duraciones de 600 y 400 ms y «Límite del mes» 8 px más ancho.
- Decisiones de `design-system.md`: el tono por defecto es Oscuro (decía «Sistema»); reescritas las de acento, botón, fuentes, tema claro, `dn-select` y fundido de tono; quitadas las de Fraunces (queda como descartada) y «más contraste entre capas».
- `features/{home,categories,expenses,history,settings}/index.md`: nombres y valores de los tokens. Reescrita en `settings` la decisión del alto de `dn-select`.

## [2026-12-23] schema | reglas de estilos, estructura y nombres
- `schema/frontend/`: `styles.md` y `arch.md` reescritos, `naming.md` escrito y `recipes.md` ampliado (recetas, «Qué no se hace» y «Lista de revisión»). El código todavía no se ha adaptado a ellas.
- `CLAUDE.md`: «Tema oscuro siempre» pasa a dos temas, claro y oscuro, más «Sistema». `overview.md`, al día.
- `features/data/index.md`: corregido, el tono por defecto es `dark` (lo decía `system` en dos sitios), y los valores de `color` (1-11 o hexadecimal, no 1-8).

## [2026-12-23] update | scripts para probar en el móvil
- `npm run android` y `npm run android:stop` pasan a `scripts/`, en vez de `raw/scripts/`. `overview.md` explica cómo funcionan en «Probar en el móvil».

## [2026-12-22] update | categories, expenses: formularios sin `*`
- Fuera los asteriscos; los campos obligatorios se siguen validando.

## [2026-12-22] update | expenses: título a 25 caracteres
- El título del gasto admite 25 caracteres; el contador sustituye al `*`.

## [2026-12-22] update | categories, expenses: contador junto al nombre del campo
- El contador de caracteres sustituye al `*` de Nombre y va también junto a las descripciones.

## [2026-12-22] schema | logic: límites de texto
- `schema/logic.md` recoge los límites de nombre de categoría (12) y descripciones (50).

## [2026-12-22] update | categories, expenses: límites de texto
- Nombre de categoría a 12 caracteres y descripciones a 50, con contador.

## [2026-12-22] update | home: scroll solo cuando no cabe
- Inicio puede desplazarse en pantallas bajas; con todo visible sigue fijo.

## [2026-12-22] update | home: tarjetas según el alto de pantalla
- El aire de las tarjetas compactas crece con el alto disponible; el resumen no cambia.

## [2026-12-22] update | home: importes grandes sin partir líneas
- El resumen mantiene gastado y restante en una fila encogiendo la letra; la tarjeta dice «Excedido X» y no parte la línea.

## [2026-12-22] update | home, categories, expenses: importes grandes
- Con cifras grandes el resumen apila las columnas, la tarjeta baja el porcentaje de línea, el listado de categorías baja el importe bajo el nombre y el detalle del gasto reduce la letra.

## [2026-12-22] update | home: resumen del mes alineado
- «Gastado este mes» y «Te queda» comparten filas. Sin gasto hoy, el total crece hasta ocupar cifra y nota (token `xxxl`).

## [2026-12-22] update | categories: botón Nueva categoría
- El `+` queda centrado entre el borde del botón y el texto.

## [2026-12-22] update | categories, expense: paginación
- El listado de Categorías y el modal «Elegir categoría» deslizan la página con animación.
- El listado conserva la página y el orden al cerrar un modal.

## [2026-12-22] update | history: category chips
- Las flechas de los chips de categoría deslizan la página con animación en vez de cambiarla de golpe.

## [2026-12-22] update | history: título y selector de vista
- Título «Historial de <Nombre>»; el fondo del selector de vista se desliza entre opciones.

## [2026-12-22] update | history: categoría en el título
- Sin nombre bajo los chips; la categoría marcada sale en el título.

## [2026-12-22] update | history: category chips
- Quitado el nombre de la categoría marcada bajo los chips.

## [2026-12-22] update | history: vacíos sin mensaje
- La vista Días sin gastos muestra solo «Añadir gasto», sin texto.

## [2026-12-21] update | expenses: detalle y edición como rutas modales
- `features/home/index.md` y `features/expenses/index.md`: `expenses/:id` y `expenses/:id/edit` añadidas a `MODAL_ROUTE_PATHS` (sin View Transition); ADR nueva.

## [2026-12-21] update | history: chips de categoría solo con icono
- `features/history/index.md` y `design-system.md`: los chips pasan de scroll horizontal a una fila con flechas y 5 círculos solo con icono por página (`chip-pages.ts`), alineada con el selector de vista; el nombre de la marcada sale debajo. Se descartó el texto en el chip (los nombres largos se cortaban o pasaban a dos líneas).

## [2026-12-21] update | history: Semana, Mes y Año
- `features/history/index.md`: selector `dn-view-switch`, vistas Semana/Mes/Año (`period-nav.ts`, `bars.ts`, `breakdown.ts`), gráfico `dn-bar-chart`, flechas de periodo, pulsar barra (Año→Mes añade entrada; Semana/Mes marcan día), reparto `dn-category-breakdown` con límites en Mes y lista bajo el gráfico; `historyQueryParams` ya no escribe `period` vacío. ADR nuevas: mes/año de la app y semana lunes–domingo; gráfico HTML/CSS propio. Pendiente al día.
- `design-system.md`: componentes del Historial (`dn-view-switch`, `dn-category-chips`, `dn-day-list`, `dn-bar-chart`, `dn-category-breakdown`), sin tokens nuevos.
- `overview.md` e `index.md`: descripción del Historial al día.

## [2026-12-21] update | history: página /history con la vista Días
- Nueva `features/history/index.md`: ruta `/history` y query (`view`, `period`, `category`), chips de categoría, vista Días (separadores de mes, cabeceras de día, carga por tramos de 2 meses), vacíos, estados `loading`/`error` y funciones puras con test. ADR nuevas: estado del Historial en la query; `BACKGROUND_QUERY` para que el fondo conserve el filtro.
- `features/home/index.md`: `history` ya no es ruta provisional (`History`); nueva sección «Modales y página de debajo» con `BackgroundPage.queryParamMap()` y `BACKGROUND_QUERY`; sale de Pendiente la pantalla de Historial.
- `features/categories/index.md`: «Ver todos los gastos» pasa a «Ver historial» y sale si la categoría tiene algún gasto en cualquier mes; ADR del 2026-12-20 reescrita; sale el Pendiente del Historial.
- `features/expenses/index.md`: el listado de gastos ya existe (Historial); sale de Pendiente.
- `overview.md` e `index.md`: descripciones al día y línea de history.

## [2026-12-21] update | expenses: detalle, edición y borrado de gastos
- `features/expenses/index.md`: rutas `/expenses/:id` y `/expenses/:id/edit`, modal «Gasto» (`ExpenseDetail`) con editar y borrar con confirmación, modo edición de `ExpenseForm` (categoría archivada propia, aviso «¿Guardar cambios?» si toca un mes anterior), fila de gasto compartida `dn-expense-row` y dos ADR nuevas (detalle con ruta; cuándo se avisa).
- `features/categories/index.md`: las filas de «Gastos del mes» son `dn-expense-row` y abren el gasto; «editar y borrar los gastos» sale de Pendiente.
- `design-system.md`: `dn-expense-row` en Componentes.
- `index.md`: descripciones de expenses y categories al día.

## [2026-12-21] update | data: editar y borrar gastos y funciones de periodos
- `features/data/index.md`: `updateExpense` y `deleteExpense` en las mutaciones, opción `allowArchivedCategoryId` de `cleanExpenseInput`, funciones de periodos de `period.ts` (semana, mes de la app con `startDay`, año) y ADR de la categoría archivada al editar; «Editar y borrar gastos» sale de Pendiente.
- `index.md`: descripción de la página de datos al día.

## [2026-12-20] update | diálogos centrados que no suben con el teclado
- `features/settings/index.md`: `dn-dialog` fija su posición mientras un campo de texto tiene el foco, así el diálogo centrado no sube con el teclado. «Guardar» y «Borrar nombre» con el mismo ancho. (`adjustNothing` probado y descartado.)

## [2026-12-20] update | diálogos: la página de detrás no se desplaza
- `features/settings/index.md`: con un diálogo modal abierto se bloquea el scroll del fondo (`_reset.scss`); el teclado lo desplazaba.

## [2026-12-20] update | ajustes: el día del mes se escribe en un diálogo
- `features/settings/index.md`: «Otro…» abre un diálogo en vez de un campo en la página (el teclado desplazaba la pantalla).

## [2026-12-20] update | barra inferior oculta al escribir
- `features/home/index.md`: la barra inferior se esconde con un campo de texto enfocado (el teclado la subía).

## [2026-12-20] update | ajustes: primer día del mes, formato de importes y Acerca de
- `features/settings/index.md`: filas «Formato de importes» y «Primer día del mes» (1, 5, 15, 25 u «Otro»), sección «Acerca de», Ajustes vuelve a desplazarse y los enlaces del autor pasan al final.
- `features/data/index.md`: `settings.monthStartDay` y `settings.moneyFormat`, `monthKey`/`isInMonth` con día de inicio y `formatMoney` con formato (`comma` agrupa siempre los miles: antes `1234,00` pero `12.345,00`).

## [2026-12-20] update | settings: sin scroll
- `features/settings/index.md`: Ajustes sin scroll (cabe desde ~770 px de alto), enlaces del autor junto al título, perfil compactado.

## [2026-12-20] update | easter egg en la primera vez y botón Borrar rojo
- `features/home/index.md`: tras la bienvenida con un nombre de easter egg, el primer saludo es siempre suyo (`FirstGreeting`).
- `design-system.md`, `features/settings/index.md`: fondo rojo claro del botón «Borrar» (`tint-danger-soft` 45 %).

## [2026-12-20] update | ajustes: botón Borrar con el ancho de los desplegables
- `design-system.md`, `features/settings/index.md`: token `size-control-inline` (7,5 rem) como ancho mínimo de `dn-select` y del botón «Borrar».

## [2026-12-20] update | settings: descripciones de dos frases y entrada de los pasos
- `features/settings/index.md`: descripciones de «Borrar gastos» y «Borrar todo» de dos frases claras; cada paso del diálogo entra con la animación de edición de Inicio.

 [2026-12-20] update | settings: desplegables y botón Borrar más pequeños
- `design-system.md`, `features/settings/index.md`: `size-select` 2 rem (32 px).

## [2026-12-20] update | settings: borrar datos en una fila con dos opciones
- `features/settings/index.md`: «Borrar datos» pasa a una sola fila que abre un diálogo de dos pasos (elegir opción con su descripción, luego escribir BORRAR).

## [2026-12-20] update | settings: borrar datos y retoques del nombre
- `features/settings/index.md`: sección «Avanzado» con «Borrar gastos» y «Borrar todo» (diálogo con BORRAR); «Borrar nombre» apagado y sin subrayado; fundidos solo de opacidad.

## [2026-12-20] update | settings: idea de «Eliminar datos»
- `features/settings/index.md`: pendiente de «Eliminar datos» en «Avanzado» con botón `danger` y confirmación; sin implementar.

## [2026-12-20] update | settings: filas iguales y «Borrar nombre» discreto
- `features/settings/index.md`: filas de Preferencias de 48 px; «Borrar nombre» como texto pequeño junto a «Tu nombre»; animaciones de entrada y salida de «Borrar nombre», «Guardado» (con `check`) y el error; dos ADR.

## [2026-12-20] update | home: «Hoy» sale del saludo y pasa al resumen
- `features/home/index.md`: el gasto de hoy ya no es una frase del saludo (que lo sustituía): es una nota «Hoy: X» bajo el total del mes. Fuera de la tabla de frases.

## [2026-12-20] update | settings: moneda, tamaño de dn-select y rutas modales
- `features/settings/index.md`: «Moneda» funcional con `dn-select` (Euro, Dólar, Libra), sin «Próximamente»; sección de tamaño igual en los dos desplegables; ADR nuevos (la moneda solo cambia el símbolo, no convierte; tamaño por `sizeWith` y no por ancho fijo); pendiente del formato `es-ES` en USD/GBP. Descripción actualizada.
- `features/data/index.md`: `DataStore.setCurrency`, `currencySymbol` y pendiente.
- `design-system.md`: `dn-select` con `sizeWith` y textos ocultos que fijan el tamaño (ADR nuevo); `dn-dialog` `anchorTop` con `max-block-size` y hueco inferior.
- `features/home/index.md`: `expenses/new` en `MODAL_ROUTE_PATHS` y regla de que toda ruta modal nueva se añade; `features/expenses/index.md`: ADR de la transición y del hueco inferior.
- `index.md`: descripción de Ajustes.

## [2026-12-20] update | expense: orden título primero y modal anclado arriba
- `features/expenses/index.md`: orden de campos título, importe, categoría, fecha y descripción «(opcional)» (ADR del orden reescrito; se descarta importe primero). ADR nuevo del diálogo anclado arriba con `anchorTop`. Pendiente de probar en el móvil el importe quieto con el teclado y el alcance de Título y Descripción. Descripción actualizada.
- `design-system.md`: `dn-dialog` con `anchorTop` y `--dialog-anchor-top`. `index.md`: descripción de Gastos.

## [2026-12-20] update | expense: categorías fijadas, calendario propio y detalle limitado a 3 gastos
- `features/expenses/index.md`: chips solo de las fijadas en rejilla de 2 columnas más «Más» (`CategoryPicker`, modal paginado de 5 en 5); calendario propio `dn-date-picker` en vez del `<input type="date">`; placeholder «Ej. Café»; más espaciado; importe con fuente de títulos. ADR de la categoría reescrito y ADR nuevos (calendario propio, comodidad sobre altura, ejemplos sin país). Pendientes de probar en móvil y de las celdas del calendario.
- `features/categories/index.md`: importes con fuente de títulos (`&__spent`, `&__item-amount`); detalle sin `tall`, con 3 gastos y «Ver todos los gastos» → `/history?category=<id>` (hoy 404); ADR nuevo; pendiente del Historial (todos los gastos y luego filtro por categoría).
- `features/data/index.md`: `daysInMonth`, `firstWeekdayIndex`, `shiftMonth`.
- `design-system.md`: `dn-date-picker`. `index.md`, `overview.md`: descripciones.

## [2026-12-20] update | expense: pantalla añadir gasto
- `features/expenses/index.md` nueva: modal `/expenses/new` con `ExpenseForm` (importe, chips de categoría, título, «Hoy»/«Ayer» y fecha, descripción), `validateExpenseForm`, entradas y 4 ADR. Diseño compactado para caber sin scroll a 360×760; sin probar aún en el móvil físico.
- `features/categories/index.md`: botón «Añadir gasto» junto a «Gastos del mes» (no en archivadas).
- `features/home/index.md`: `expenses/new` pasa a `ExpenseForm` (modal) y la pestaña activa cuenta la de debajo.
- `overview.md`, `index.md`: pendientes y catálogo.

## [2026-12-20] update | scripts de desarrollo en raw/scripts
- `overview.md`: `npm run android` apunta a `raw/scripts/iniciar-dev.mjs`; nuevo `npm run android:stop` (`raw/scripts/cerrar-dev.mjs`). Los scripts se sitúan solos en la raíz del proyecto.

## [2026-12-20] update | expense: capa de datos de añadir gasto
- `features/data/index.md`: `DataStore.addExpense` y `ExpenseInput`; `values/date.ts` (`isoDate`, `isValidIsoDate`, `addDays`) y `expenses/expenses.ts` (`cleanExpenseInput`); `parseExpense` rechaza importe 0, fecha no real y título vacío, y la carga rechaza gastos con `categoryId` inexistente; ADR nuevo y «Pendiente» al día.
- `features/home/index.md`: `isoDate` viene ahora de `data/values/date.ts`.
- `index.md`: descripción de la página de datos.

## [2026-12-20] update | tono oscuro por defecto, icono y splash, y carpeta data ordenada
- `features/settings/index.md`, `features/data/index.md`: `settings.theme` por defecto `dark` (también al cargar datos y en ficheros antiguos sin tono).
- App Android: icono adaptativo con fondo oscuro (`#0B0B0C`) y la duna más pequeña para que no toque el círculo; splash nativo de Android (fondo oscuro + duna, sin dependencias nuevas).
- `src/app/data/` se reparte en `values/` (amount, color, id, month, name), `storage/` (stored-data, default-data) y `categories/` (categories, shortcuts); quedan en la raíz `models.ts` y `data-store.ts`. Rutas actualizadas en la wiki.
- `features/home/index.md`: easter egg del saludo por nombre (`greeting-easter-eggs.ts`).
- `features/home/index.md`: las frases del easter egg se suman a las normales y todo saludo de más de 24 caracteres se muestra en tamaño menor.

## [2026-12-20] update | fundido al cambiar de tono y desplegable con el color de las tarjetas
- `design-system.md`: token `duration-theme`, clase `theme-transition`, colores de `dn-select`.
- `features/settings/index.md`: el cambio de tono se anima.

## [2026-12-20] update | «Sistema» y archivos de marca
- Tercera opción del tono renombrada a «Sistema» (`settings/index.md`, `design-system.md`).
- `raw/marca/`: `identidad.md` y `paletas/paletas.html` nuevos; `botones.html` e `iconos.html` con la paleta clara; paletas antiguas en `paletas/antiguo/` (autorizado por el usuario).

## [2026-12-20] update | desplegable propio para el tono de la aplicación
- `design-system.md`: componente `dn-select` y `size-select`; `dnField` vuelve a ser solo `<input>` y `<textarea>`.
- `features/settings/index.md`: el tono usa `dn-select`.

## [2026-12-20] update | tono oscuro en negro neutro
- `design-system.md`: fondos y textos del oscuro en negro y grises neutros; la arena solo en el acento.

## [2026-12-20] update | tono oscuro de desierto y «Tono de la aplicación»
- `design-system.md`: paleta del tono oscuro, `scrim`, `dnField` con `<select>` y decisión.
- `features/settings/index.md`: nuevo desplegable y cómo se aplica (`AppTheme`).
- `features/data/index.md`: campo `settings.theme` y `setTheme()`.

## [2026-12-20] update | tema claro de duna
- `design-system.md`: paleta clara (fondo arena, acento ocre), estados y categorías oscurecidos, decisión anotada. `overview.md`: ya no dice tema oscuro.

## [2026-12-20] update | más contraste en la paleta Arena
- `design-system.md`: nuevos `surface`, `surface-raised`, `border`, `text-secondary` y `text-muted`; decisión anotada.

## [2026-12-20] update | «¿Fijar categoría?» tras crear desde el modal de añadir
- `features/home/index.md`: con `from=home` la categoría se crea sin fijar y un segundo modal pregunta Sí/No; botones de selección a lo ancho.

## [2026-12-20] update | modal de añadir estable, sin pista y con páginas de cinco
- `features/home/index.md`: botones de selección siempre reservados, pista quitada y flechas para paginar de 5 en 5.

## [2026-12-20] update | selección múltiple al fijar, animaciones de fijar/quitar y relevo de modales simple
- `features/home/index.md`: pulsación larga para elegir varias, animación espejo de fijar/quitar y relevo de modales por fundido corto (sustituye la descripción del cambio de alto).

## [2026-12-20] update | relevo de modales como un solo panel que cambia de alto
- `features/home/index.md`: el modal nuevo nace con el alto del anterior (opaco, sin entrada propia) y crece o encoge; el viejo se desvanece encima con la misma caja.

## [2026-12-20] update | el modal nuevo cambia de alto en el relevo
- `features/home/index.md`: `morphFromHeight` anima el alto del modal que entra desde el del que sale.

## [2026-12-20] update | el modal que sale ya no se queda a la vista
- `features/home/index.md`: el fantasma encima del nuevo se desvanece al momento; el de debajo se va antes (50 % de la duración).

## [2026-12-20] update | relevo de modales sin «pop»
- `features/home/index.md`: el fantasma del modal que sale se mantiene opaco hasta el 55 % y se desvanece al final, con el nuevo entrando encima; así no se ve el fondo a través de ambos a mitad del cruce.

## [2026-12-20] update | relevo de modales más lento
- `design-system.md`: `duration-handoff` pasa de 350 ms a 550 ms (igual que `dialog`).

## [2026-12-20] update | header sin aclararse al cerrar «Créala»
- `features/home/index.md`: se omiten las transiciones de vista entre la misma pantalla; la de limpiar la URL de Inicio pintaba el header sin oscurecer.

## [2026-12-20] update | fondo oscuro constante al cerrar «Créala»
- `features/home/index.md`: los fondos de formulario, fantasma y modal ya no se suman; el oscurecimiento es constante durante el relevo.

## [2026-12-20] update | iconos en blanco al cerrar «Créala»
- `features/home/index.md`: causa (Angular quitaba los estilos del formulario destruido y el fantasma perdía el color de los iconos) y arreglo con `REMOVE_STYLES_ON_COMPONENT_DESTROY`.

## [2026-12-20] update | cerrar «Créala» vuelve al modal de añadir
- Relevo sin pasos intermedios: el formulario `from=home` sale como relevo de diálogo y Inicio vuelve sin animar la edición.
- `features/home/index.md`, `features/categories/index.md`: cancelar el formulario con `from=home` navega a `/?edit=1&add=1` y Inicio abre el modal de añadir (antes caía en Inicio sin modal).

## [2026-12-20] update | Fijadas un poco más arriba
- `features/home/index.md`: menos separación bajo el saludo (`space-3`) y bajo el resumen del mes (`space-2`) para subir Fijadas y alejar el «+» del quinto fijado.

## [2026-12-20] update | Inicio sin scroll
- `features/home/index.md`: el documento no hace scroll en Inicio salvo en modo edición. Nuevo icono de la app (el logo de las dunas y el sol del header, en un icono adaptativo de Android).

## [2026-12-20] update | más aire entre el último fijado y la barra
- `features/home/index.md`: el shell deja `space-6` bajo el contenido (antes `space-4`) y el hueco de la barra se alinea con su separación real del suelo (`space-2`).

## [2026-12-20] update | barra inferior un poco más baja
- `design-system.md`: la barra inferior se separa `space-2` del suelo (antes `space-3`) para dejar más aire sobre ella; el relleno del contenido no cambia.

## [2026-12-20] update | tarjetas de accesos directos compactas
- `features/home/index.md`: modo `compact` de `dn-category-card` para Inicio (más bajas, sin frase de estado visible).

## [2026-12-20] update | cruce fluido entre modales con ruta
- `design-system.md` y `features/categories/index.md`: el modal que sale se desvanece sobre el que entra (clon `dialog--ghost`) en vez de salir y luego entrar.

## [2026-12-20] update | pestaña activa bajo un modal con ruta
- `features/home/index.md`: la barra inferior marca la pestaña de la página de debajo del modal (`activeTab`), no «Categorías».

## [2026-12-20] update | diálogo más rápido y fondo que solo se oscurece
- `design-system.md`: `duration-dialog` 700 → 550 ms y `duration-backdrop` 900 → 700 ms.
- `design-system.md`: el fondo del diálogo ya no se difumina: se oscurece progresivamente al abrir y vuelve a aclararse al cerrar. Se elimina el token `--dn-sys-blur-backdrop`.

## [2026-12-20] update | criterio de animaciones y página visible bajo los modales con ruta
- `design-system.md`: nueva sección «Criterio de animaciones» (premium, suaves, duración decente, nunca un vacío, tokens).
- `features/categories/index.md`: `ModalLayout` + `BackgroundPage` mantienen la página de debajo del detalle/formulario.
- `features/home/index.md`: decisión sobre los modales con ruta.

## [2026-12-20] update | fijadas compactas, formulario más aireado y fondo difuminado del diálogo
- `features/home/index.md`: en edición las tarjetas se compactan (los detalles se pliegan) y el importe se desliza en vez de difuminarse.
- `design-system.md`: nuevo token `--dn-sys-blur-backdrop`; el fondo del diálogo se difumina y se aclara de forma gradual.
- `design-system.md`: diálogos más anchos (`size-dialog-max`) y con más relleno; selectores de icono y color más grandes y repartidos (`size-picker`, `size-picker-swatch`); difuminado lento (`duration-backdrop`, `easing-gentle`).
- `design-system.md`: animaciones más pausadas (`fade` 350 ms, `switch` 400 ms, `backdrop` 900 ms); la ruta de un diálogo ya no hace transición de vista, para que el header se difumine a la vez que el resto.
- `features/home/index.md`: frases del saludo más cortas y en una sola línea.
- `features/categories/index.md`: «Ordenar por» pasa de modal a menú desplegable compacto; el detalle de categoría tiene más separación.
- `design-system.md`: nueva capa `layer-dropdown`.
- `design-system.md`: variante `outline` de `dnButton`; `dn-dialog` con `tall` (altura fija), entrada y salida más lentas con desplazamiento y escala (`duration-dialog`), y `closed` se emite al acabar la salida.
- `features/categories/index.md`: detalle con altura fija y acciones con reborde; la descripción del formulario es de una fila centrada que crece al escribir.

## [2026-12-20] update | formulario, selector de color, detalle en modal, ordenar, edición de fijadas y diálogo
- `features/categories/index.md`: detalle en modal con la rejilla de acciones nueva, «Ordenar por» en modal, selector de color propio (matiz/saturación/brillo) con despliegue animado, `*` en Nombre.
- `features/home/index.md`: el modo edición transforma las tarjetas (asa, desplazamiento, difuminado y X).
- `design-system.md`: el diálogo se abre y se cierra con transición, y el fondo se oscurece y aclara progresivamente.
- `design-system.md`: la barra inferior es flotante (rectángulo redondeado separado del suelo).
- `overview.md`: Capacitor 9 ya no trae `--live-reload`. `npm run android` pasa a ser `scripts/iniciar-dev.mjs` (antes `android-dev.mjs`): arranca `ng serve`, elige el móvil físico e instala con `--url` y `--forwardPorts`.

## [2026-12-20] update | script android (live reload)
- `overview.md`: `npm run android` (`cap run android --livereload --external`) para probar en el móvil con recarga en vivo.

## [2026-12-20] update | fuente del cuerpo: Inter
- `design-system.md`: el token `body` pasa de DM Sans a Inter (`public/fonts/inter.woff2`, variable 400-600, latino); fuera `dm-sans.woff2`.

## [2026-12-20] update | fuente de títulos: Unbounded
- `design-system.md` y páginas de feature: la fuente `display` es Unbounded (`public/fonts/unbounded.woff2`) en lugar de Fraunces. `experimental.md` aún dice Fraunces: se ajusta si esa rama llega a `develop`.

## [2026-12-20] update | sin degradados
- `design-system.md`, `features/home/index.md`, `features/welcome/index.md`: cabecera de Inicio, «+», logo de la bienvenida y fondo de la bienvenida pasan a color plano (`surface-raised`), sin degradado lineal ni brillo radial de acento. Fuera los tokens `tint-hero-glow`, `tint-fab-glow`, `angle-surface` y `stop-glow*`. *Por qué:* los degradados con brillo parecen hechos con IA. Quedan el `conic-gradient` del selector de color (función) y los degradados SVG de la 404.

## [2026-12-20] update | data: ids sin randomUUID
- `features/data/index.md`: `newId()` (`data/id.ts`) sustituye a `crypto.randomUUID()`, que fallaba por HTTP.

## [2026-12-20] update | categories: formulario sin scroll
- `features/categories/index.md`: selectores de 12 iconos y 12 colores (11 + personalizado) en 2 filas de 6 y formulario compactado. `design-system.md`: `category-1` a `category-11`.

## [2026-12-20] update | experimental: rediseño, fase de exploración
- `experimental.md`: estado «rediseño en curso» y nueva sección «Rediseño: exploración» (tres direcciones de Inicio: Cifra, Dunas y Diario, con su navegación, tras `?__variant=` con selector, flechas y `H`; arnés en `features/home/variants/`, `frameFor` devuelve `'full'` con `__variant`, store falso con datos de ejemplo, fuentes Archivo, Bricolage Grotesque, Newsreader e Instrument Sans, tokens provisionales con sufijo de variante y `forwardRef`/`IN_VARIANT_HOST` contra el bucle `Home` ↔ `VariantHost`). 2 decisiones nuevas; pendiente de revisar lo no comprobado en pantalla. Todo temporal hasta que se elija.

## [2026-12-20] update | experimental: fase 5, textos y movimiento
- `experimental.md`: `dn-load-error` («Reintentar» sobre `DataStore.load()`, que ahora pasa por `loading`) en Inicio, categorías y Ajustes; `shared/messages` (`LOAD_ERROR`, `SAVE_ERROR`, `DELETE_ERROR`); vacíos con acción; diálogo de borrar con lo que se pierde y «Cerrar diálogo»; `formatMoney` y «n % de límite» con espacio duro; salida del diálogo solo con CSS y token `scale-dialog-in`; pulsado con transición en `.button`, accesos directos y «+» (`duration-press` y `duration-dialog-out` ya en uso). 4 decisiones nuevas; pendiente de probar en el móvil.

## [2026-12-20] update | experimental: fase 4, accesibilidad
- `experimental.md`: botones Subir/Bajar con `move()` y región de estado en Inicio (iconos `arrow-up`/`arrow-down`, bloque `c-visually-hidden`, asa `aria-hidden`), servicio `FocusOnNavigation` (foco al `h1` tras cada navegación salvo la primera), foco que no se pierde en Inicio (`focusAfterRemove`, `<dn-shortcut-add>` siempre montado), `scroll-padding-block` en `html`, formulario de categoría («(obligatorio)», foco al primer error, límite con símbolo, `aria-describedby`), `COLOR_LABELS`, diálogo con scroll contenido, etiquetas de la barra y buscador con «Créala» subrayado y número de resultados. 4 decisiones nuevas y la de Subir/Bajar fijada; «Pendiente de revisar»: recorrido por teclado, 200 % y filas de 4 controles en móviles estrechos.

## [2026-12-20] update | experimental: fase 3, superficies
- `experimental.md`: degradado de acento solo en el «+» (tokens de brillo sin uso borrados), sombras `card` y `raised` en capas con superficies elevadas sin borde visible, Ajustes y formulario de categoría sin tarjetas, listas sin líneas, insignias de 40 px con `radius-badge`, h2 de 20 px en Fraunces, cabecera de Inicio con jerarquía y leyenda con importe (`BarSegment.spentCents`), bienvenida sin brillo y 404 sin halo ni acento en la insignia. 4 decisiones nuevas (degradado, elevación y espacio, h2, logo con acento); pendiente de revisar la vista a 360 px.

## [2026-12-20] update | experimental: fase 2, base (tokens, contraste y ajuste de líneas)
- `experimental.md`: tokens `line-height-{tight,heading,body}`, `radius-badge`, `duration-press` y `duration-dialog-out` (las dos últimas sin usar), interlineado en Fraunces, `text-wrap` y nombres largos sin empujar importes, contraste con colores existentes. Decisiones de contraste e interlineado y corrección pendiente de la frase de contraste de `design-system.md`.

## [2026-12-20] update | experimental: fase 1, git
- `experimental.md` (nueva) y línea en `index.md`. `develop` queda commiteado y subido (8 commits) y se crea la rama local `experimental` desde él, sin subir (excepción autorizada a «solo `main` y `develop`», solo para este trabajo).

## [2026-12-20] update | inicio: accesos directos editables
- `features/home/index.md`: sección «Accesos directos» (tarjeta pulsable a `/categories/:id`, título con lápiz y «Listo», `?edit=1`, modo edición con arrastre, modal «Añadir» con buscador, «Créala», estado vacío), acción `home-edit` del botón atrás y 2 ADR nuevos. «Pendiente»: sale «Qué pasa al pulsar una categoría»; entra el aviso de `home.scss` (7,59 kB, presupuesto de 6 kB) y la prueba en el móvil físico. Descripción actualizada en `index.md`.
- `features/categories/index.md`: flujo `from=home` completo (crea con acceso directo, vuelve a `/?edit=1`); sale de «Pendiente» el acceso desde Inicio.
- `design-system.md`: iconos `edit`, `check`, `search` y `grip` (puntos rellenos; 25 implementados), estilos `cdk-drag` en `s02_vendor`, tokens `duration-drag` y `opacity-placeholder`. `overview.md`: `@angular/cdk` (solo `drag-drop`) en el stack y Pendiente al día.

## [2026-12-19] update | categorías: diálogo, archivar, desarchivar y borrar
- `features/categories/index.md`: archivar (aviso con `dn-dialog` solo si tiene acceso directo), desarchivar sin confirmación y borrar con confirmación y vuelta al listado; errores y textos. Descripción actualizada en `index.md`.
- `design-system.md`: `dn-dialog` y servicio `OpenDialogs`, variante `danger` de `dnButton`, iconos `close` y `delete` (21 implementados), tokens `danger-pressed`, `on-danger` y `tint-backdrop`. ADR de `dn-dialog` sobre `<dialog>` nativo.
- `features/home/index.md`: el botón atrás cierra primero el diálogo abierto (`resolveBack`, `'dialog'`) y su ADR. `overview.md`: Categorías ya tiene archivar, desarchivar y borrar.

## [2026-12-19] update | categorías: listado, detalle y formulario
- `features/categories/index.md` (nueva): rutas, listado, detalle y formulario de crear y editar con sus textos y validaciones, y selectores de icono y color. ADR: formulario como pantalla con ruta, destino tras crear y editar, etiqueta «Acceso directo».
- `features/home/index.md`: rutas de `categories` (ya no son `NotFound`); botón atrás con `backAction` (`back`/`home`/`exit`) y servicio `GoBack`, con su ADR.
- `design-system.md`: `dnField` también en `<textarea>` (token `size-field-multiline`) y selectores de icono y color. `overview.md`: Categorías hecha salvo archivar, desarchivar, borrar y acceso desde Inicio.

## [2026-12-19] update | datos: accesos directos, límite «sin límite» y mutaciones de categorías
- `features/data/index.md`: `shortcuts` en el JSON, `limits[].amount` nulo, `CATEGORY_ICONS`, `parseAmountInput`/`formatAmountInput`, `month.ts`, `shortcuts.ts`, `categories.ts` y las mutaciones nuevas de `DataStore` (categorías y accesos directos). Cuatro ADR nuevos; las mutaciones de categorías salen de «Pendiente».
- `features/home/index.md`: la lista sale de `shortcuts` (vacío: «No tienes accesos directos»); `monthKey` y `limitFor` pasan a `data/month.ts`.
- `design-system.md`: iconos `health`, `shopping`, `clothes`, `education` y `travel` (19 implementados) y ruta `raw/marca/` en lugar de `raw/branch/`.

## [2026-12-19] update | tokens de ángulo y parada de degradado
- `design-system.md`: tokens nuevos `angle-surface` (160°) y `stop-glow` / `stop-glow-strong` (60 % / 70 %), que sustituyen los `160deg`, `60%` y `70%` de los degradados de Inicio, la bienvenida y la barra de pestañas. `welcome.scss` usa `size-screen` en vez de `100dvh`.

## [2026-12-19] update | not-found: reloj de arena menos recargado
- `features/home/index.md`: la ilustración 404 se simplifica (fuera rayos, anillos, halo, remate, molduras, patas y casi todos los destellos, granos y cristales); se quedan el medallón con los degradados de Inicio, el armazón dorado, el cristal roto y la arena.

## [2026-12-19] update | componentes solo con tokens de diseño
- `design-system.md`: los componentes ya no leen `--dn-sys-*` en las propiedades, solo tokens de diseño del bloque. Tokens nuevos `size-screen` (100dvh) y `scale-welcome-out` (0,94), que sustituyen valores a mano en el reset, `app.scss` y `_motion.scss`.

## [2026-12-19] update | not-found: texto y botón
- `features/home/index.md`: la 404 pasa a etiqueta «Error 404», título «Página no encontrada», una frase y el botón principal «Volver a inicio» con icono (antes, enlace de texto «¿Quieres volver a inicio?»).

## [2026-12-19] update | not-found: reloj de arena roto maximalista
- `features/home/index.md`: la ilustración 404 es ahora solo un reloj de arena roto, maximalista, con los degradados de Inicio (sin monigote). `design-system.md`: `size-illustration` pasa a 14 rem; tokens nuevos `border-width-drawing-fine` y `tint-glass`, `tint-glass-faint`, `tint-glass-edge`, `tint-shine`, `tint-shade` y `tint-floor-shadow`. Aviso de presupuesto de estilos por componente en `angular.json`: de 4 a 6 kB.

## [2026-12-19] update | código sin comentarios
- Se quitan todos los comentarios de `src/`. Regla nueva en `schema/frontend/arch.md` («Sin comentarios»), aprobada por el usuario.

## [2026-12-19] update | not-implemented pasa a not-found (404)
- `NotImplemented` es ahora `NotFound` (`features/not-found/`): «Error 404», «Página no encontrada» y el enlace «¿Quieres volver a inicio?». `features/home/index.md`, `index.md`, `overview.md` y `design-system.md` ajustados. Pendiente de aprobación: `schema/frontend/arch.md` aún lista `features/not-implemented/`.

## [2026-12-19] update | not-implemented: monigote y reloj de arena roto
- `features/home/index.md`: `NotImplemented` pasa a una ilustración SVG (monigote mirando un reloj de arena roto), «Página no implementada» y una frase. Tokens nuevos: `size-illustration` y `border-width-drawing`.

## [2026-12-19] update | settings: texto de ayuda del nombre
- `features/settings/index.md`: «Opcional. Sale en el saludo del inicio.» Los textos de ayuda no nombran
  pantallas como si fueran piezas de la app.

## [2026-12-19] schema | arch: shared/ también para servicios transversales
- `schema/frontend/arch.md` (aprobado por el usuario): `shared/` es para componentes `dn-*` y servicios
  transversales, como `ReduceMotion`. `features/settings/index.md`: «Idioma» va antes que «Moneda».

## [2026-12-19] update | home, settings, welcome, data: animaciones, nombre opcional y Ajustes
- `features/home/index.md`: transiciones entre pantallas (fundido, y otra más lenta al salir de la
  bienvenida) y «Reducir animaciones» (`ReduceMotion`, ajuste del móvil y de la app separados). Saludo
  sin nombre y guard `requireWelcome`. ADR nuevos.
- `features/settings/index.md`: reescrita. Nombre opcional, «Idioma» y «Reducir animaciones», filas
  simétricas y pie de enlaces sin texto.
- `features/welcome/index.md`: reescrita. Nombre opcional con «Empezar» y «Saltar», `settings.welcomed`,
  guards renombrados y textos nuevos.
- `features/data/index.md`: `welcomed`, `reduceMotion`, `completeWelcome`, `setReduceMotion` y
  `normalizeOptionalName`.
- `design-system.md`: tokens `duration-*`, `duration-kept-*`, `easing-*` y de tamaño del interruptor;
  `dnSwitch`, variante `text` de `dnButton` e iconos `github` y `x`.
- `index.md`: descripciones nuevas de data, welcome, settings y home.

## [2026-12-19] update | home: el «+» se queda como estaba
- `features/home/index.md`: se probaron un borde más tenue y un círculo liso sin borde ni brillo; ninguno
  gustó y el «+» vuelve al aspecto original. Anotado para no repetirlo.

## [2026-12-19] update | home: lo que queda junto a lo gastado y «+» con el fondo de la cabecera
- `features/home/index.md`: `remainingCents` por categoría y `budget` (`buildBudget`) en el resumen; la
  cabecera muestra «Te queda» / «Te has pasado» junto a lo gastado y la tarjeta «Quedan X» y «N % de L».
  El «+» pasa al fondo de la cabecera (oscuro con brillo), sin aro ni degradado naranja. ADR nuevos.
- `design-system.md`: fuera `shadow-fab-glow`; nuevos `tint-fab-glow` y `tint-fab-border`; «superficie
  destacada» en lugar del degradado de acento. `features/welcome/index.md`: logo con ese fondo.
- `index.md`: la línea de `overview.md` iguala su `description`. `overview.md`: anota que `arch.md` aún no
  lista `welcome/` ni `settings/`.

## [2026-12-19] update | welcome, settings y home: nombre, saludo y «+» con degradado
- Creadas `features/welcome/index.md` (pantalla `/welcome` que pide el nombre, guards `requireName` y
  `onlyWithoutName`) y `features/settings/index.md` (base de Ajustes: nombre funcional, moneda y copia de
  seguridad «Próximamente»).
- `features/data/index.md`: campo `settings.name` (opcional al leer), `normalizeName`, mutación `setName`.
  ADR: nombre sin subir `version`; escribir antes de cambiar la signal.
- `features/home/index.md`: saludo (`greeting.ts`, una frase por arranque), marcos `tabs`/`full` del shell,
  rutas con ruta padre y guards, «+» con degradado y aro; botón atrás en la bienvenida. ADR nuevos.
- `design-system.md`: tokens `size-form-max` y `shadow-fab-glow`, componente `dnField`, host de `dn-icon`
  en `inline-flex` (centraba mal el «+»), degradado de acento. `overview.md` e `index.md` ajustados.

## [2026-12-19] update | home: shell de una pantalla, header y pestaña Categorías
- `features/home/index.md`: nueva sección «Shell» (header fijo `dn-app-header` con logo provisional, «DUNA» y
  `todayLabel`; el shell reserva los huecos de las barras); barra inferior de 5 posiciones con Categorías
  (`/categories`); «no implementada» sin botón de volver. ADR: una pantalla con pestañas, 5 posiciones y header.
- `design-system.md`: tokens `size-app-header`, `size-logo`, `layer-app-header`; iconos `categories` y
  `logo`; componente `dn-app-header`. `overview.md` e `index.md` ajustados.

## [2026-12-19] update | home: rediseño con barra inferior y cabecera destacada
- `features/home/index.md`: nueva barra inferior de pestañas `dn-tab-bar` (Inicio, Historial, «+» central,
  Ajustes) que sustituye a los iconos de la cabecera y al botón fijo «Añadir gasto»; cabecera como tarjeta
  con barra segmentada por categorías (`buildSegments`); tarjetas de categoría más ricas. ADR nuevos:
  barra inferior y barra segmentada.
- `design-system.md`: tokens `size` (tab-bar, fab, icon-badge, bar, bar-thick), `shadow`, `tint`, `layer`,
  `border-width`; componente `dn-tab-bar`. `overview.md` e `index.md` ajustados.

## [2026-12-19] update | home: página principal, rutas y botón atrás
- Creada `features/home/index.md`: resumen del mes (`month-summary.ts`), tarjeta `dn-category-card` con y
  sin límite, estados, rutas provisionales a `NotImplemented` y botón atrás de Android. ADR: estado del
  límite (80 % / 100 %) y única página «no implementada».
- `design-system.md`: añadido el layout `l-flex`. `overview.md`: pantallas y navegación ya empezadas.

## [2026-12-19] update | data: modelos, importes y DataStore
- Creada `features/data/index.md`: formato del JSON con `icon` y `color`, 5 categorías predefinidas,
  `DataStore` (`loading`/`ready`/`error`, clave `duna-data`) y funciones de importes. ADR: `icon` y
  `color` por categoría; JSON ilegible = error sin sobrescribir.
- `schema/frontend/arch.md`: «Carpetas» deja de ser provisional y fija `data/`, `shared/`,
  `features/home/` y `features/not-implemented/` (aprobado por el usuario). `overview.md` ajustado.

## [2026-12-19] update | design-system: tokens Arena, fuentes y componentes
- Implementados los tokens Arena en `src/styles` (colores, `font-family`, `font-weight`, `radius`, `size`
  con `touch` 48 px e `icon` 24 px, y `opacity` y `scale` para el botón), las fuentes locales en
  `public/fonts/`, `dn-icon` (10 iconos) y `dnButton`. `design-system.md` ya no dice «sin implementar»,
  apunta a `botones.html` e `iconos.html` y añade el ADR de las fuentes.

## [2026-12-19] schema | zona táctil de 48 px
- `schema/frontend/arch.md`: zonas táctiles de al menos 48px (antes 44px), cambio aprobado por el usuario.

## [2026-12-19] schema | importes como texto en el JSON
- Decisión: en el JSON los importes son texto con dos decimales y punto (`"amount": "30.50"`), legibles;
  en memoria siguen siendo céntimos enteros, convertidos al cargar y guardar. Campo `amountCents` → `amount`.
  Actualizados `CLAUDE.md`, `schema/logic.md`, `schema/frontend/arch.md` y `recipes.md`, y `overview.md`.

## [2026-12-19] update | design-system: escala del acento, paleta fría e iconos
- Añadidas la escala de 9 pasos del acento, la paleta secundaria fría (sin uso decidido) y la lista de
  iconos. Vistas previas en `raw/branch/paletas/`.

## [2026-12-19] update | design-system: radio de botones
- Fijado el radio de los botones en 14 px.

## [2026-12-19] update | design-system: botones e iconografía
- Decidido el botón principal (arena con texto oscuro, radio intermedio por fijar) y los iconos de línea fina.
  Vistas previas en `raw/branch/botones.html` e `iconos.html`.

## [2026-12-19] update | design-system: solo identidad, sin código
- Revertido el código de tokens, fuentes y página `/design-system` (aún no tocaba). `design-system.md`
  pasa a recoger solo las decisiones de identidad; vista previa en `raw/branch/identidad.html`.

## [2026-12-19] update | design-system: paleta Arena y tipografía
- Tokens de color, categorías, fuente (DM Sans y Fraunces en local), pesos y radios en `src/styles`; touch 48 px.
  Página de prueba `/design-system`. Creada `design-system.md`.

## [2026-12-19] schema | logic.md
- Creado `schema/logic.md` con la lógica de negocio de `raw/idea-deprecated.md` (categorías, límites,
  gastos, historial, divisa, datos) adaptada a la app local. Recurrentes siguen aplazados.
- `schema/read.md` incluye `logic.md` en el orden de lectura y ya no remite a `idea-deprecated.md`,
  salvo para los recurrentes.

## [2026-12-19] update | proyecto base (issue #1)
- Creado el proyecto Angular en la raíz (`ng new`, prefijo `dn`, SCSS, Vitest, sin zone.js), con
  `src/styles/` (`s01_` a `s06_`, tokens `--dn-sys-*` y reset), locale `es-ES` y `index.html` móvil y oscuro.
- Añadido Capacitor (`app`, `preferences`) y la plataforma Android (`android/`), appId
  `io.github.ilymaiki.duna`. `npm run build` y `npx ng test --watch=false` pasan.

## [2026-12-19] schema | skills y scripts de git adaptados
- Scripts de git reducidos al flujo en solitario (siempre `develop`, `flow-commit`, `flow-publish`) con
  issues en el Project «issues». Skills movidas a rutas `.claude/skills`, creado `agents.config.json`
  y `agents-plan/`, y `do-create-issue` apunta a DUNA. Test del flujo (`test.mjs`) en OK.

## [2026-12-19] schema | ADR, recurrentes y gitignore
- Los ADR pasan a ser la sección «Decisiones» de `wiki/features/<feature>/index.md`; `overview.md` ya no
  tiene decisiones propias. Recurrentes aplazados hasta el final. `raw/app.md` reescrito y `CLAUDE.md` y
  `.claude/` añadidos a `.gitignore`.

## [2026-12-19] schema | adaptación desde DanFra
- `CLAUDE.md` y `schema/` reescritos para DUNA: solo Angular + Capacitor, JSON local, ramas `main` y
  `develop`, un único usuario. Creadas `overview.md`, `index.md` y este log.
- Pendiente: adaptar `schema/git/scripts/`, `aliases.gitconfig` y las skills de `.claude/skills`.

## [2026-12-21] update | fuente de títulos: Roboto Serif y token numeric
- `font-family-display` pasa a Roboto Serif (`public/fonts/roboto-serif.woff2`) y nace `font-family-numeric` (Unbounded, que se queda) para importes, totales y fechas en Inicio, categorías, formulario de gasto y selector de fecha. En feature pages, «Roboto Serif» solo vale para los títulos; las cifras que citan van en Unbounded.
- Formulario de gasto: el ejemplo del título cambia cada vez (10 ejemplos).

## [2026-12-21] update | calendario de tamaño fijo
- `features/expenses/index.md`: el selector de fecha reserva seis filas de semanas y mantiene el botón «Hoy» oculto en vez de quitarlo, para que el modal no cambie de alto según el mes.

## [2026-12-21] update | diálogo de licencia en Ajustes
- `features/settings/index.md`: la fila «Licencia» abre un diálogo con la información de la licencia MIT y los créditos.

## [2026-12-21] update | panel de los diálogos más oscuro
- `dialog.scss`: el fondo del panel mezcla `scrim` al 20 % (`tint-dialog-dim`) con `surface-raised`, en todos los diálogos.

## [2026-12-21] update | colores de categoría 7 a 11
- `design-system.md`: la segunda fila de colores de categoría era casi igual a la primera (oliva, mostaza, dos azules y un morado). Ahora: dorado, marrón, azul cielo, violeta y rosa, en claro y oscuro. Los colores 1 a 6 no cambian.

## [2026-12-21] update | color 8 de categoría = acento de DUNA
- `design-system.md`: el color 8 (marrón) pasa a ser el `accent` de cada tono (#9A5518 claro, #E8B86D oscuro), como guiño al color de DUNA.

## [2026-12-23] update | puerto de desarrollo 4620
- `overview.md`: `ng serve`, `npm run android` y `android:stop` usan el 4620 en vez del 4200, para no chocar con otros proyectos.
