![UniTask · Agenda de entregas escolares](./docs/portada.svg)

# UniTask · Agenda de entregas

Un planificador de tareas escolares en español. Ordena los pendientes por fecha, resalta las entregas de hoy y permite filtrar lo que queda por hacer. Funciona sin instalaciones ni cuentas.

![Agenda de UniTask con materias y fechas de ejemplo](docs/agenda.png)

[Vista de teléfono](./docs/movil.png) · [Pruebas de navegador](./tests/agenda.test.cjs)

## Prueba rápida

1. Descarga el proyecto y abre [index.html](./index.html) en tu navegador.
2. Pulsa **Nueva tarea**, indica la materia y elige una fecha.
3. Marca la casilla para completar la tarea. El contador y la barra de avance se actualizan de inmediato.
4. Abre el filtro **Listas**, pulsa el nombre de la tarea y modifica la fecha o elimina la entrega.
5. Recarga la página para comprobar que se conservan los cambios.

## Diseño e implementación

- [HTML semántico](./index.html) con un formulario en un diálogo nativo, casillas, fechas y una barra de progreso.
- [CSS adaptable](./styles.css) con una distribución para pantalla amplia y otra para teléfono.
- [JavaScript sin dependencias](./index.js) para ordenar, filtrar y guardar las entregas con `localStorage`.

Los ejemplos de la primera visita son editables. Los datos permanecen en ese navegador y origen. Al abrir un archivo local, la persistencia depende de los permisos del navegador. Para usar un origen estable también puedes servir la carpeta con un servidor HTTP local.

## Pruebas reproducibles

La aplicación se abre directamente como archivo. Solo las pruebas necesitan Node.js, npm y Playwright.

```sh
cd tests
npm ci --ignore-scripts
npx playwright install chromium
npm test
```

La [suite](./tests/agenda.test.cjs) repite el ciclo de una entrega a 375 y 1320 píxeles de ancho. Comprueba la persistencia tras recargar, los filtros, la confirmación de borrado y que la página no se desborde horizontalmente.
