# D-SER · Gestión de citas médicas

Aplicación de gestión de citas médicas con React y Vite, conectada a la [API de citas en Flask](https://github.com/andriufit/api-citas-flask), MongoDB y Nginx mediante Docker Compose.

Incluye registro e inicio de sesión, consulta del perfil y centros, reserva y cancelación de citas propias. La interfaz está construida con componentes React y estilos SCSS.

## Arranque local completo

Requisitos: Docker Desktop con Compose, Node.js 22.12 o superior y NPM.

Desde la raíz del proyecto, en PowerShell:

```powershell
if (-not (Test-Path backend/api-citas-flask)) {
  git clone https://github.com/andriufit/api-citas-flask.git backend/api-citas-flask
  if ($LASTEXITCODE -ne 0) { throw "No se pudo descargar la API" }
  git -C backend/api-citas-flask checkout --detach e4fb3d7e63c9522a33c63424443749d69fc99ad4
  if ($LASTEXITCODE -ne 0) { throw "No se pudo seleccionar la versión probada" }
}
docker compose -f backend/api-citas-flask/docker-compose.yml up --build -d --wait
if ($LASTEXITCODE -ne 0) { throw "Comprueba que Docker Desktop está en ejecución" }
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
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
docs/                 Documentación técnica API_SETUP.md
public/               Recursos estáticos: favicon de la pestaña
src/
  api/                Cliente HTTP y endpoints de la API
  components/         Componentes React de acceso, perfil y agenda
  utils/              Utilidades compartidas
  styles/             Variables, base, distribución y estilos de componentes
  main.jsx            Punto de entrada de React y flujos de autenticación
.env.example          Plantilla pública de configuración
index.html            Estructura HTML inicial
package.json          Scripts y dependencias
package-lock.json     Versiones reproducibles de las dependencias
```

Consultar [la configuración y verificación de la API](docs/API_SETUP.md).

## Organización del código

Para seguir una reserva, empieza en `index.html`, abre `src/main.jsx` y busca `handleBookAppointment`. `BookingForm` en `src/components/DashboardView.jsx` recoge el centro, la fecha y la hora; `api.createAppointment` en `src/api/client.js` envía la petición a Flask. La respuesta actualiza la agenda.

La interfaz se compone de `AuthView`, `DashboardView` y `PatientProfile`, componentes React en `src/components/`. El formulario de reservas consulta las horas disponibles al cambiar el centro o la fecha. Day.js da formato en español a las fechas, SweetAlert2 confirma las cancelaciones y Lucide React proporciona los iconos de las acciones.

`index.html` contiene la estructura semántica y referencia el favicon `public/logo.svg`. React gestiona el estado de la interfaz y Vite compila los módulos JSX y SCSS.

`src/components/AuthView.jsx` construye la vista de acceso y registro. `src/main.jsx` conecta el cliente de `src/api/client.js` con los flujos de autenticación, perfil, centros y citas. `src/styles/main.scss` reúne los estilos: `_variables.scss` define los valores compartidos, `_base.scss` las reglas generales, `_layout.scss` la distribución y `components/_application.scss` los formularios y la agenda. `components/_auth.scss` contiene el diseño adaptable de acceso y registro.

`.editorconfig` fija UTF-8, dos espacios y finales de línea LF para mantener un formato uniforme. `package-lock.json` lo genera NPM y se versiona para reproducir las dependencias.

`vite.config.js` mantiene legible la compilación, genera `assets/app.js` y `assets/estilos.css` y desactiva el polyfill de precarga de módulos.


Repositorio: [hugolopeznovillo-rgb/D-SER-PROYECTO-C-1EV](https://github.com/hugolopeznovillo-rgb/D-SER-PROYECTO-C-1EV), conectado como `origin` en la rama `main`. Versionar el código fuente y `package-lock.json`; las dependencias, la compilación y los archivos `.env` locales están excluidos mediante `.gitignore`.
