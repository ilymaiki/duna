---
name: do-plan-apply
description: Aplica un plan guardado en la carpeta de planes (entrada plans de agents.config.json), en DDMM-slug/ (o los antiguos AAAAMMDD-HHMMSS-slug/ y AAAA-MM-DD-slug/), sea de la clase que sea. Sin argumento busca el último plan (la hoja más reciente de la cadena de sources) y pregunta con AskUserQuestion si es ese, resumiéndolo en dos líneas con su título y su description; si no lo es, pide la ruta. Luego lee el plan entero y toda su cadena de planes anteriores, y lo ejecuta respetando su intención, lo descartado y lo que queda fuera de alcance. Si el plan tiene tareas con check (- [ ]), hace cada una pendiente en un subagente, sin reintentos, y la marca con ✅ si acaba bien o con ❌ si acaba mal; si alguna queda en ❌ (también si ya lo estaba al empezar) se para y no hace nada más. Si las tareas están repartidas en fases (tareas-001.md, tareas-002.md...), las aplica todas seguidas en orden, actualizando la wiki al acabar cada una. Usar cuando se pida aplicar, ejecutar o llevar a cabo un plan.
argument-hint: "[ruta del plan .md, carpeta del proyecto o slug]"
---

# /do-plan-apply [ruta]

Ejecuta un plan que se escribió antes, con `/do-plan` o con cualquier otro
skill. Los planes de un proyecto viven juntos en
`<plans>/DDMM-slug/` (o los antiguos `AAAAMMDD-HHMMSS-slug/` y `AAAA-MM-DD-slug/`), un fichero por plan (`diseno.md`,
`tareas.md`...), con anexos opcionales en subcarpetas (`diseno/`) y, si es
muy grande, partes con el mismo nombre, un guion y tres cifras (`tareas-001.md`,
`tareas-002.md`...), enlazadas desde el plan: un `.md` directamente en la
carpeta del proyecto es un plan (salvo las partes), y uno en una subcarpeta,
un anexo. Cada plan lleva en su cabecera YAML una `description` y, si parte de
otro, un `sources` que lo nombra (una entrada `- resource: <ruta>` por
fuente; con `/` inicial, la ruta parte de la raíz del repositorio).

`<plans>` y `<wiki>` son las entradas `plans` y `wiki` del `agents.config.json`
de la raíz del repositorio. Las da
`plans.py folders`.

Para buscar planes se usa el script de apoyo de `/do-plan`, desde la raíz del
repositorio (como en `/do-plan`):

```bash
python3 .claude/skills/do-plan/plans.py leaves [carpeta]
python3 .claude/skills/do-plan/plans.py chain <ruta-del-plan>
python3 .claude/skills/do-plan/plans.py folders
```

En Windows, si `python3` no existe, usa `py -3` con los mismos argumentos.

- `leaves`: los planes que ningún otro nombra en su `sources` (las **hojas**: el
  último plan de cada rama), del modificado más recientemente al más antiguo.
  Sin carpeta mira todo `<plans>`; con la carpeta de un proyecto, solo ese.
  Una línea por hoja: ruta, fecha, título (el primer `# ` del plan o, si no
  tiene, el nombre del fichero) y `description`, separados por
  tabuladores. Los anexos y las partes nunca salen.
- `chain`: el plan y todos sus antecesores siguiendo `sources`, del primero
  al pedido, con el mismo formato y cada plan seguido de sus partes; avisa de las rutas que no existen. Si un
  `sources` nombra un fichero que no es un plan (un anexo, una página de la
  wiki), sale también en la lista; las URLs no se siguen.
- `folders`: `<plans>` y `<wiki>`, separadas por un tabulador.

## 0. Comprobar el modelo

Los planes se aplican con Sonnet. Lo primero, antes de buscar el plan, mirar
el modelo con el que se está ejecutando (lo dice el prompt de sistema). Si
no es Sonnet, preguntar con **`AskUserQuestion`**, nombrando el modelo
actual:

