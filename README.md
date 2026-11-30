# D-SER · Gestión de citas médicas

Frontend académico para la opción C, basado en la [API de citas en Flask](https://github.com/andriufit/api-citas-flask).

Estado: estructura inicial ejecutable con HTML5, JavaScript modular, Vite y Sass. La integración con el backend está pendiente.

## Arranque local

Requisitos: Node.js 22.12 o superior y NPM. Se recomienda Node.js 24 LTS.

```sh
npm ci
```

Copiar `.env.example` a `.env`. En PowerShell:

```powershell
Copy-Item .env.example .env
```

```sh
npm run dev
```

Abrir la dirección que indique Vite en la terminal. Esta pantalla inicial funciona sin backend. `VITE_API_URL` queda preparada para la futura integración; todavía no se realizan peticiones HTTP.

## Compilación

```sh
npm run build
npm run preview
```

`build` genera `dist/`. `preview` permite revisar esa compilación en local.

## Estructura

```text
backend/              Notas sobre la API externa
docs/                 Plan y documentación técnica
public/               Recursos estáticos: favicon de la pestaña
src/
  api/                Futuros servicios HTTP
  components/         Futuros componentes del DOM
  styles/             Variables, base, distribución y estilos de componentes
  utils/              Futuras utilidades
  main.js             Entrada de la aplicación
.env.example          Plantilla pública de configuración
index.html            Estructura HTML inicial
package.json          Scripts y dependencias
package-lock.json     Versiones reproducibles de las dependencias
```

Consultar [el alcance y próximos pasos](docs/PLAN.md) y [la preparación de la API](docs/API_SETUP.md).

## Organización del código

`index.html` contiene la estructura semántica y referencia el favicon `public/react.svg`. El icono de React es un recurso visual; la aplicación utiliza JavaScript modular.

`src/main.js` carga los estilos e inicializa el estado de la pantalla. `src/styles/main.scss` reúne los estilos: `_variables.scss` define los valores compartidos, `_base.scss` las reglas generales, `_layout.scss` la distribución y `components/_welcome.scss` la tarjeta de bienvenida. Los futuros servicios HTTP irán en `api/`, el renderizado dinámico en `components/` y los helpers en `utils/`.

`.editorconfig` fija UTF-8, dos espacios y finales de línea LF para mantener un formato uniforme. `package-lock.json` lo genera NPM y se versiona para reproducir las dependencias.

## Primer commit y GitHub

Primer commit: `chore: initialize project structure with vite and sass`.

Repositorio: [hugolopeznovillo-rgb/D-SER-PROYECTO-C-1EV](https://github.com/hugolopeznovillo-rgb/D-SER-PROYECTO-C-1EV), conectado como `origin` en la rama `main`. Versionar el código fuente y `package-lock.json`; las dependencias, la compilación y los archivos `.env` locales están excluidos mediante `.gitignore`.
