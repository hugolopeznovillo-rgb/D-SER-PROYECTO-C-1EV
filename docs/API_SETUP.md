# API Flask y conexión con el frontend

## Arranque local

Requisitos: Docker Desktop con Compose y Node.js 22.12 o posterior. El backend debe estar en `backend/api-citas-flask/` (repositorio de referencia: [andriufit/api-citas-flask](https://github.com/andriufit/api-citas-flask)).

Si todavía no tienes el backend, clónalo desde la raíz con `git clone https://github.com/andriufit/api-citas-flask.git backend/api-citas-flask`. Esta copia está excluida del repositorio del frontend mediante `.gitignore`.

Desde la raíz del proyecto:

```powershell
docker compose -f backend/api-citas-flask/docker-compose.yml up --build -d
Copy-Item .env.example .env
npm ci
npm run dev
```

La API y Swagger se publican en `http://localhost:5001`; Vite muestra la dirección del frontend en la terminal, normalmente `http://localhost:5173`. `VITE_API_URL` en `.env` permite cambiar el origen de la API. Flask habilita CORS y Nginx reenvía las peticiones a la API.

Para comprobar contenedores y logs:

```powershell
docker compose -f backend/api-citas-flask/docker-compose.yml ps
docker compose -f backend/api-citas-flask/docker-compose.yml logs --tail 100
```

Para detener los servicios sin borrar los datos de MongoDB:

```powershell
docker compose -f backend/api-citas-flask/docker-compose.yml down
```

Swagger: `http://localhost:5001/apidocs/`. El proyecto incluye los centros de ejemplo y el usuario local `admin` / `admin123`; cambia esas credenciales antes de cualquier despliegue no local.

## Integración disponible

El cliente de `src/api/client.js` envía el token JWT en `Authorization: Bearer ...` a las rutas protegidas. La sesión se conserva en `sessionStorage`. El formulario de acceso se muestra sin esperar al backend; si existe una sesión, se intenta recuperar el perfil y la agenda. Las peticiones tienen un tiempo máximo de espera de 15 segundos para recibir respuesta.

La vista de acceso y registro está en `src/components/AuthView.js`. Permite mostrar u ocultar la contraseña y conserva los campos cuando falla un envío. Durante la petición se bloquean el formulario y el cambio entre acceso y registro para evitar envíos duplicados.

La interfaz permite registrarse e iniciar sesión, consultar perfil y centros, reservar citas futuras y cancelar las propias. El alta de cita convierte la fecha del formulario al formato que exige la API (`DD/MM/YYYY HH:00:00`).

| Operación | Método y ruta | Autenticación |
|---|---|---|
| Comprobar conexión / obtener contrato | `GET /apispec_1.json` | No |
| Registrar usuario | `POST /register` | No |
| Iniciar sesión | `POST /login` | No |
| Consultar perfil | `GET /profile` | JWT |
| Consultar centros | `GET /centers` | JWT |
| Crear un centro con nombre y dirección obligatorios y teléfono opcional | `POST /centers` | JWT |
| Consultar citas propias | `GET /date/getByUser` | JWT |
| Reservar cita | `POST /date/create` | JWT |
| Cancelar cita propia | `POST /date/delete` | JWT |

Al elegir centro y fecha, la interfaz consulta `POST /date/getByDay` con el campo `day` en formato `DD/MM/YYYY`. El selector ofrece las horas futuras de 08:00 a 17:00 que siguen libres en ese centro. Al desplegar «Ver actividad por centro», se consulta `GET /dates` y se muestra el número de reservas por centro.

## Verificación manual

1. Confirma que `docker compose ... ps` muestre MongoDB y API como `healthy` y Nginx como `running`.
2. Abre `http://localhost:5001/apidocs/` y la URL de Vite.
3. Inicia sesión con la cuenta local de demostración o regístrate. Prueba también credenciales incorrectas: debe aparecer un error, conservar los campos y permitir otro intento.
4. Reserva una cita futura en un centro de ejemplo, comprueba que aparece en la agenda y cancélala.
5. Si la API no está disponible, el formulario sigue visible y muestra un error al enviar. Comprueba el botón de mostrar contraseña, el acceso con teclado y la vista en móvil.

No se deben guardar tokens, contraseñas ni datos reales de pacientes en la documentación.
