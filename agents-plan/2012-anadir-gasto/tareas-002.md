---
description: Fase 2 de Añadir gasto: ruta modal /expenses/new, formulario ExpenseForm con chips de categoría y fecha, botón en el detalle de categoría y la línea de arch.md.
---

# Fase 2 · Pantalla

Deja la pantalla «Añadir gasto» funcionando desde el «+» y desde el detalle de categoría. Necesita la
[Fase 1](tareas-001.md). Rutas relativas a `src/app/`. Contexto y decisiones en [tareas.md](tareas.md).
Todo cumple `schema/frontend/` (standalone, `OnPush`, signals, BEM sobre tokens, sin comentarios).

- [✅] **Validación del formulario en `features/expenses/expense-form/expense-form-validation.ts`** (con test).
  - `validateExpenseForm(values, categories, today)`, función pura como `validateCategoryForm`.
    `values = { amount: string; categoryId: string | null; title: string; date: string; description: string }`.
    Devuelve un error por campo (`string | null`), `valid` y, si es válido, el `ExpenseInput` listo para
    `addExpense`.
  - Textos exactos:
    - importe: vacío (tras recortar) → «Escribe un importe»; `parseAmountInput` da `null` o 0 → «Importe no
      válido»;
    - categoría: `null` o que no sea activa → «Elige una categoría»;
    - título: vacío → «Escribe un título»; más de `MAX_NAME_LENGTH` → `Máximo 30 caracteres` (con la
      constante);
    - fecha: no pasa `isValidIsoDate` → «Fecha no válida»; posterior a `today` → «La fecha no puede ser
      posterior a hoy»;
    - descripción: más de `MAX_DESCRIPTION_LENGTH` → «Máximo 200 caracteres».
  - Test con cada error, los límites y un caso válido que produce el `ExpenseInput` esperado (importe
    `30,5` → 3050 céntimos).
  - Hecho cuando: tests y build pasan.

- [✅] **Ruta modal `/expenses/new`**.
  - `app.routes.ts`: quitar `expenses/new` de la línea 77 y ponerla dentro de los `children` de
    `ModalLayout` (junto a `categories/new`…), con `title: 'Añadir gasto'`, `canDeactivate: [leaveDialogs]`
    y `loadComponent` de `ExpenseForm`.
  - `shared/dialog/open-dialogs.ts`: ampliar `isDialogUrl` para que `/expenses/new` (con o sin query) cuente
    como modal. Añadir casos en `shared/tab-bar/active-tab.spec.ts` (con fondo `/` marca Inicio; con fondo
    `/categories` marca Categorías; sin fondo no marca ninguna) y, si hay tests de `isDialogUrl` o de
    `backAction` en `app.spec.ts`, el caso de `/expenses/new`.
  - Hecho cuando: tests y build pasan.

