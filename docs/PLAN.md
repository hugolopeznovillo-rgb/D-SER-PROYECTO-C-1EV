# Alcance y próximos pasos

## Análisis de los materiales

El PDF `PlanDesarrollo-D-SER.pdf` propone una hoja de ruta para la opción C: API de citas con Flask, frontend con Vite y JavaScript modular, estilos Sass y commits progresivos. La captura del enunciado exige integrar todos los endpoints, documentar su instalación y exploración, gestionar el proyecto con NPM y usar al menos tres librerías externas con funcionalidad real. Axios y React no computan para esas tres librerías.

El orden de commits del PDF es una propuesta de trabajo. Para atender la petición de empezar únicamente por la estructura, el primer commit se limita al esqueleto y al arranque local; la exploración del backend pasa al siguiente paso.

## Primer commit

- Configuración mínima de NPM, Vite y Sass.
- HTML en español y punto de entrada JavaScript.
- Estilos base y carpetas para servicios, componentes y utilidades.
- Plantilla de entorno, exclusiones de Git e instrucciones de arranque.
- Documentación inicial que distingue tareas pendientes de resultados comprobados.

Las carpetas vacías incluyen `.gitkeep` para que Git conserve su estructura.

## Siguientes entregas

1. Levantar la API oficial y documentar todos sus endpoints reales y permisos.
2. Crear el cliente HTTP con `fetch`, tratamiento de errores y autenticación según el contrato comprobado.
3. Integrar los servicios de usuarios, centros y citas según el inventario real.
4. Construir las vistas y formularios, con estados de carga, error y validación.
5. Instalar y utilizar `dayjs` para fechas, `sweetalert2` para confirmaciones y `lucide` para iconos. Se añadirán cuando exista una función concreta que los use; Sass y Vite no sustituyen este requisito.
6. Completar la documentación técnica y practicar la trazabilidad de las peticiones en DevTools para la defensa.

No se incluyen todavía CRUD, autenticación, datos simulados ni despliegue.
