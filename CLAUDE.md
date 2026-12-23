# CLAUDE.md — DUNA

**DUNA** es una app móvil (solo Android) para registrar los gastos del mes por categorías, con límites
mensuales e historial. Uso personal, proyecto open-source y de aprendizaje. Todo se guarda en el móvil:
no hay backend ni cuentas.

Este repositorio es la app entera: el código está en `src/app/` (aún por crear).

## Stack

| Área          | Tecnología                                                          |
| ------------- | ------------------------------------------------------------------- |
| Framework     | Angular (TypeScript, SASS). **Sin Angular Material ni Ionic.**       |
| App móvil     | Capacitor: empaqueta la web como APK de Android                      |
| Almacenamiento| `@capacitor/preferences`: un único JSON local                        |
| Tests         | Vitest (`ng test`), solo para lógica                                 |

Las dependencias exactas están en `package.json`. No se añade una dependencia sin preguntar.

## Decisiones de producto

- Dos temas, claro y oscuro, más «Sistema» (el del móvil). Se elige en Ajustes.
- Importes: en el JSON, **texto con dos decimales y punto** (`"30.50"`), legible y sin `float`; en memoria,
  **céntimos (entero)**. Se convierten al cargar y al guardar. Nunca `float`.
- Campos del JSON y código, en inglés. Interfaz en español.
- «Hoy» y la zona horaria son los del móvil.
- Se puede exportar e importar el JSON como copia de seguridad.
- Los gastos recurrentes están **aplazados** hasta el final, cuando la app esté terminada. No se
  implementan ni se incluyen en el modelo de datos sin que el usuario lo diga.
- No hay versiones ni alcance cerrado: se programa por pasos y se adapta sobre la marcha.

## Las tres capas

| Carpeta   | Qué es                                                     | Quién la escribe                 |
| --------- | ---------------------------------------------------------- | -------------------------------- |
| `raw/`    | Fuentes originales del proyecto. **Inmutables.**           | Nadie. Solo se leen.             |
| `schema/` | Reglas: cómo leer y escribir la wiki, git, arquitectura.   | El usuario. El agente propone.   |
| `wiki/`   | Conocimiento generado: qué hace la app y por qué.          | El agente, siguiendo `schema/`.  |

`raw/` está en `.gitignore`: son fuentes privadas y no se publican. `schema/`, `wiki/`, `agents-plan/` y `.claude/` sí se publican.

`raw/idea-deprecated.md` es la primera versión de la idea (con backend y cuentas). Nunca se borra ni se
edita. Lo que manda hoy es la wiki.

## Entorno

- Agente: Claude Code. Sistema: Windows 11.
- Skills en `.claude/skills`: `do-create-issue`, `do-plan` (planes con Opus, en `agents-plan/`),
  `do-plan-apply` (los aplica con Sonnet) y `do-program`. Las carpetas de planes y de wiki salen de
  `agents.config.json`.
- Python en Windows: `py -3` (`python3` no existe). Las skills ya lo tienen en cuenta.
- Issues en el Project «issues» de GitHub (`ilymaiki/duna`), con los alias de `schema/git/git.md`.
- Móvil Android físico para probar; sin emulador por ahora.

## Antes de cualquier tarea

1. Lee [schema/read.md](schema/read.md) y sigue sus pasos para encontrar lo que necesitas.
2. Si la tarea crea o cambia código, sigue [schema/git/workflow.md](schema/git/workflow.md).
3. Si la tarea escribe en la wiki, sigue [schema/update.md](schema/update.md).
4. Si la tarea toca git, sigue [schema/git/git.md](schema/git/git.md).

## Reglas que nunca se saltan

- Ramas: solo `main` y `develop`. Se trabaja en `develop`. `main` solo recibe versiones buenas desde
  `develop`, y solo cuando el usuario lo pida. Si no estás en `develop`, avisa antes de editar.
- Commits y push **solo cuando el usuario lo pide**, con `git flow-commit` (ver `schema/git/git.md`).
  `main` solo cambia con `git flow-publish`.
- No modifiques nada de `raw/`.
- No modifiques `schema/` sin que el usuario lo apruebe: propón el cambio y espera.
- Todo el código cumple `schema/frontend/`. Si una tarea lo contradice, avisa antes de hacerla.
- La wiki la escribe el agente, a medida que se avanza.
- Código y commits en inglés; documentación y conversación en español.
