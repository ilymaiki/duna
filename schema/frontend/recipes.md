# Recetas

Cómo se construye y se documenta cada pieza. Qué hay y dónde está lo dice [arch.md](arch.md); aquí va el
orden de los pasos. Se irán añadiendo recetas (pantalla, formulario, diálogo…) cuando se hagan por
primera vez.

## Receta: un componente

1. Créalo con `ng g c <path>/<name>`. Clase PascalCase sin sufijo, selector `dn-<name>`.
2. Entradas con `input()` / `input.required()`, salidas con `output()` (nunca una llamada `click`),
   estado con `signal()` y derivados con `computed()`.
3. En el `.scss`, un único bloque BEM con el nombre del componente, según [styles.md](styles.md): primero
   sus tokens de diseño, luego el estado privado, luego las propiedades, y `&__element` / `&--modifier`
   dentro.
4. Si es un atributo sobre una etiqueta nativa (`<button dnButton>`), lleva `ViewEncapsulation.None` y
   `host: { '[class]': 'classes()' }`.
5. Si tiene lógica, esta va en una función pura con su test. El componente solo la llama.

## Receta: lógica con test

1. La función pura va en un fichero `<name>.ts` junto a su feature o en `data/`, sin depender de Angular
   ni de `Preferences`.
2. Los importes son céntimos enteros dentro de la lógica (el texto del JSON se convierte en el borde); las fechas, texto ISO.
3. Test `<name>.spec.ts` al lado, con los casos límite (mes de 28/30/31 días, importe 0, redondeos).

## Receta: puesta en marcha

Una sola vez, antes de la primera pantalla.

1. `ng new` (sin librería de UI) y `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`,
   `@capacitor/preferences` y `@capacitor/app` (preguntar antes de añadirlas).
2. Crea `src/styles/` con las carpetas de [styles.md](styles.md) y un `_index.scss` en cada una.
3. Monta `src/styles.scss` como dice [styles.md](styles.md#stylesscss).
4. En `app.config.ts`: `registerLocaleData(localeEs)` y `LOCALE_ID` `es-ES`.
5. `index.html` con `viewport-fit=cover` y los metadatos de tema oscuro.
6. `npx cap init` y `npx cap add android`.
