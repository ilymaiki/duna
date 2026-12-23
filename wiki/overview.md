---
description: "Qué es DUNA y su stack; las reglas que afectan a todo el código están en schema/frontend."
---

# DUNA

App móvil (solo Android) para registrar los gastos del mes por categorías, con límites mensuales e
historial. Uso personal, open-source. Todo se guarda en el móvil: no hay backend ni cuentas.

La idea original, con backend, está en `raw/idea-deprecated.md`; los cambios, en `raw/idea.md`.

## Stack

- Angular (TypeScript, SASS), sin Angular Material ni Ionic. Componentes propios `dn-*`.
- Capacitor para generar el APK. Release en GitHub. Para probarla en el móvil, ver [Probar en el móvil](#probar-en-el-móvil).
- `@capacitor/preferences`: un único JSON local, con exportar e importar como copia de seguridad.
- `@angular/cdk`, solo `drag-drop` (reordenar los accesos directos de Inicio). No es una librería de UI.
- Tests con Vitest, solo de lógica.

Las reglas globales (importes como texto en el JSON y céntimos en memoria, campos en inglés, temas claro y oscuro, estilos) están en `schema/frontend/`. Las
decisiones de cada parte van en la sección «Decisiones» de su feature.

## Probar en el móvil

Por USB, con recarga en vivo, igual en Linux y en Windows. Los scripts están en `scripts/`.

| Orden | Qué hace |
| ----- | -------- |
| `npm run android` | Comprueba el móvil, arranca `ng serve` en segundo plano (o reutiliza el de DUNA que ya esté en el 4200), compila, instala y abre la app |
| `npm run android:stop` | Cierra la app del móvil y el servidor. Si el puerto 4200 lo usa otro programa, avisa y no lo cierra |

- La app instalada carga la web desde el PC (`adb reverse` del 4200): sin cable o sin servidor no funciona.
- Con varios móviles: `npm run android -- --target <id>`.
- Sin Android SDK, pero con `adb` y un APK de depuración ya compilado, instala ese APK. Los cambios de la web se ven
  igual; los de `android/` o de plugins de Capacitor, no.
- La salida del servidor queda en `temp/android/server.log`.
- No se usa `cap run --url`: no termina nunca y, al cerrarse, borra `network_security_config.xml`. La dirección del
  servidor se pasa a `capacitor.config.ts` con la variable `DUNA_DEV_SERVER`, que solo pone el script.

## Pendiente

- Pantallas y navegación: empezadas con la [página principal](features/home/index.md) (con accesos directos editables), una sola pantalla con header fijo (logo, «DUNA» y fecha de hoy), saludo con el nombre del usuario, la barra inferior de pestañas (Inicio, Categorías, «+», Historial, Ajustes) y una página 404 («no encontrada») para las rutas desconocidas. Hay [bienvenida](features/welcome/index.md) que pide el nombre la primera vez y la base de [Ajustes](features/settings/index.md). [Categorías](features/categories/index.md) tiene listado, detalle (con archivar, desarchivar y borrar) y formulario de crear y editar, y se llega desde los accesos directos de Inicio. [Gastos](features/expenses/index.md) tiene «Añadir gasto» (modal desde el «+» y desde el detalle de categoría, con selector de categoría y calendario propios). El [Historial](features/history/index.md) tiene las vistas Días, Semana, Mes y Año (gráfico de barras propio, reparto por categorías y gastos del periodo) con filtro por categoría. Falta el resto de Ajustes. La estructura de carpetas está en `schema/frontend/arch.md`.
- Gastos recurrentes: aplazados hasta que la app esté terminada.
- Qué partes de `raw/idea-deprecated.md` se mantienen tal cual (categorías, límites, historial, divisa).
