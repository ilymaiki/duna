# Recetas

**En qué orden se hace cada pieza.** Aquí van los pasos; las reglas están en su sitio:

- Carpetas, imports y dónde va cada función: [arch.md](arch.md).
- Estilos: [styles.md](styles.md).
- Nombres: [naming.md](naming.md).

| Quiero…                                         | Receta                                                         |
| ----------------------------------------------- | -------------------------------------------------------------- |
| Una pantalla con su URL                         | [Una página](#receta-una-página)                               |
| Una pieza de interfaz                           | [Un componente](#receta-un-componente)                         |
| Una pieza que habla de gastos, categorías…      | [Un componente de feature](#receta-un-componente-de-feature)   |
| Un cálculo o una comprobación                   | [Lógica con test](#receta-lógica-con-test)                     |
| Usar en otro sitio una función que ya existe    | [Lógica compartida](#receta-lógica-compartida)                 |
| Guardar un cambio en los datos                  | [Una mutación de datos](#receta-una-mutación-de-datos)         |
| Un color que no existe                          | [Un color nuevo](#receta-un-color-nuevo)                       |
| Una medida, un tiempo o una sombra que no existe | [Un valor nuevo de una escala](#receta-un-valor-nuevo-de-una-escala) |
| Un bloque `c-`, un layout `l-` o una utilidad `g--` | [Recetas de styles.md](styles.md#recetas)                  |

Al acabar cualquiera, pasa la [lista de revisión](#lista-de-revisión) y actualiza la wiki. Se añaden recetas nuevas
cuando algo se hace por primera vez.

## Receta: una página

1. Créala sin estilos y sin selector:

   ```bash
   npx ng g c features/<feature>/pages/<page> --style=none --skip-selector
   ```

2. Ponle los márgenes con un layout: `host: { class: 'l-page' }`
   ([ejemplo](styles.md#cuando-una-página-necesita-algo-propio)).
3. Añade su ruta en `app.routes.ts`, con `title` y `loadComponent`. Si se abre como una ventana sobre otra página, va
   dentro de `ModalLayout`. Si tiene diálogos, lleva `canDeactivate: [leaveDialogs]`.
4. Monta el `.html` con piezas que ya existen. Están en [wiki/design-system.md](../../wiki/design-system.md). Si falta
   algo, sigue [este orden](styles.md#cuando-una-página-necesita-algo-propio).
5. Lee los datos de `DataStore`. Los cálculos van en funciones puras: [lógica con test](#receta-lógica-con-test).
6. Escribe sus tests en el `.spec.ts` que ha creado `ng g c`, o bórralo. No se deja el de ejemplo.
7. Mírala en claro y en oscuro.

## Receta: un componente

Vale para `shared/` y para una feature.

1. Comprueba que no existe ya y que no basta con un bloque `c-`.
2. Créalo con `npx ng g c <path>/<name>`. En `shared/` va lo que [no conoce gastos ni
   categorías](arch.md#dentro-de-una-feature).
3. Escribe la clase: entradas con `input()` o `input.required()`, salidas con `output()`, estado con `signal()` y lo
   que se calcula a partir de otros datos con `computed()`. Los nombres, según
   [naming.md](naming.md#signals-entradas-y-salidas).
4. Escribe el `.html`. Usa primero los `c-`, `l-` y `g--` que ya hay.
5. Escribe el `.scss` solo con lo que falte: un único bloque [BEM](styles.md#bem), en este orden:
   1. Tokens de bloque, solo [los que hacen falta](styles.md#antes-de-crear-un-token-de-bloque). Puede no haber
      ninguno.
   2. [Estado privado](styles.md#estado-privado), si algo cambia.
   3. Propiedades.
   4. `&__element` y `&--modifier`.
6. Si va sobre una etiqueta HTML (`<button dnButton>`), lleva `encapsulation: ViewEncapsulation.None` y
   `host: { '[class]': 'classes()' }`.
7. Si tiene lógica, sácala a una función pura con su test. El componente solo la llama.

## Receta: un componente de feature

Es la receta anterior, con estas diferencias:

1. Elige la feature **de la que habla** la pieza, no la primera que la usa. La fila de un gasto va en `expenses/`,
   aunque salga en el historial.
2. Créalo en su carpeta `components/`:

   ```bash
   npx ng g c features/<feature>/components/<name>
   ```

3. Pon junto a él las funciones que solo le sirven a él.
4. Si otra feature lo necesita, lo importa de ahí. No se copia ni se sube a `shared/`.
5. Si una página necesita verlo distinto, añade una entrada o un modificador
   ([Personalizar un bloque](styles.md#personalizar-un-bloque-desde-fuera)).

## Receta: lógica con test

1. Mira si ya existe, sobre todo en `data/values/`.
2. Busca su carpeta en [Dónde va cada función](arch.md#dónde-va-cada-función).
3. Escríbela **pura**: solo usa lo que recibe, no cambia nada de fuera y no depende de Angular ni de `Preferences`. Si
   necesita el día de hoy, lo recibe.
4. Dentro, los importes son céntimos enteros y las fechas, texto ISO ([Datos](arch.md#datos)).
5. Escribe el test al lado, en `<name>.spec.ts`, con los casos límite: meses de 28, 30 y 31 días, importe 0,
   redondeos, listas vacías.

## Receta: lógica compartida

Cuando otra pieza necesita una función que ya existe, **se mueve; no se copia**.

1. Mira quién la usa ahora y quién la va a usar.
2. Busca su carpeta nueva en [Dónde va cada función](arch.md#dónde-va-cada-función):
   - La usan varias piezas de la misma feature: `logic/`.
   - Es un cálculo sobre los datos y la usa otra feature: `data/<dominio>/`.
   - Trata un importe, una fecha, un color o un texto: `data/values/<grupo>/`.
3. Muévela con `git mv`, junto con su test. Si el fichero tiene más funciones, mueve solo esta y su parte del test.
4. Actualiza los imports y comprueba que cumplen [la tabla](arch.md#quién-puede-importar-a-quién).
5. Si había otra copia, bórrala y usa esta. Junta antes los tests de las dos.

## Receta: una mutación de datos

Una **mutación** es un cambio que se guarda: añadir un gasto, archivar una categoría, elegir la moneda.

1. **Función pura, en su dominio** (`data/settings/`, `data/categories/` o `data/expenses/`). Recibe los datos y
   devuelve unos **nuevos**, sin tocar los que recibe. Si el cambio no es válido, devuelve `null`:

   ```ts
   export function setMonthStartDay(data: AppData, day: number): AppData | null {
     if (!Number.isInteger(day) || day < 1 || day > MAX_MONTH_START_DAY) {
       return null;
     }
     return { ...data, settings: { ...data.settings, monthStartDay: day } };
   }
   ```

2. **Ids y fecha de hoy: se reciben.** Los crea `DataStore` y se los pasa a la función.
3. **Test de la función:** el cambio válido, cada caso que da `null` y que los datos de entrada siguen igual.
4. **Método en `DataStore`.** No comprueba reglas: pasa la función a `commit`, que devuelve `false` sin guardar si da
   `null`. Es el único camino para guardar un cambio: primero `Preferences` y después el signal.

   ```ts
   setMonthStartDay(day: number): Promise<boolean> {
     return this.commit((data) => setMonthStartDay(data, day));
   }
   ```

5. **Test del método** en `data-store.spec.ts`: guarda el cambio, y no guarda nada si la función da `null`.
6. **En la interfaz**, el componente llama al método y avisa si no se ha podido guardar.

Si el cambio necesita un campo nuevo en el JSON, antes se añade en `models.ts` y en `data/storage/`. Un JSON guardado
sin ese campo se tiene que seguir cargando, y se comprueba con un test.

## Receta: un color nuevo

1. Mira en [wiki/design-system.md](../../wiki/design-system.md) si ya hay una función que sirva (`danger`,
   `text-muted`…). Casi siempre la hay.
2. Elige en `$palette` un tono para el tema claro y otro para el oscuro. Si ninguna gama sirve, añade una con sus 9
   tonos.
3. Añade la función, con el mismo nombre, en `$colors-white` y en `$colors-dark`. Lleva gama y tono, nunca un
   hexadecimal ([Paleta y temas](styles.md#paleta-y-temas)):

   ```scss
   $colors-white: (
     highlight: (yellow, 3),
   );

   $colors-dark: (
     highlight: (yellow, 7),
   );
   ```

4. Úsala: `var(--dn-sys-color-highlight)`. El token se genera solo.
5. Comprueba en los dos temas que se lee bien sobre su fondo.
6. Apunta en la wiki para qué se usa.

**Si es un color de categoría** (`category-12`), añade también su número a `PresetColor`, en `models.ts`, y a
`PRESET_COLORS`, en `color.ts`.

## Receta: un valor nuevo de una escala

1. Mira la tabla de [Escalas](styles.md#escalas). Si hay un valor parecido, usa ese.
2. Comprueba que no es de [los que no van en ninguna escala](styles.md#qué-valores-no-son-del-sistema).
3. Añade la clave a su mapa, en `_variables.scss`:
   - **Escala con paso** (`$space`, `$size`, `$duration`…): la clave es el valor dividido entre el paso. Para 80 px,
     `space-20`. Si la división no es exacta, usa el valor más cercano. `$scale` cuenta desde 0.90: 1.02 es `scale-12`.
   - **Escala por posición** (`$font-size`, `$line-height`, `$radius`): se añade al final. En medio no, porque
     cambiaría el número de los siguientes.
   - **Sombra**: en `$shadow-white` y en `$shadow-dark`, con la misma clave.
4. Úsalo: `var(--dn-sys-space-20)`. El token se genera solo.
5. Propón el cambio en la tabla de [Escalas](styles.md#escalas), para que siga diciendo lo que hay.

La clave nunca dice el uso. Si hace falta nombrarlo, se crea un
[token de bloque](styles.md#antes-de-crear-un-token-de-bloque).

## Receta: puesta en marcha

Una sola vez, antes de la primera pantalla.

1. `ng new` (sin librería de UI) y `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`,
   `@capacitor/preferences` y `@capacitor/app` (preguntar antes de añadirlas).
2. Crea `src/styles/` con las carpetas de [styles.md](styles.md#árbol) y un `_index.scss` en cada una.
3. Monta `src/styles.scss` como dice [styles.md](styles.md#stylesscss).
4. En `app.config.ts`: `registerLocaleData(localeEs)` y `LOCALE_ID` `es-ES`.
5. En `index.html`, `viewport-fit=cover` y el tema de arranque: `data-theme` en `<html>` y los metadatos
   `color-scheme` y `theme-color`. Es el que se ve hasta que se cargan los datos; después, el servicio de
   `shared/theme/` pone el elegido en Ajustes.
6. `npx cap init` y `npx cap add android`.

## Qué no se hace

Son errores que ya han pasado en esta app.

| No se hace                                                        | Qué se hace                                                                    |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Dar un `.scss` a una página                                       | [Montarla con piezas](styles.md#dónde-va-cada-estilo)                          |
| Usar el `.scss` de otro componente                                | Sacar lo común a un `c-` o a un componente                                     |
| Volver a escribir una tarjeta, una fila o una insignia            | Usar su bloque `c-`, o añadirle un modificador                                 |
| Copiar tokens de sistema: `--home-space-4: var(--dn-sys-space-4)` | [Leer el de sistema directamente](styles.md#antes-de-crear-un-token-de-bloque) |
| Inventar un valor (`0.38`, `54rem`) o usar `rem`                  | [Usar la escala](styles.md#escalas), siempre en `px`                           |
| Escribir un hexadecimal en un componente                          | [Usar la función del color](styles.md#paleta-y-temas)                          |
| Dejar ficheros sueltos en la raíz de una feature o de `values/`   | [Ponerlos en su carpeta](arch.md#carpetas)                                     |
| Copiar una función o una lista, como la de los meses              | [Moverla](#receta-lógica-compartida) y usar la misma                           |
| Importar algo de la carpeta de una página                         | Moverlo a `components/`, `logic/` o `data/`                                    |
| Escribir reglas o cálculos dentro de `DataStore`                  | [Función pura en su dominio](#receta-una-mutación-de-datos)                    |
| Poner a un fichero el nombre de una librería                      | [Nombrarlo por su función](naming.md#la-regla-principal)                       |
| Explicar el código con comentarios                                | Buscar un nombre mejor. Si hace falta un porqué, va en la wiki                 |

## Lista de revisión

Pásala al acabar cada tarea. Se ejecuta desde la raíz del proyecto, en Linux o en Git Bash (en PowerShell no
funciona).

**Si una orden no escribe nada, está bien.** Si escribe algo, cada línea es un sitio que hay que arreglar. Las
excepciones permitidas ya están descartadas.

### Estilos

`rem`:

```bash
grep -rnE '[0-9]rem' src --include='*.scss' --include='*.ts' --include='*.html'
```

Medidas en `px` escritas a mano en un componente, un bloque, un layout o una global. Descarta el `1px` de `g--sr-only`;
la otra excepción son las medidas internas de un dibujo SVG:

```bash
grep -rnE '[1-9][0-9]*px' src/app src/styles/s0[456]_* --include='*.scss' | grep -vE '_g-typography\.scss:[0-9]+:[[:space:]]*(inline|block)-size: 1px !important;'
```

Hexadecimales fuera de `_variables.scss`. Descarta los tests, el arcoíris y el color inicial de `color-picker`, y el
`theme-color` de `index.html`:

```bash
grep -rnE '#[0-9a-fA-F]{3,8}([^0-9a-zA-Z_-]|$)' src --include='*.scss' --include='*.ts' --include='index.html' --exclude='_variables.scss' --exclude='*.spec.ts' | grep -vE 'color-picker\.scss:[0-9]+:[[:space:]]*#[0-9a-fA-F]{6},?[[:space:]]*$|color-picker\.ts:[0-9]+:.*DEFAULT_CUSTOM|index\.html:[0-9]+:.*theme-color'
```

Hexadecimales en el resto de los `.html`. Descarta los enlaces a un `id` (`href="#…"`):

```bash
grep -rnE '[=:(,]["[:space:]]*#[0-9a-fA-F]{3,8}([^0-9a-zA-Z_-]|$)' src/app --include='*.html' | grep -v 'href="#'
```

Tokens de bloque que copian uno de sistema:

```bash
grep -rnE -e '--[a-z-]+-(space|size|font-weight|line-height|radius|border-width|opacity|tint|scale|duration|layer|shadow)-([0-9]+|full|screen|regular|medium|semibold):' src --include='*.scss'
```

`.scss` de otro componente:

```bash
grep -rnE "styleUrl: *'\.\./" src/app --include='*.ts'
```

### Páginas y carpetas

`.scss` en `pages/`:

```bash
find src/app/features -path '*/pages/*' -name '*.scss'
```

`styleUrl`, `styles`, `style=""` o `selector` en una página. Mira todas las de `app.routes.ts`, estén donde estén:

```bash
grep -oE "features/[^']+" src/app/app.routes.ts | sed 's|.*|src/app/&.ts src/app/&.html|' | xargs grep -sHnE 'styleUrls?:|styles:|selector:|[[:space:]]style="'
```

Páginas fuera de `pages/`:

```bash
grep -nE "import\('\./features/" src/app/app.routes.ts | grep -v '/pages/'
```

Ficheros sueltos en la raíz de una feature, o carpetas que no son `pages/`, `components/` ni `logic/`:

```bash
find src/app/features -mindepth 2 -maxdepth 2 ! -name pages ! -name components ! -name logic
```

Ficheros sueltos en la raíz de `values/` o de `shared/`:

```bash
find src/app/data/values src/app/shared -maxdepth 1 -type f
```

### Comentarios

Las URL (`https://…`) no cuentan:

```bash
grep -rnE '(^|[[:space:];,{})])//|(^|[[:space:];,(){}])/\*|<!--' src --include='*.ts' --include='*.scss' --include='*.html'
```

### Imports

Salen de [la tabla de imports](arch.md#quién-puede-importar-a-quién).

`shared/` importa de una feature o de un dominio:

```bash
grep -rnE "'\.[^']*/(features|settings|categories|expenses)/" src/app/shared --include='*.ts'
```

`data/` importa interfaz. Descarta `icons.ts`:

```bash
grep -rnE "'\.[^']*/(features|shared)/" src/app/data --include='*.ts' | grep -v "/shared/icon/icons'"
```

`values/` importa algo que no es de `values/` ni `models.ts`:

```bash
grep -rnE "'\.[^']*/(settings|categories|expenses|storage|shared|features)/" src/app/data/values --include='*.ts'
```

Un fichero de las carpetas de `data/` importa `data-store.ts`:

```bash
grep -rnE "'\.\./[^']*data-store'" src/app/data --include='*.ts'
```

La interfaz importa `data/storage/`. Descarta los tests:

```bash
grep -rnE "'\.[^']*/storage/" src/app/features src/app/shared --include='*.ts' --exclude='*.spec.ts'
```

Alguien importa de una página. La primera descarta `app.routes.ts`; la segunda busca una página que importa de otra:

```bash
grep -rnE "'\.[^']*/pages/" src/app --include='*.ts' | grep -v '^src/app/app\.routes\.'
grep -rnE "'\.\./[a-z]" src/app/features --include='*.ts' | grep -E '^[^:]*/pages/'
```

`logic/` importa un componente:

```bash
grep -rnE "'\.[^']*/components/" src/app/features --include='*.ts' | grep -E '^[^:]*/logic/'
```

Angular dentro de `data/`, y `Preferences` en cualquier sitio. Las dos descartan `data-store.ts`, y la segunda, todos los
tests:

```bash
grep -rn "'@angular/" src/app/data --include='*.ts' | grep -v '^src/app/data/data-store\.'
grep -rn "'@capacitor/preferences'" src --include='*.ts' --exclude='*.spec.ts' | grep -v '^src/app/data/data-store\.ts:'
```

### A ojo

Esto no lo encuentra ninguna orden:

- [ ] No hay dos bloques, dos funciones ni dos listas que hagan lo mismo.
- [ ] Dos ficheros no se importan el uno al otro.
- [ ] Cada nombre dice para qué sirve algo.
- [ ] La pantalla se ve bien en claro y en oscuro.
- [ ] `npm run build` y `npx ng test --watch=false` pasan.
