# Arquitectura

Reglas que cumple todo el código. Si una tarea necesita saltarse una, se pregunta antes.

Este documento recoge la base y la estructura de carpetas. Las pantallas nuevas, las carpetas de cada
una y la navegación se fijan **a medida que se programa**; cuando se decidan, se añaden aquí con
aprobación del usuario.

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
  `<input type="date">`, `<input inputmode="decimal">`…) antes que reinventarlos.
- **Un solo estado.** Un servicio con signals carga el JSON al arrancar y lo guarda en cada cambio. Los
  componentes leen signals y llaman a métodos del servicio; no tocan `Preferences` directamente.
- **La lógica va fuera de los componentes**: cálculos (totales, porcentaje de límite, fechas, céntimos)
  en funciones puras, para poder probarlas.
- Móvil primero: `viewport-fit=cover`, `env(safe-area-inset-*)`, zonas táctiles de al menos 48px y el
  botón «atrás» de Android gestionado con `@capacitor/app`.

## Carpetas

```text
src/
├── index.html
├── main.ts
├── styles.scss          Entrada de los estilos globales.
├── styles/              SASS global (ver styles.md).
└── app/
    ├── app.ts / app.html / app.config.ts / app.routes.ts
    ├── data/            Modelos del JSON y servicio de almacenamiento.
    ├── shared/          Componentes `dn-*` reutilizables y servicios transversales.
    └── features/
        ├── home/            Página principal: saludo, resumen del mes y tarjetas de categoría.
        ├── welcome/         Bienvenida de la primera vez (nombre opcional) y sus guards.
        ├── settings/        Ajustes: nombre, divisa, animaciones y créditos.
        ├── categories/      Listado, detalle y formulario de categorías.
        ├── expenses/        Formulario de añadir gasto.
        └── not-found/       Página 404 para rutas o ids que no existen.
```

- Se crean carpetas cuando tienen contenido.
- Código en inglés: carpetas y ficheros en kebab-case, clases en PascalCase.
- Cada componente va en su propia carpeta `<name>/`.

## Datos

- Un único objeto JSON con `version` para poder migrarlo.
- **Importes**: en el JSON, texto con dos decimales y punto (`"30.50"`), legible; en memoria, **céntimos
  (entero)**, nunca `float`. Se convierten al cargar y al guardar (funciones puras con test: formato
  estricto `^\d+\.\d{2}$`, sin redondeos con `float`). Se formatean para la interfaz solo al mostrarlos.
- Fechas como texto ISO (`2026-10-15`), meses como `2026-10`.
- Campos en inglés (`amount`, `categoryId`).
- Exportar e importar es volcar y leer ese mismo JSON, validándolo antes de sustituir los datos.

## Reglas comunes

- **Componentes:** standalone, `OnPush`, estado con signals, `input()` / `output()`, selector `dn-*`.
  Las páginas no llevan selector.
- **Tema:** oscuro siempre. Los colores salen de tokens, nunca a mano.
- **Idioma de la interfaz:** español. Divisa (€, £, $) solo visual, sin conversión.
- **Sin comentarios:** el código no lleva comentarios ni documentación (`//`, `/** */`, `<!-- -->`), ni
  en `.ts`, `.html` o `.scss`, ni en los tests. El usuario pregunta lo que no entienda.

## Tests

Hay tests de la **lógica** (funciones puras y servicio de datos). Otros tipos se añaden cuando hagan
falta. Cada test va junto al fichero que prueba y se ejecuta con `ng test`.
