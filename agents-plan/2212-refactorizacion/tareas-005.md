---
description: Fase 5. values por temas, DataStore como fachada y lógica de límites y resúmenes en data.
---

# Fase 5 · Datos

Deja `data/` ordenada por dominios. No cambian el JSON guardado, la clave ni la interfaz pública de `DataStore`:
`data-store.spec.ts` tiene que pasar cambiando como mucho sus imports.

```text
src/app/data/
├── data-store.ts        Único servicio: estado, carga y guardado.
├── models.ts
├── settings/            settings.ts
├── categories/          categories.ts, shortcuts.ts, limits.ts, month-summary.ts
├── expenses/            expenses.ts
├── storage/             default-data.ts, stored-data.ts
└── values/
    ├── money/           amount.ts
    ├── dates/           date.ts, month.ts, period.ts, date-labels.ts
    ├── color/           color.ts
    └── text/            name.ts, id.ts
```

- [✅] Mover `data/values/` a las carpetas `money`, `dates`, `color` y `text`, con sus specs, y actualizar los
  imports. Solo mover.
- [✅] Unificar las fechas en `values/dates/`: una sola versión de `keyOf` y `startOf` (en `month.ts` y
  `period.ts`), de `daysInMonth` (también en `greeting.ts`), del día de la semana y de leer una fecha ISO.
- [✅] Crear `values/dates/date-labels.ts` con todos los textos de fecha y una sola lista de meses: reunir
  `expense-date`, `short-date-label`, `long-date-label`, `today-label`, `dayLabel` (`day-groups.ts`), `dayText`
  (`period-nav.ts`), `monthTitle` (`month-summary.ts`) y el de `date-picker.ts`. Cada función lleva un nombre que
  dice su formato. Los textos que salen no cambian: juntar los tests de todas antes de borrar los originales.
- [✅] Crear `categories/limits.ts` con `limitFor` (de `month.ts`), `setLimitForMonth` (de `categories.ts`),
  `limitStatus`, `limitPercent` y el tipo `LimitStatus`. Mover `home/month-summary.ts` a
  `categories/month-summary.ts`; lo que solo use home (`buildSegments` y `BarSegment`, si se confirma) se queda
  en home. Al acabar, ninguna feature importa `month-summary` de home.
- [✅] Convertir `DataStore` en fachada: cada cambio pasa a una función pura de su dominio que recibe los datos y
  devuelve los nuevos, o `null` si no son válidos. Los ids y la fecha de hoy se le pasan, no los crea ella.
  `cleanCategoryInput` y `CategoryInput` van a `categories.ts`. Todos los métodos guardan por un único camino:
  primero `Preferences` y luego el signal, como ahora. Añadir tests a las funciones nuevas.
- [✅] Comprobar la fase como dice [comprobacion.md](tareas/comprobacion.md) y guardarlo en `05-datos/`. Las
  capturas deben ser idénticas a las de la fase 4. Además: `values/` no importa nada de `features/`,
  `Preferences` solo aparece en `data-store.ts` y su spec, y un JSON guardado por la versión de partida se carga
  igual.
