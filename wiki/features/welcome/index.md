---
description: "Bienvenida: pantalla completa que se ve la primera vez que se abre la app, con el nombre opcional («Empezar» o «Saltar»), y los guards que la muestran o la saltan."
---

# Bienvenida

Pantalla `/welcome`, en `src/app/features/welcome/` (la página en `pages/welcome/`). Sale la primera vez que se abre la app (recién
instalada, o con un JSON en el que `settings.welcomed` es `false`). Ofrece poner un nombre **opcional**
para el saludo de la [página principal](../home/index.md#saludo); se cambia o se quita en
[Ajustes](../settings/index.md).

## Qué muestra

Pantalla completa, **sin header ni barra inferior** (el shell la pinta en modo `full`), centrada y con
fondo plano (`l-page--center`; sin componentes ni estilos propios):

- Logo provisional en un cuadrado con fondo de superficie destacada (`c-icon-badge--featured`), «DUNA» en Roboto Serif y
  «Tus gastos del mes, bajo control.» (una línea).
- «¿Cómo te llamas?» con un campo `dnField` (`autocomplete="given-name"`, máximo `MAX_PERSON_NAME_LENGTH`) y la
  ayuda «Opcional. DUNA lo usará para saludarte.» (una línea).
- Botón «Empezar» (`dnButton` principal) y debajo «Saltar» (`variant="text"`).

| Botón     | Qué guarda                                     | Desactivado si…                                        |
| --------- | ---------------------------------------------- | ------------------------------------------------------ |
| «Empezar» | El nombre escrito (vacío vale: sin nombre)     | El nombre no vale (`normalizeOptionalName`) o guarda   |
| «Saltar»  | Sin nombre, aunque haya algo escrito           | Está guardando                                         |

Los dos llaman a `DataStore.completeWelcome()` y navegan a `/` con `replaceUrl`, para que «atrás» no vuelva
a la bienvenida. La salida lleva una transición propia, más lenta (ver
[página principal](../home/index.md#transiciones-entre-pantallas)). Si falla la escritura: «No se ha podido
guardar. Inténtalo otra vez.» (`role="alert"`) y se queda en la pantalla.

## Guards

En `logic/welcome-guards.ts`. `needsWelcome(status, data)` (función pura, con test) es `true` solo con
`status === 'ready'` y `settings.welcomed === false`. No depende del nombre.

| Guard               | Dónde                                               | Si `needsWelcome`     | Si no          |
| ------------------- | --------------------------------------------------- | --------------------- | -------------- |
| `requireWelcome`    | `canActivateChild` de la ruta padre de las pestañas | Redirige a `/welcome` | Deja pasar     |
| `onlyBeforeWelcome` | `canActivate` de `/welcome`                         | Deja pasar            | Redirige a `/` |

La navegación inicial espera a la carga de datos (`provideAppInitializer`), así que los guards ya ven el
estado real. Con datos ilegibles (`error`) nunca se muestra la bienvenida: no hay nada que pueda
sobrescribir el JSON.

## Botón atrás de Android

En `/welcome` cierra la app (no navega a `/`, que devolvería a la bienvenida).

## Decisiones

- **2026-12-19** · El nombre es opcional: «Saltar» entra sin nombre, y el paso por la bienvenida se guarda en `settings.welcomed`.
  *Por qué:* lo pidió el usuario; el saludo ya funciona sin nombre. Antes la bienvenida salía mientras el nombre estuviera vacío, lo que obligaba a ponerlo.
- **2026-12-19** · La bienvenida va por la ruta `/welcome` con guards, no como diálogo encima de Inicio.
  *Por qué:* así ocupa toda la pantalla sin header ni barra y el botón atrás se gestiona como el resto.
- **2026-12-19** · Los textos de la bienvenida caben en una línea y hablan de «DUNA», no en primera persona.
  *Por qué:* «Lo usaré para saludarte» sonaba a que quien preguntaba era el autor.

## Pendiente

- Logo definitivo (hoy usa el icono provisional `logo`).
