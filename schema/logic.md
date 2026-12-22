# Lógica de DUNA

Reglas de negocio de la app, trasladadas desde `raw/idea-deprecated.md` y adaptadas a la versión móvil
local (`raw/idea.md`). Aquí está **lo que la app hace**; el stack y el código están en `schema/frontend/`.
Esto es el destino: aún no hay código que lo cumpla.

Cambios respecto a la idea original, que ya están aplicados en este fichero:

- No hay cuentas ni servidor. El móvil es el único usuario.
- «Hoy» y la zona horaria son los del móvil. La app valida las fechas.
- Importes: en el JSON, texto con dos decimales y punto (`"30.50"`); en memoria, céntimos (entero). Nunca `float`.
- Sin ampliación económica (freemium, donaciones).
- Gastos recurrentes aplazados (ver el final).

---

## Conceptos

- **Mes natural**: del día 1 al último día del mes. Se identifica como `AAAA-MM`.
- **Activa**: la categoría sale en la pantalla principal. **Archivada**: no sale, pero conserva sus gastos.
- Los filtros por mes, los totales y los porcentajes se calculan en TypeScript sobre el JSON local.

---

## Categorías

Cada categoría tiene nombre (máximo 12 caracteres) y una descripción de su uso (máximo 50).

Predefinidas (la descripción por defecto la escribe el autor):

| Categoría     | Ejemplos                                                                  |
| ------------- | ------------------------------------------------------------------------- |
| Piso          | Alquiler, luz, agua e internet.                                           |
| Supermercado  | Súper, limpieza y hogar.                                                  |
| Transporte    | MetroValencia, Renfe…                                                     |
| Ocio          | Caprichos, comidas fuera, fiesta…                                         |
| Esporádicos   | Imprevistos y cosas sueltas.                                              |

### Predefinidas

- Borrar: **no**. Se pueden archivar.
- Descripción: la de por defecto.

### Personalizadas (las crea el usuario)

- Crear, renombrar y archivar: sí.
- Borrar: sí, solo si no contiene datos (gastos).
- Descripción: opcional, escrita y editable por el usuario.
- Si tiene datos y se archiva: no sale en el formulario de gasto, pero sus gastos siguen en el historial.

### Archivadas

- Cualquier categoría archivada se puede desarchivar.
- No se puede crear una categoría nueva con el nombre de una archivada.
- No aparece en la pantalla principal, ni su límite ni su porcentaje. Sus gastos y el límite de cada mes se
  conservan y se ven en el Historial.

### Renombrar

El nombre de la categoría es global: al renombrarla, el Historial muestra el nombre nuevo en todos los meses.

---

## Límites

Tope de gasto mensual por categoría.

- **Opcional**: una categoría puede no tener límite.
- Si el gasto del mes supera el límite, se muestra en rojo.
- Se muestra también el porcentaje gastado (límite 100 €, gastados 90 € → 90 %).
- **Herencia**: el límite de un mes pasa automáticamente al mes siguiente, y después se puede modificar.
  Si el usuario no abre la app en todo el mes, se hereda igualmente: depende del mes, no de que se abra.
- **Cambiar el límite a mitad de mes** afecta al mes actual, no a los anteriores.
- **El límite es por mes** (`categoryId` + `month`) y se conserva en el Historial tal como estaba ese
  mes: si en octubre era 100 € y en noviembre 150 €, el Historial de octubre muestra 100 €. No se edita
  desde el Historial.

---

## Gastos

Un gasto pertenece a una categoría y tiene:

| Campo        | Obligatorio | Regla                                              |
| ------------ | ----------- | -------------------------------------------------- |
| Título       | Sí          | Ej. «Mercadona». Máximo 25 caracteres.             |
| Importe      | Sí          | Mayor que 0, máximo dos decimales. En el JSON es texto `"30.50"`. |
| Fecha        | Sí          | No puede ser posterior a hoy (fecha del móvil).    |
| Descripción  | No          | Ej. «Compra general de la semana». Máximo 50 caracteres. |

Reglas:

- Los gastos del mes actual y los del historial se pueden **editar y borrar**.
- Si se edita la fecha, el gasto **pasa al mes de la nueva fecha**.
- No se pueden añadir ni editar gastos con fecha posterior a hoy.
- Borrar un gasto resta su importe del total gastado de su mes.

### Flujo de añadir un gasto

1. El usuario entra en una categoría (ej. «Supermercado») y pulsa «Añadir gasto».
2. Se abre un desplegable con título, importe, fecha y descripción.
3. Al pulsar «Confirmar gasto», se guarda, se suma al total del mes y el desplegable se cierra, volviendo
   a la pantalla principal.

---

## Historial

- Cada mes muestra solo sus gastos. En «Historial» se consultan los meses anteriores y todos sus gastos.
- Se pueden **modificar y borrar** gastos del historial. Antes de hacerlo se muestra un aviso, porque los
  totales históricos cambian.
- Los límites de cada mes se conservan tal como eran (ver Límites).
- Una categoría archivada sigue apareciendo en los meses donde tiene gastos.

---

## Divisa

- Tres disponibles: euro (€), libra (£) y dólar ($).
- Se puede cambiar en cualquier momento.
- **Solo cambia el símbolo**: no hay conversión de importes.

---

## Datos

Un único JSON local (`@capacitor/preferences`), con exportar e importar como copia de seguridad. Se carga al
abrir la app y se guarda cada vez que algo cambia. Estructura orientativa (puede cambiar al programar):

```json
{
  "version": 1,
  "settings": { "currency": "EUR" },
  "categories": [
    { "id": "housing", "name": "Piso", "description": "...", "predefined": true, "archived": false }
  ],
  "expenses": [
    { "id": "e1", "categoryId": "groceries", "title": "Mercadona", "amount": "30.50", "date": "2026-10-15", "description": "Compra general de la semana" }
  ],
  "limits": [
    { "categoryId": "groceries", "month": "2026-10", "amount": "100.00" }
  ]
}
```

`version` sirve para migrar el formato si cambia.

---

## Gastos recurrentes (aplazados)

**No se implementan ni se incluyen en el modelo de datos** hasta que el usuario lo diga, cuando el resto de
la app esté terminado. Si se retoman, sin servidor tendrían que generarse **al abrir la app**, recorriendo
los meses pendientes. Las reglas de la idea original que habría que resolver están en
`raw/idea-deprecated.md` (sección «Gasto recurrente»): día inexistente en el mes, pausar y reactivar,
archivar una categoría con recurrentes, y borrar una categoría con recurrentes.
