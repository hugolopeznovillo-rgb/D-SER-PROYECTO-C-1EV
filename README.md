# Agenda Médica · Gestión de citas

Aplicación de gestión de citas médicas con React y Vite, conectada a la [API de citas en Flask](https://github.com/andriufit/api-citas-flask), MongoDB y Nginx mediante Docker Compose.

Incluye registro e inicio de sesión, consulta del perfil y centros, reserva y cancelación de citas propias. La interfaz está construida con componentes React y estilos SCSS.

## Arranque

Requisitos: Docker Desktop abierto, Node.js 22.12 o superior y Git.

Desde la raíz del proyecto:

```powershell
npm start
```

Este comando hace, en orden:

1. Comprueba que Docker responde, descarga la API en `backend/api-citas-flask` si todavía no está y levanta MongoDB, Flask y Nginx (`scripts/levantar-api.mjs`).
2. Instala las dependencias de NPM que falten (`predev`).
3. Arranca Vite y abre el navegador, normalmente en `http://localhost:5173`.

La API y Swagger quedan en `http://localhost:5001`. El usuario local de demostración es `admin` / `admin123`; también puedes crear una cuenta desde la interfaz.

| Comando | Para qué sirve |
|---|---|
| `npm start` | Levanta la API y el frontend |
| `npm run dev` | Solo el frontend, si la API ya está en marcha |
| `npm run api` | Solo la API |
| `npm run api:logs` | Últimos registros de los contenedores |
| `npm run api:stop` | Detiene los contenedores sin borrar los datos |

El archivo `.env` es opcional: solo hace falta copiar `.env.example` si la API no está en `http://localhost:5001`.

### Si algo falla

| Mensaje | Causa y solución |
|---|---|
| `Failed to resolve import "react-dom/client"` | Faltan dependencias. Ejecuta `npm install` y vuelve a arrancar. |
| `Invalid hook call` o página en blanco | Vite mezcla dos copias de React. Detén Vite y arranca con `npm run dev -- --force` para rehacer su caché. |
| `Found another Vite dev process` | El frontend ya está abierto en otra terminal. Usa esa URL o ciérralo con `Ctrl + C`. |
| `Docker no responde` | Abre Docker Desktop, espera a que arranque y repite el comando. |
| `No pudimos conectar con el servidor` | La API está parada. Ejecuta `npm run api`. |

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
  components/         Componentes React: acceso, perfil, agenda, reserva y centros
  utils/              Utilidades compartidas
  styles/             Variables, base, distribución y estilos de componentes
  App.jsx             Estado de la sesión y acciones que llaman a la API
  main.jsx            Punto de entrada: carga los estilos y monta React
scripts/              Arranque de la API con Docker Compose
.env.example          Plantilla pública de configuración
index.html            Estructura HTML inicial
package.json          Scripts y dependencias
package-lock.json     Versiones reproducibles de las dependencias
```

Consultar [la configuración y verificación de la API](docs/API_SETUP.md).

## Organización del código

Para seguir una reserva, empieza en `index.html`, que carga `src/main.jsx`; este monta `src/App.jsx`, donde está `handleBookAppointment`. `src/components/BookingForm.jsx` recoge el centro, la fecha y la hora; `api.createAppointment` en `src/api/client.js` envía la petición a Flask. La respuesta actualiza la agenda.

La interfaz se compone de `AuthView` y `DashboardView`, componentes React en `src/components/`. `DashboardView` reúne `NextAppointment`, `PatientProfile`, `BookingForm` (con `Calendar`), `CenterActivity` y `CenterForm`. El formulario de reservas consulta las horas disponibles al cambiar el centro o la fecha. Day.js da formato en español a las fechas, SweetAlert2 confirma las cancelaciones y Lucide React proporciona los iconos de las acciones.

`index.html` contiene la estructura semántica y referencia el favicon `public/logo.svg`. React gestiona el estado de la interfaz y Vite compila los módulos JSX y SCSS.

`src/components/AuthView.jsx` construye la vista de acceso y registro. `src/App.jsx` conecta el cliente de `src/api/client.js` con los flujos de autenticación, perfil, centros y citas. `src/styles/main.scss` reúne los estilos: `_variables.scss` define los valores compartidos, `_base.scss` las reglas generales, `_layout.scss` la distribución y `components/_application.scss` los formularios y la agenda. `components/_auth.scss` contiene el diseño adaptable de acceso y registro.

`.editorconfig` fija UTF-8, dos espacios y finales de línea LF para mantener un formato uniforme. `package-lock.json` lo genera NPM y se versiona para reproducir las dependencias.

`vite.config.js` fija React al `node_modules` de este proyecto (`resolve.dedupe`), mantiene legible la compilación, genera `assets/app.js` y `assets/estilos.css` y desactiva el polyfill de precarga de módulos.


Repositorio: [hugolopeznovillo-rgb/D-SER-PROYECTO-C-1EV](https://github.com/hugolopeznovillo-rgb/D-SER-PROYECTO-C-1EV), conectado como `origin` en la rama `main`. Versionar el código fuente y `package-lock.json`; las dependencias, la compilación y los archivos `.env` locales están excluidos mediante `.gitignore`.
