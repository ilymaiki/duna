---
description: Cómo se comprueba cada fase (build, tests y capturas) y dónde se guarda en temp/, dentro del repositorio.
---

# Comprobación

Todo se guarda en `temp/`, en la raíz del repositorio. Está en `.gitignore`: no se sube.

```text
temp/refactorizacion/
├── herramientas/       Script de capturas, script de comparación y datos de ejemplo.
├── 00-partida/
│   ├── capturas/       <pantalla>-<tema>.png
│   └── tests/          build.txt y tests.txt
├── 01-schema/ … 06-features/
│   ├── capturas/
│   ├── diferencias/    Imagen con las diferencias de cada pantalla.
│   ├── tests/          build.txt y tests.txt
│   └── resumen.md      Qué ha cambiado a la vista y por qué.
```

Si falta `00-partida/`, se rehace desde el commit `034678f`, en una copia aparte
(`git worktree add` dentro del temporal, y se quita al acabar), sin tocar la rama ni los cambios en curso.

## Capturas

- **Navegador:** Playwright (herramientas MCP o skill `playwright-cli`), sobre `ng serve`. No se añade ninguna
  dependencia al proyecto. Se cierra solo el servidor que se haya abierto.
- **Tamaño:** 390 × 844. **Temas:** claro y oscuro (`settings.theme`).
- **Datos:** Capacitor guarda en web en `localStorage`, clave `CapacitorStorage.duna-data`. Se siembra siempre el
  mismo JSON, válido para `parseStoredData`: categorías con y sin límite, uno cerca y otro superado, una
  archivada, fijadas, y gastos de varios meses, alguno con un importe y un título muy largos.
- **Que salgan siempre iguales:** fecha fija, `Math.random` fijo (elige el saludo) y `reduceMotion: true`.
- **Pantallas:** `welcome`, home, home editando, añadir fijada, categorías, categorías con el menú de orden
  abierto, archivadas, detalle de categoría, crear y editar categoría, selector de icono y de color, añadir
  gasto, calendario, selector de categoría, detalle y edición de gasto, historial en sus cuatro vistas, ajustes,
  un diálogo de confirmación y la página 404.

## Al acabar cada fase

1. `npm run build` sin errores ni avisos nuevos.
2. `npx ng test --watch=false`: todo pasa y no hay menos tests que en la partida.
3. Capturas nuevas, comparadas con `00-partida/`, mirando a ojo cada diferencia.
4. Las animaciones no salen en las capturas. Con `reduceMotion: false` se prueba a mano lo que haya tocado la
   fase: abrir y cerrar un diálogo, editar fijadas y arrastrar una, cambiar de tema y pasar de la bienvenida a
   home. La consola no debe dar errores.

**Diferencias que se aceptan:** solo las de redondeo marcadas en [escalas](escalas.md) (radio del botón, trazos,
opacidad de lo desactivado, barra gruesa y tintes) y sus consecuencias de 1-2 px. Cualquier otra es un fallo.