> Estás usando `<modelo>` y los planes se aplican con Sonnet. ¿Sigo?

Opciones:
- «No, paro y cambio a Sonnet (Recomendado)»: parar sin hacer nada más y
  decir que se cambie con `/model sonnet` y se vuelva a lanzar
  `/do-plan-apply`.
- «Sí, seguir con `<modelo>`»: seguir con el paso 1.

Si ya es Sonnet, no se pregunta nada.

## 1. Elegir el plan

- **Con argumento**: es el plan a aplicar. Con argumento no se pregunta si es
  el plan: ya lo ha dicho el usuario.
  - Una ruta a un `.md`: ese es el plan.
  - Una carpeta de proyecto, su nombre (`20261122-174512-exportar-a-csv`)
    o solo su slug (`exportar-a-csv`), que se buscan en `<plans>/` (con el
    slug, la carpeta cuyo nombre acaba en `-exportar-a-csv`; si hay varias,
    preguntar cuál): el plan es su hoja (`plans.py leaves
    <carpeta>`). Si tiene varias, preguntar con `AskUserQuestion` cuál.
  - Si no existe, decirlo y pedir la ruta.
- **Sin argumento**: el último plan es la primera línea de `plans.py leaves`
  (la hoja modificada más recientemente). Si su proyecto tiene más hojas, se
  pregunta cuál en la misma pregunta, cada hoja como una opción.
  - Si no hay ningún plan, decirlo y pedir la ruta del plan en texto. Parar
    hasta que la dé.
  - Preguntar con **`AskUserQuestion`** si es ese. La pregunta lleva la ruta y
    **un resumen del plan en dos líneas**, sacado de su título y su
    `description`. Por ejemplo:

    > ¿Aplico el plan `<plans>/20261122-174512-exportar-a-csv/diseno.md`?
    > Diseño de la exportación a CSV: columnas, formato del fichero y botón
    > de descarga en el listado.

    Opciones:
    - «Sí, aplicar este plan (Recomendado)».
    - «No, es otro plan»: el usuario tendrá que indicar qué fichero.

    Si hay más hojas en otros proyectos, en la descripción de la opción «No» se
    pueden nombrar las dos o tres siguientes para orientar, pero no se ofrecen
    como opciones.
  - **Si responde «No»**, o escribe otra cosa en «Other»: si lo escrito es una
    ruta o un slug, ese es el plan; si no, pedir en texto la ruta del plan y
    esperar. Con la ruta nueva no se vuelve a preguntar si es ese.

## 2. Antes de empezar

- **Lo primero, buscar checks con ❌** en el plan y en sus partes (ver
  «Tareas con check»). Si hay alguno, **se para y no se hace nada más**: ni
  leer la cadena, ni aplicar nada, ni actualizar la documentación. Solo se
  dice qué tareas están en ❌ (fichero y texto) y que, para seguir, hay que
  arreglar lo que falla y volver a dejarlas como `- [ ]`.
- **Se aplica el plan que se pida, sea de la clase que sea**: saber si un plan
  se puede aplicar es cosa del usuario.
- **Leer la cadena entera**: `plans.py chain <plan>` y leer cada fichero de
  la lista, del primero al último, con los anexos que enlazan. Los anteriores dan
  el porqué y las restricciones (sus Decisiones, Descartado y Fuera de alcance
  siguen valiendo); si el plan tiene una sección «Discrepancias con los planes
  anteriores», manda lo que dice el plan sobre lo de los anteriores.
- Leer el plan **entero**, no solo los pasos. Lo que manda es la
  **Intención**: si un paso choca con la realidad (el fichero ya no es como
  dice el plan, la documentación ha cambiado), se decide pensando en el
  porqué del plan, no siguiendo la letra.
- Leer los ficheros y enlaces que cita el **Contexto** y comprobar que
  siguen como dice el plan. Si algo ha cambiado tanto que el plan ya no vale,
  decirlo y preguntar antes de seguir.
