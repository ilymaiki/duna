---
description: Fase 1. Reglas nuevas de schema/frontend, documento genérico y punto de partida para comparar.
---

# Fase 1 · Schema

Deja escritas las reglas que siguen las demás fases, y guardado cómo se ve la app antes de tocarla. No cambia
código.

- [✅] Preparar el punto de partida según [comprobacion.md](tareas/comprobacion.md): carpetas, herramientas, datos
  de ejemplo, capturas de todas las pantallas en los dos temas y salida de build y tests en `00-partida/`. Está
  hecho si dos pasadas seguidas de capturas salen idénticas.
- [✅] Reescribir `schema/frontend/styles.md` con las decisiones del plan. Tiene que incluir:
  - **«Dónde va cada estilo»**, lo primero y bien visible, como tabla de decisión: valor → `s01`; librería de
    terceros → `s02`; token, reset, fuente o animación global → `s03`; bloque sin componente Angular → `s04`;
    colocación → `s05`; una sola propiedad → `s06`; componente Angular reutilizable → su `.scss`; **página →
    nunca `.scss`**. Con un ejemplo correcto y otro incorrecto.
  - Qué hacer cuando una página necesita algo propio: primero `c-`, `l-` y `g--`; si no basta, un componente en
    `components/` de su feature.
  - Las escalas (de [escalas.md](tareas/escalas.md)), la regla «número × paso», px siempre, nunca `rem`, y qué
    valores no son del sistema.
  - Paleta y temas: gamas, tonos 1-9, `$colors-white` y `$colors-dark`; un componente usa la función, nunca la
    gama ni un hexadecimal.
  - El orden de las secciones de `_variables.scss` y de `_motion.scss`.
  - «Antes de crear un token de bloque»: solo si el valor cambia con un modificador, se personaliza desde fuera
    o da nombre a un uso. No se copian tokens de sistema uno a uno, como hacía `home.scss`.
  - Se mantienen BEM, tokens, estado privado, layouts, globales, breakpoints y recetas, con los nombres nuevos.
  - Sin «oscuro siempre». En qué se aparta de logongas: escalas extra y `space` único.
- [✅] Reescribir `schema/frontend/arch.md`: árbol real (hoy falta `history/`), `pages/`, `components/` y
  `logic/` por feature, dominios de `data/` y grupos de `values/`. Añadir una tabla de quién puede importar a
  quién (`shared/` no importa de `features/`; una feature usa componentes y lógica de otra, nunca sus páginas) y
  otra de «dónde va cada función». Corregir el tema y mantener el resto de reglas.
- [✅] Escribir `schema/frontend/naming.md`, hoy vacío: ficheros, clases, selectores, funciones puras, signals,
  tokens, clases BEM, mapas SASS y tests. Sacarlo de lo que ya hace el código y de este plan, sin inventar
  convenciones nuevas. Incluir que un nombre dice su función y no su contenido ni la librería de la que sale.
- [✅] Ampliar `schema/frontend/recipes.md`: recetas de página, componente de feature, lógica compartida, mutación
  de datos, color nuevo y valor nuevo de una escala. Añadir **«Qué no se hace»**, con los errores que originaron
  este plan, y **«Lista de revisión»**, con órdenes `grep` que los detecten: `rem`, hexadecimales fuera de
  `_variables.scss`, `.scss` en `pages/`, comentarios, `styleUrl` en páginas y ficheros sueltos en la raíz de
  una feature.
- [✅] Actualizar `CLAUDE.md`: dos temas (claro y oscuro) más «Sistema» en vez de «Tema oscuro siempre». No tocar
  nada más.
- [✅] Crear `/home/nitu/Documentos/Wiki/Frontend.md`, un único fichero en español con todas estas reglas para
  cualquier proyecto Angular con SASS. Sin nombrar DUNA, sus features ni sus datos; con `<prefijo>` donde aquí
  hay `dn`, y un apartado inicial «Qué rellenar en cada proyecto» (prefijo, paleta, fuentes, features). Tiene
  que entenderse sin acceso a este repositorio. No crear nada más en esa carpeta. Está hecho si no aparece
  «duna» ni `dn-` en el fichero.
- [✅] Comprobar: los enlaces de `schema/` existen, los cuatro ficheros no se contradicen entre sí ni con las
  decisiones del plan, y `git status` solo muestra cambios en `schema/frontend/`, `CLAUDE.md` y
  `agents-plan/`.
