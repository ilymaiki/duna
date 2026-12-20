# Cómo se lee la wiki

## Orden de lectura

1. **`wiki/index.md`**: el catálogo. Cada página con una línea que dice qué contiene.
2. **`wiki/overview.md`**: qué es DUNA, el stack y las decisiones que afectan a todo.
3. **`schema/logic.md`**: la lógica de negocio (categorías, límites, gastos, historial, divisa). Léelo si
   la tarea toca cómo se comporta la app.
4. **`wiki/features/<feature>/index.md`**: una feature en una página (qué hace, pantallas, modelo de
   datos, «Decisiones»). Se crea cuando la feature existe.
5. **`wiki/features/<feature>/<pantalla>.md`**: el detalle de una pantalla, solo si la tarea la toca.

No leas la wiki entera. Baja solo hasta donde necesite la tarea. Antes de cambiar una feature, lee
entera su página (sobre todo «Decisiones»).

## Qué fuente manda

| Si no coinciden…  | Manda     | Y además                                                  |
| ----------------- | --------- | --------------------------------------------------------- |
| Código y wiki     | El código | Avisa y corrige la wiki (`schema/update.md`).             |
| Wiki y `raw/`     | La wiki   | La wiki recoge las decisiones actuales del proyecto.      |
| Código y `schema/`| `schema/` | El código está mal. Avisa al usuario antes de arreglarlo. |

Si algo no está en la wiki, búscalo en `schema/logic.md` y en el código. `raw/idea-deprecated.md` no se
lee: su lógica ya está en `schema/logic.md`. Solo se consulta para los gastos recurrentes (aplazados), y
varias cosas ya no valen (backend, cuentas, zona horaria del servidor). Si lo que encuentras sirve para
más tareas, ingrésalo en la wiki.

## Buscar sin abrir páginas

Cada página lleva en su frontmatter una `description` que dice qué contiene.

```bash
# Qué contiene cada página
grep -r "^description:" wiki/

# Últimos cambios de la wiki
grep "^## \[" wiki/log.md | head -10
```
