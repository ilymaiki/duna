# Arquitectura

Reglas que cumple todo el código. Si una tarea necesita saltarse una, se pregunta antes.

Aquí está **qué carpetas hay, qué va en cada una y quién puede importar a quién**. Lo demás tiene su sitio:

- Estilos: [styles.md](styles.md).
- Nombres: [naming.md](naming.md).
- Pasos para crear cada pieza: [recipes.md](recipes.md).

Las pantallas nuevas y la navegación se deciden **a medida que se programa**. Cuando se decidan, se añaden aquí
con aprobación del usuario.

## Stack

| Área          | Tecnología                                        |
| ------------- | ------------------------------------------------- |
| Framework     | Angular, standalone, SASS                         |
| App móvil     | Capacitor (Android)                               |
| Datos         | `@capacitor/preferences`, un único JSON           |
| Tests         | Vitest (`ng test`)                                |

Sin Angular Material, Ionic ni otra librería de UI: todos los componentes son propios. La única excepción es
`@angular/cdk`, del que solo se usa `drag-drop` (no es una librería de UI). Las dependencias exactas están
en `package.json`. No se añade una dependencia sin preguntar.

## Idea central

- **Interfaz propia con HTML nativo.** Se usan los elementos del navegador (`<dialog>`,
  `<button>`, `<input inputmode="decimal">`…) antes que reinventarlos.
- **Un solo estado.** Un único servicio con signals, `DataStore`, carga el JSON al arrancar y lo guarda en cada
  cambio. Los componentes leen sus signals y llaman a sus métodos; no tocan `Preferences` directamente.