- [✅] **Componente `ExpenseForm`** en `features/expenses/expense-form/` (`expense-form.ts`, `.html`, `.scss`),
  calcado de `CategoryForm` (`features/categories/category-form/`) en estructura y estilo.
  - `<dn-dialog [open]="true" title="Añadir gasto" (closed)="cancel()">`. Sin `tall`.
  - Estado: `today = isoDate(new Date())` al construir; `draft` en signals con `computed` por campo;
    `submitted`, `saveState` (`idle | saving | failed`); errores solo tras `submitted`.
  - Categoría inicial: `?category=<id>` (`ActivatedRoute` query param) si es de una categoría existente y
    activa; si no, ninguna.
  - Campos, en este orden, dentro de `<form id="expense-form" novalidate (submit)="save($event)">`:
    1. **Importe** `*`: `input dnField type="text" inputmode="decimal" enterkeyhint="next" autofocus`,
       placeholder `0,00`, símbolo de la divisa a la derecha (`currencySymbol(settings.currency)`, como
       `.category-form__symbol`). Más grande que el resto (tamaño de fuente de un token mayor).
    2. **Categoría** `*`: `radiogroup` con `aria-label="Categoría"`, radios nativos ocultos con su `label`
       como chip: icono `dn-icon` de la categoría en su color (pipe `categoryColor`) y nombre. Solo activas,
       orden del catálogo, `flex-wrap` en varias filas. Zona táctil `size-touch`; la elegida con anillo
       `accent` (como `icon-picker`/`color-picker`). Error debajo del grupo.
    3. **Título** `*`: `input dnField type="text" autocapitalize="sentences" enterkeyhint="next"`,
       placeholder «Ej. Mercadona».
    4. **Fecha** `*`: botones «Hoy» y «Ayer» (`addDays(today, -1)`) con `aria-pressed` cuando la fecha
       coincide, y `<input dnField type="date" [max]="today">` con la fecha elegida. Por defecto, hoy.
    5. **Descripción**: `textarea dnField rows="1"` no redimensionable, placeholder «Opcional».
  - Cada error en un `<p class="expense-form__error" role="alert">` enlazado con `aria-describedby` y
    `aria-invalid`.
  - Botones en `[dialogActions]`: «Cancelar» (`dnButton variant="text"`, `(click)="dialog.close()"`) y
    «Añadir» (`dnButton type="submit" form="expense-form"`, desactivado mientras guarda o si
    `store.status() !== 'ready'`).
  - `save()`: `submitted.set(true)`; si no es válido o ya guarda, sale. `store.addExpense(input)`; con `null`
    o excepción → `saveState 'failed'` y «No se ha podido guardar»; con id → `goBack.go('/')`.
  - `cancel()` → `goBack.go('/')`.
  - Estados: `loading`, solo el diálogo con su cabecera; `error`, «No se han podido leer los datos».
  - SCSS: bloque BEM `.expense-form` con variables `--expense-form-*` sobre tokens `--dn-sys-*`; utilidades
    `l-flex`. Colores solo de tokens. Con las 5 predefinidas, el modal cabe sin scroll en ~760 px de alto
    (como el de categoría).
  - Hecho cuando: build pasa y, en `ng serve`, el «+» abre el modal sobre la página actual (que se
    oscurece y mantiene su pestaña marcada), y «Añadir» con datos válidos guarda, cierra y el gasto se ve en
    Inicio.

- [✅] **Botón «Añadir gasto» en el detalle de categoría** (`features/categories/category-detail/`).
  - A la derecha del título «Gastos del mes» (`category-detail.html:27-49`): enlace
    `a dnButton variant="icon"` con `dn-icon name="add"`, `aria-label="Añadir gasto"`, a
    `['/expenses/new']` con `queryParams: { category: id }`. Solo si la categoría **no** está archivada.
  - Comprobar que el paso de detalle a formulario y la vuelta usan el cruce entre modales (como «Editar»):
    si `isRoutedHandoff`/`goesToHome` de `shared/dialog/dialog.ts` necesitan conocer la ruta nueva, ajustarlo.
  - Hecho cuando: build pasa y, en `ng serve`, desde el detalle de una categoría activa se abre el modal con
    esa categoría marcada; al añadir, se vuelve al detalle y el gasto aparece en «Gastos del mes». En una
    archivada no hay botón.

- [✅] **`schema/frontend/arch.md`** (cambio aprobado por el usuario el 2026-12-20): en el bloque de carpetas,
  añadir bajo `categories/` la línea `expenses/        Formulario de añadir gasto.`, alineada como las demás.
  Nada más en `schema/`.

- [✅] **Comprobar la fase**: `npm run build` y `npx ng test --watch=false` pasan. En `ng serve` (y, si se
  puede, en el móvil con `npm run android`):
  - «+» desde Inicio, Categorías y Ajustes: abre el modal encima, con foco en el importe y teclado decimal;
    al cerrar (X, «Cancelar», fuera, Esc o atrás de Android) vuelve a la misma página sin guardar.
  - Pulsar «Añadir» vacío muestra los errores de importe, categoría y título; importe `0` da «Importe no
    válido»; una fecha de mañana escrita en el selector da «La fecha no puede ser posterior a hoy».
  - «Hoy» y «Ayer» cambian la fecha y se ven marcados; el selector no deja pasar de hoy.
  - Un gasto válido se guarda, el modal se cierra y Inicio (resumen y tarjeta) y el detalle lo muestran;
    tras recargar la app sigue ahí.
  - Desde el detalle de una categoría activa, sale marcada y se vuelve al detalle.
  - Con las 5 predefinidas el modal cabe sin scroll a 360×760.
