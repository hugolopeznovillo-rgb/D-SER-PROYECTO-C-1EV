# D-SER · Gestión de citas médicas

Aplicación académica de gestión de citas médicas para la opción C, conectada a la [API de citas en Flask](https://github.com/andriufit/api-citas-flask), MongoDB y Nginx mediante Docker Compose.

Incluye registro e inicio de sesión, consulta del perfil y centros, reserva y cancelación de citas propias.

## Arranque local completo

Requisitos: Docker Desktop con Compose, Node.js 22.12 o superior y NPM.

Desde la raíz del proyecto, en PowerShell:

```powershell
docker compose -f backend/api-citas-flask/docker-compose.yml up --build -d
Copy-Item .env.example .env
npm ci
npm run dev
```

Abre la URL de Vite que aparece en la terminal. La API y Swagger están disponibles en `http://localhost:5001`. El usuario local de demostración es `admin` / `admin123`; también puedes crear una cuenta desde la interfaz.

Para detener los contenedores sin borrar la base de datos: `docker compose -f backend/api-citas-flask/docker-compose.yml down`.

## Compilación

```sh
npm run build
npm run preview
```

`build` genera `dist/`. `preview` permite revisar esa compilación en local.

## Estructura

```text
backend/              API Flask (requiere estar disponible localmente)
docs/                 Plan y documentación técnica
public/               Recursos estáticos: favicon de la pestaña
src/
  api/                Cliente HTTP y endpoints de la API
  styles/             Variables, base, distribución y estilos de componentes
  main.js             Interfaz, autenticación y flujos de citas
.env.example          Plantilla pública de configuración
index.html            Estructura HTML inicial
package.json          Scripts y dependencias
package-lock.json     Versiones reproducibles de las dependencias
```

Consultar [el alcance y próximos pasos](docs/PLAN.md) y [la configuración y verificación de la API](docs/API_SETUP.md).

## Organización del código

`index.html` contiene la estructura semántica y referencia el favicon `public/react.svg`. El icono de React es un recurso visual; la aplicación utiliza JavaScript modular.

`src/main.js` conecta el cliente de `src/api/client.js` con los flujos de autenticación, perfil, centros y citas. `src/styles/main.scss` reúne los estilos: `_variables.scss` define los valores compartidos, `_base.scss` las reglas generales, `_layout.scss` la distribución y `components/_application.scss` los formularios y la agenda.

`.editorconfig` fija UTF-8, dos espacios y finales de línea LF para mantener un formato uniforme. `package-lock.json` lo genera NPM y se versiona para reproducir las dependencias.

## Primer commit y GitHub

Primer commit: `chore: initialize project structure with vite and sass`.

Repositorio: [hugolopeznovillo-rgb/D-SER-PROYECTO-C-1EV](https://github.com/hugolopeznovillo-rgb/D-SER-PROYECTO-C-1EV), conectado como `origin` en la rama `main`. Versionar el código fuente y `package-lock.json`; las dependencias, la compilación y los archivos `.env` locales están excluidos mediante `.gitignore`.