- **La lógica va fuera de los componentes**: cálculos (totales, porcentaje de límite, fechas, céntimos)
  en funciones puras, para poder probarlas. [Dónde va cada función](#dónde-va-cada-función) dice en qué carpeta.
- Móvil primero: `viewport-fit=cover`, `env(safe-area-inset-*)`, zonas táctiles de al menos 48px y el
  botón «atrás» de Android gestionado con `@capacitor/app`.

## Carpetas

```text
src/
├── index.html
├── main.ts
├── styles.scss              Entrada de los estilos globales.
├── styles/                  SASS global (ver styles.md).
└── app/
    ├── app.ts               Marco de la app (cabecera, página y pestañas) y botón «atrás» de Android.
    ├── app.html, app.scss
    ├── app.config.ts        Arranque: carga los datos, el tema y las transiciones entre páginas.
    ├── app.routes.ts        Rutas: qué página abre cada URL.
    ├── data/                Los datos y sus reglas. Nada de interfaz.
    │   ├── data-store.ts    `DataStore`: el estado, la carga y el guardado.
    │   ├── models.ts        Tipos del JSON y de los datos en memoria.
    │   ├── settings/        Cambios en los ajustes.
    │   ├── categories/      Categorías, accesos directos, límites y resumen del mes.
    │   ├── expenses/        Gastos.
    │   ├── storage/         Datos iniciales y conversión entre el JSON y la memoria.
    │   └── values/          Valores sueltos, sin gastos ni categorías.
    │       ├── money/       Importes y divisa.
    │       ├── dates/       Fechas, meses, periodos y sus textos.
    │       ├── color/       Colores.
    │       └── text/        Nombres, límites de caracteres e ids.
    ├── shared/              Interfaz que sirve en cualquier pantalla. Una carpeta por pieza.
    │   ├── app-header/, tab-bar/, modal-layout/              Marco de la app.
    │   ├── button/, field/, select/, switch/, date-picker/   Controles.
    │   ├── dialog/, icon/, category-color/                   Diálogo, iconos y pipe de color.
    │   ├── keyboard/                                         Saber si un campo abre el teclado.
    │   ├── pagination/, pager/, long-press/                  Listas por páginas y pulsación larga.
    │   └── theme/, reduce-motion/, go-back/, first-greeting/ Servicios.
    └── features/            Una carpeta por parte de la app.
        ├── home/            Inicio: saludo, resumen del mes y categorías fijadas.
        ├── categories/      Listado, archivadas, detalle y formulario.
        ├── expenses/        Detalle y formulario de gasto.
        ├── history/         Historial por días, semana, mes y año.
        ├── settings/        Ajustes.
        ├── welcome/         Bienvenida de la primera vez.
        └── not-found/       Error 404, para rutas o ids que no existen.
```

- Se crean carpetas cuando tienen contenido.
- Código en inglés: carpetas y ficheros en kebab-case, clases en PascalCase.
- Cada componente va en su propia carpeta `<name>/`.

### Dentro de una feature

Todas se ordenan igual. Cada una tiene solo las carpetas que necesita, y ningún fichero suelto en su raíz:

```text
features/<feature>/
├── pages/<page>/              Lo que abre app.routes.ts.
├── components/<component>/    Piezas de interfaz de la feature.
└── logic/                     Funciones y servicios que usan varias piezas de la feature.
```

- **Una página** es un componente que `app.routes.ts` carga con `loadComponent`. Nunca tiene `.scss`: ver
  [Dónde va cada estilo](styles.md#dónde-va-cada-estilo).
- **Un componente va en la feature de la que habla**, aunque lo usen otras. La fila de un gasto (`expense-row`) está
  en `expenses/`, y el historial la importa de ahí.
- **`shared/` no conoce gastos ni categorías.** Una pieza que recibe un `Expense` o una `Category` va en su feature.
  `category-color` sí puede estar en `shared/`, porque solo recibe un color.

## Quién puede importar a quién

| Quién importa            | Puede importar                                                              | Nunca                                  |
| ------------------------ | --------------------------------------------------------------------------- | -------------------------------------- |
| `app.*`                  | `data/`, `shared/` y `features/`. Las páginas, solo `app.routes.ts`         |                                        |
| `pages/` y `components/` | `data/` menos `storage/`, `shared/`, y `components/` y `logic/` de cualquier feature | Una página, suya o de otra feature |
| `logic/`                 | `data/` menos `storage/`, `shared/` y `logic/` de cualquier feature         | `pages/` ni `components/`              |
| `shared/`                | Otras piezas de `shared/`, `data-store.ts`, `models.ts` y `values/`         | `features/` ni los dominios de `data/` |
| `data-store.ts`          | Todo `data/` y `icons.ts`                                                   | `features/` ni el resto de `shared/`   |
| `data/<dominio>/` y `storage/` | `models.ts`, `values/`, otro dominio e `icons.ts`                     | `data-store.ts`, `features/` ni el resto de `shared/` |
| `values/`                | Otros ficheros de `values/` y los tipos de `models.ts`                      | Todo lo demás                          |
| `models.ts`              | Los tipos de `icons.ts`                                                     | Todo lo demás                          |

- Los **dominios** de `data/` son `settings/`, `categories/` y `expenses/`.
- **`icons.ts`** es `shared/icon/icons.ts`, y es la única excepción de `data/`. Es una lista sin nada de Angular, y
  `data/` la necesita para saber qué iconos puede tener una categoría.
- **Nadie importa la carpeta de una página**, tampoco las funciones que tiene al lado. Si otra pieza necesita una,
  la función se mueve según la tabla siguiente.
- Dos ficheros no se importan el uno al otro.
- Nadie importa `app.*`, salvo `main.ts`.
- `Preferences` solo se importa en `data-store.ts`. En `data/`, solo `data-store.ts` usa Angular.
- Los tests siguen la misma tabla, con dos permisos más: preparar datos con `data/storage/` e importar la
  librería que sustituyen.

_Por qué:_ las dependencias van en un solo sentido, `features/` → `shared/` → `data/`. Así se puede cambiar una
pantalla sin romper los datos ni las demás pantallas.

## Dónde va cada función

Busca la primera fila que encaje:

| Qué hace la función                                                     | Dónde va                      | Ejemplo                                      |
| ----------------------------------------------------------------------- | ----------------------------- | -------------------------------------------- |
| Lee o guarda los datos en el móvil                                      | `data/data-store.ts`          | `load`                                       |
| Crea los datos iniciales o convierte el JSON                            | `data/storage/`               | `parseStoredData`                            |
| Trata un importe, una fecha, un color o un texto, sin saber de qué es   | `data/values/<grupo>/`        | `formatMoney`, en `money/`                   |
| Cambia los datos, cumple una regla de la app o calcula algo de un dominio para varias features | `data/<dominio>/` | `limitFor`, en `categories/` |
| Sirve a la interfaz de cualquier pantalla                               | `shared/<pieza>/`             | `isDialogUrl`, en `dialog/`                  |
| Solo sirve a un componente o a una página                               | Junto a él, en su carpeta     | `validateExpenseForm`, junto a `expense-form` |
| Sirve a varias piezas de una feature                                    | `logic/` de la feature        | `groupCategories`, en `categories/`          |

- **Preparar los datos de un componente cuenta como servirle solo a él.** `buildBars` calcula las barras del gráfico:
  va junto a `bar-chart`, aunque la llame la página.
- **Una función empieza cerca y sube cuando hace falta.** Nace junto a su componente. Si la usa otra pieza de la
  feature, pasa a `logic/`. Si es un cálculo sobre los datos y lo usa otra feature, pasa a `data/<dominio>/`.
- Antes de escribir una función de fechas, importes o textos, mira si ya está en `values/`.
- `greeting.ts`, de `home`, es la excepción: solo lo usa la portada y va en `logic/`, porque además de las funciones
  guarda las frases de los saludos, que se editan a mano.

## Datos

- Un único objeto JSON con `version` para poder migrarlo.
- **`DataStore` no decide: guarda.** Cada cambio es una función pura de su dominio. Recibe los datos y devuelve los
  nuevos, o `null` si no son válidos. `DataStore` la llama, guarda en `Preferences` y después actualiza el signal.
- Una función pura no crea ids ni mira qué día es hoy: se le pasan. Así el test siempre da lo mismo.
- **Importes**: en el JSON, texto con dos decimales y punto (`"30.50"`), legible; en memoria, **céntimos
  (entero)**, nunca `float`. Se convierten al cargar y al guardar (funciones puras con test: formato
  estricto `^\d+\.\d{2}$`, sin redondeos con `float`). Se formatean para la interfaz solo al mostrarlos.
- Fechas como texto ISO (`2026-10-15`), meses como `2026-10`.
- Campos en inglés (`amount`, `categoryId`).
- Exportar e importar es volcar y leer ese mismo JSON, validándolo antes de sustituir los datos.

## Reglas comunes

- **Componentes:** standalone, `OnPush`, estado con signals, `input()` / `output()`, selector `dn-*`.
  Las páginas no llevan selector.
- **Tema:** claro, oscuro o «Sistema», que sigue al móvil. Se elige en Ajustes. Los colores salen de tokens, nunca a
  mano ([Paleta y temas](styles.md#paleta-y-temas)).
- **Idioma de la interfaz:** español. Divisa (€, £, $) solo visual, sin conversión.
- **Sin comentarios:** el código no lleva comentarios ni documentación (`//`, `/** */`, `<!-- -->`), ni
  en `.ts`, `.html` o `.scss`, ni en los tests. El usuario pregunta lo que no entienda.

## Tests

Hay tests de la **lógica** (funciones puras y servicio de datos). Otros tipos se añaden cuando hagan
falta. Cada test va junto al fichero que prueba y se ejecuta con `ng test`.