- **Checks ya empezados**: si el plan o sus partes tienen tareas en ✅ (o
  `x`), el plan se empezó a aplicar antes. Lo que está en ✅
  **no se vuelve a hacer**: se sigue por la primera tarea pendiente.
- **Dudas pendientes**: si el plan tiene alguna sin resolver, preguntarla antes
  de empezar (con `AskUserQuestion` si las respuestas son cerradas). No se
  resuelve suponiendo.

## 3. Aplicarlo

- Seguir el cuerpo del plan en su orden, con las **Decisiones** tomadas como
  ya acordadas: no se vuelven a preguntar.
- **Descartado**: no se hace nada de lo que hay ahí, aunque parezca buena
  idea por el camino.
- **Fuera de alcance**: no se toca, aunque esté al lado y sea fácil. Si se ve
  algo que convendría hacer, se apunta para el resumen final.
- Siguen valiendo todas las instrucciones del proyecto (`CLAUDE.md`
  y las que tenga el proyecto).
- Si aparece una decisión que el plan no prevé y que solo puede tomar el
  usuario, preguntarla; lo que tenga una respuesta obvia a la luz de la
  intención, se decide y se cuenta al final.
- El plan no se modifica, ni sus partes ni los anteriores de su cadena,
  salvo para marcar sus checks (ver «Tareas con check»).

### Tareas con check

Si el plan o sus partes tienen líneas `- [ ] ...`, cada una es una tarea. Lo
que hay entre los corchetes dice cómo está:

| Check | Estado |
|---|---|
| `- [ ]` | Pendiente. |
| `- [✅]` | Hecha. También `- [x]`, de planes anteriores a este formato. |
| `- [❌]` | Ha fallado. |

Las tareas se hacen en el orden en que aparecen (primero las del plan y luego
las de cada parte, de `001` en adelante), sin tocar las que están en ✅:

- **Cada tarea, siempre en un subagente** (`general-purpose`), una detrás de
  otra. Un subagente no ve esta conversación: su prompt lleva el texto de la
  tarea (con lo que tenga debajo sangrado y los anexos que enlace), la ruta del
  plan y la lista de la cadena (`plans.py chain <plan>`) para que lea la
  intención, las decisiones, lo descartado y lo fuera de alcance, las
  instrucciones del proyecto que le afecten, lo que hicieron las tareas
  anteriores si le hace falta, y que:
  - Haga solo esa tarea.
  - No toque los planes ni sus partes, ni marque checks, ni haga commits.
  - Devuelva si la ha terminado o no, qué ha hecho y, si no ha podido, por qué.
- **Al volver**, comprobar que la tarea está hecha (lo que dice que ha
  cambiado y, si la tarea dice cómo saberlo, eso). Si lo está, **su check pasa
  a `- [✅]`** en el plan o en su parte, antes de pasar a la siguiente.
- **Si falla** (no la ha terminado, o la comprobación no pasa), **su check
  pasa a `- [❌]` y se para: no se reintenta ni se hace nada más**, ni las
  tareas siguientes ni la documentación (paso 4). Solo se cuenta qué tarea ha
  fallado y qué falla. Las que están en ✅ se quedan así.
- Si una tarea choca con la realidad o con la intención del plan, o aparece una
  decisión que solo puede tomar el usuario, se le pregunta antes de lanzarla,
  como en el resto del plan.

Si el plan no tiene checks, se aplica como hasta ahora, sin subagentes
obligatorios.

### Fases

Si los checks están en las partes del plan (`tareas-001.md`, `tareas-002.md`...),
cada parte es una **fase**. Se aplican todas en la misma ejecución, en el orden
de su número y sin preguntar entre una y otra. Por cada fase:

1. Hacer sus tareas pendientes, como dice «Tareas con check».
2. Con todas en ✅, **actualizar la documentación de esa fase** (paso 4) antes
   de empezar la siguiente.

Una tarea en ❌ para todo: ni el resto de la fase, ni su documentación, ni las
fases siguientes.

Al retomar un plan empezado, las fases con todo en ✅ no se repiten. Si a la
última de ellas le falta la documentación (la sesión se cortó antes), se
actualiza antes de seguir.

