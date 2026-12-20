---
name: do-create-issue
description: Redacta y crea una issue de GitHub de DUNA con el flujo de schema/git (issue-create), con la etiqueta feature o bug, y la deja en la columna Todo del tablero «issues» del proyecto. Usar cuando se pida crear, abrir o dar de alta una issue.
argument-hint: "[qué hay que hacer o qué falla]"
---

# /do-create-issue [texto]

Crea **una** issue en el repositorio de DUNA (`ilymaiki/duna`) a partir de lo que pide el usuario. Va al Project
«issues» del mismo dueño, en la columna Todo. La etiqueta `feature` se publica en GitHub como `enhancement`.

## Pasos

1. **Entender.** Si el texto no basta para saber qué hay que hacer, lee lo justo de la wiki
   ([schema/read.md](../../../schema/read.md)): el `index.md` de la feature afectada. Si sigue sin estar claro,
   pregunta antes de redactar.
2. **Redactar**, en español:
   - **Título**: corto, en imperativo, sin punto final: «Añadir formulario de gasto». Es lo que identifica la
     issue en el tablero y en los commits `feat(#N):…`.
   - **Descripción**: qué hay que hacer y por qué, la feature afectada y, si se sabe, las pantallas. Para un
     `bug`: qué pasa, qué debería pasar y cómo reproducirlo.
   - **Etiqueta**: `bug` si arregla algo que no funciona; `feature` en cualquier otro caso.
3. **Confirmar con `AskUserQuestion`.** Aunque el usuario solo dé una idea corta, el agente redacta él solo la
   descripción completa (qué hay que hacer, por qué, pasos comprobables). Luego escribe el título, la etiqueta y
   la descripción **como texto en su mensaje** (el cuadro de `AskUserQuestion` no admite `preview`) y, justo
   después, lanza la pregunta «¿Creo esta issue en GitHub (repositorio público)?», con estas opciones:
   - «Sí, crear (Recomendado)»: sigue al paso 4.
   - «No, cambiar algo»: el usuario dice qué cambiar (título, etiqueta, descripción); se rehace el borrador y se
     vuelve a preguntar.
   - «No, cancelar»: no se crea nada.

   Solo un «Sí, crear» publica la issue. Un «vale» a otra cosa no cuenta.
4. **Crear**, desde la raíz del repositorio, con los valores como argumentos literales:

   ```bash
   node schema/git/scripts/dev-flow.mjs issue-create "título" "descripción" feature
   ```

   (Equivale a `git issue-create …` si los alias de [schema/git/aliases.gitconfig](../../../schema/git/aliases.gitconfig)
   están activados.)
5. **Informar** con la salida del script: el número de la issue. Recuerda que se empieza con
   `git issue-start N` y se cierra con `git issue-finish N`. Si el script falla, comunica su salida tal cual y
   no lo reintentes con otros datos.

No inicies la issue ni toques ramas: eso lo decide el usuario ([schema/git/git.md](../../../schema/git/git.md)).
