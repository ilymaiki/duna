---
description: Fase 1 de Añadir gasto: funciones de fecha, reglas del gasto, validación de gastos al cargar el JSON y DataStore.addExpense, con tests.
---

# Fase 1 · Datos

Deja la capa de datos lista para crear gastos válidos, con todo probado. La interfaz no cambia todavía.
Rutas relativas a `src/app/`. Contexto y decisiones en [tareas.md](tareas.md).

- [✅] **Funciones de fecha en `data/values/date.ts`** (con `date.spec.ts` al lado).
  - Mover `isoDate(date: Date): string` (`'AAAA-MM-DD'` con hora local) desde
    `shared/app-header/today-label.ts` a `data/values/date.ts`, sin cambiar su comportamiento. Actualizar
    los imports (el header y `features/home/home.ts`; buscar con `grep -rn "isoDate" src/app`). Si
    `today-label.spec.ts` prueba `isoDate`, mover esos casos a `date.spec.ts`.
  - `isValidIsoDate(text: string): boolean`: `^\d{4}-\d{2}-\d{2}$` y que sea una fecha real (rechaza
    `2026-02-30`, `2026-13-01`, `2026-00-10`; acepta `2024-02-29` y rechaza `2026-02-29`). Sin `Date.parse`
    (interpreta UTC); construir con `new Date(y, m - 1, d)` y comprobar que año, mes y día coinciden.
  - `addDays(iso: string, days: number): string`: suma días a una fecha ISO en hora local (`'2026-03-01'`,
    `-1` → `'2026-02-28'`; `'2026-01-01'`, `-1` → `'2025-12-31'`). Sirve para «Ayer».
  - Hecho cuando: `npx ng test --watch=false` pasa con los casos límite (bisiesto, cambio de mes y de año) y
    `npm run build` compila.

- [✅] **Reglas del gasto en `data/expenses/expenses.ts`** (con `expenses.spec.ts`).
  - `export const MAX_DESCRIPTION_LENGTH = 200`.
  - `export interface ExpenseInput { categoryId: string; title: string; amountCents: number; date: string;
    description: string }`.
  - `cleanExpenseInput(input, categories, today): Omit<Expense, 'id'> | null`, siguiendo el patrón de
    `cleanCategoryInput` (`data-store.ts:95-112`; si conviene, puede quedarse como función exportada aquí y
    no en el store). Devuelve `null` si:
    - `categoryId` no es de una categoría existente **y activa** (`archived: false`);
    - `normalizeName(title)` es `null` (vacío o más de 30 caracteres);
    - `amountCents` no es un entero seguro mayor que 0;
    - `date` no pasa `isValidIsoDate` o es posterior a `today` (comparación de textos ISO);
    - la descripción recortada pasa de `MAX_DESCRIPTION_LENGTH` caracteres (contar con `Array.from`).
  - Devuelve el título normalizado y la descripción recortada; si queda vacía, **sin** la propiedad
    `description` (así no se escribe en el JSON).
  - Tests con `it.each` para cada regla, también los límites: importe 1 céntimo vale y 0 no; fecha igual a
    hoy vale y mañana no; título de 30 vale y de 31 no; descripción de 200 vale y de 201 no; categoría
    archivada no vale.
  - Hecho cuando: tests y build pasan.

- [✅] **Validación de gastos al cargar** en `data/storage/stored-data.ts` (`parseExpense`, 48-72, y donde se
  monta el resultado, ~141-145).
  - Además de lo actual, `parseExpense` rechaza: importe de 0 céntimos, `date` que no pase `isValidIsoDate` y
    título vacío tras recortar. **No** comprueba fecha futura ni longitudes.
  - Tras parsear categorías y gastos, rechazar el JSON (devolver `null`) si algún gasto tiene un
    `categoryId` que no está en `categories` (las archivadas valen).
  - Añadir casos a `stored-data.spec.ts` (fixture `valid`, ~línea 19): cada regla nueva rechaza el JSON, un
    gasto de una categoría archivada se acepta y un gasto con fecha futura se acepta.
  - Hecho cuando: tests y build pasan.

- [✅] **`DataStore.addExpense(input: ExpenseInput): Promise<string | null>`** en `data/data-store.ts`.
  - Mismo patrón que `createCategory`: sin datos o con `cleanExpenseInput(input, data.categories,
    isoDate(new Date()))` en `null`, devuelve `null` **sin escribir**. Si vale, `id = newId()`, añade el gasto
    al final de `expenses` y `await this.commit(next)`; devuelve el id. Si `commit` falla, el error se propaga
    y la signal no cambia.
  - Tests en `data-store.spec.ts`, en un `describe('addExpense')` con los helpers y la fecha congelada
    (2026-12-15) que ya hay:
    - crea y guarda: el gasto está en `store.data()?.expenses` con `amountCents`, y `savedData().expenses`
      lo trae con `amount: '30.50'` y sin `description` si estaba vacía;
    - con descripción, la guarda recortada;
    - entradas inválidas (`it.each`: categoría inexistente, archivada, título vacío, importe 0, fecha
      `2026-12-16`, fecha inválida, descripción de 201) → `null` y `Preferences.set` no se llama;
    - sin datos cargados → `null`;
    - fallo de escritura → rechaza y `store.data()` sigue siendo el mismo objeto.
  - Hecho cuando: tests y build pasan.

- [✅] **Comprobar la fase**: `npm run build` y `npx ng test --watch=false` pasan sin errores (el aviso de
  presupuesto de `home.scss` es conocido). `npm start` (o `ng serve`) y abrir la app: Inicio, Categorías y
  Ajustes se ven igual que antes y el header sigue mostrando la fecha de hoy.