## 4. Actualizar la documentación

Es el último paso de aplicar un plan, siempre, aunque el plan no lo pida: la
documentación del proyecto (`<wiki>/`) solo se actualiza aquí, en el mismo cambio
que modifica el proyecto, porque cuenta cómo es ahora. Mientras se planificaba
no se tocó.

**Si el proyecto no tiene `<wiki>/`, este paso no se hace**: se dice
en el resumen final y se pasa al 5.

La actualiza **un solo subagente**, que hace toda la wiki: páginas de
pantalla, `index.md` de las features (con sus decisiones), `overview.md` si cambia algo
global, `wiki/index.md` y `wiki/log.md`.

### Antes de lanzarlo

- **Qué se ha hecho de verdad**: resumir lo aplicado y en qué se ha hecho
  distinto del plan (con `git diff` delante). El subagente no ha visto esta
  conversación: el resumen le dice dónde mirar y por qué se hizo así, y el
  código se lo lee él.
- **Las decisiones que han salido al aplicar** y hay que recordar, que no
  están en ningún plan.

### Qué se le dice

Un subagente no ve esta conversación: su prompt lleva todo lo que necesita.

- La lista de planes de la cadena (`plans.py chain <plan>`), del primero al
  último, para que los lea enteros con sus anexos, y la sección
  «Documentación» del plan aplicado como punto de partida.
- El resumen de lo hecho, las desviaciones y las decisiones nuevas.
- Que lea antes `schema/read.md` para encontrar las páginas afectadas, y
  `schema/update.md` para escribirlas, y los siga. Se le dan ya resueltas las
  rutas de las dos (en la carpeta del proyecto donde está `CLAUDE.md`).
- **Que lea el código tal como ha quedado** (y el `git diff` de lo aplicado):
  es la fuente de lo que escribe. Se escribe lo que se ha hecho, no lo que
  decía el plan; los planes dan el porqué y el resumen dice dónde mirar.
- Que haga lo que dice «Tras un cambio de código» de `schema/update.md`, y
  antes de escribir ningún fichero decida **qué páginas** hay que crear,
  cambiar o borrar. Se miran también las candidatas a decisión y lo Descartado de toda la cadena para la sección
  «Decisiones» de cada feature. Al final, `wiki/index.md` y `wiki/log.md`.
- **Sin enlaces ni menciones a `<plans>/`**.
- Que no toque el código ni los planes. Si ve que hay que cambiar algo fuera de
  la wiki, lo dice en su respuesta.
- Que si no hay nada que cambiar, no toque nada y lo diga.
- Que devuelva qué páginas ha creado, cambiado o borrado, qué ha cambiado en
  cada una y qué decisiones son nuevas, se han reescrito o se han quitado.

### Al volver

Hacer lo que el subagente haya dicho que había que cambiar fuera de la wiki, y
repasar el `git diff` de `<wiki>/` entero: que las páginas no se contradigan
entre sí ni con el código, y pasar la lista de «Al revisar» de
`schema/update.md`. Que no haya menciones a `<plans>/`.

**Si el plan tiene fases o se aplica por partes** (varias sesiones o commits),
cada una actualiza así la documentación de lo que deja hecho: no se espera al
final. Con fases, un subagente por fase, al que se le dice cuál se ha aplicado
y que no documente lo de las siguientes.
Si el subagente no ha cambiado nada, se dice en el resumen.

## 5. Al terminar

Resumen breve:

- Qué se ha hecho, paso por paso del plan, y lo que se haya cambiado.
- Qué páginas de la documentación se han actualizado y qué ADR son nuevos o se
  han reescrito.
- Lo que no se ha podido hacer o se ha hecho distinto del plan, y por qué. Si
  el plan tiene checks, cuántas tareas han acabado en ✅ y cuáles quedan
  pendientes; con fases, cuáles han quedado terminadas.
- Lo que se haya visto fuera de alcance que convendría hacer otro día.
- Si se han cambiado muchas cosas, sugerir commit.
