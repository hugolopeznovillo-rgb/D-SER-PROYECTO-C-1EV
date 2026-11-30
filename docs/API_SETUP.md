# Preparación de la API de Flask

## Estado de esta entrega

Este primer commit prepara el frontend. El backend todavía no se ha clonado, iniciado ni probado. No hay endpoints verificados desde esta aplicación.

Fuente de referencia: [andriufit/api-citas-flask](https://github.com/andriufit/api-citas-flask). Su README describe Flask, MongoDB, autenticación JWT y un despliegue con Docker y Nginx.

## Próxima sesión: instalación y arranque

Según el README oficial, la vía con Docker es:

```sh
git clone https://github.com/andriufit/api-citas-flask.git backend/api-citas-flask
cd backend/api-citas-flask
docker compose up --build
```

Requiere tener Docker con Compose instalado y en ejecución. Antes de arrancar, revisar el README y la configuración del repositorio descargado.

La documentación Swagger se anuncia en `http://localhost:5001/apidocs/`. El archivo `.env.example` del frontend usa ese puerto como referencia. El arranque directo con Python tiene otros requisitos (Python, MongoDB, dependencias y migración inicial); se documentará cuando se elija y pruebe esa vía.

## Exploración pendiente

1. Registrar la revisión del backend y el entorno utilizados.
2. Levantar el servidor y consultar todas las operaciones de Swagger.
3. Probar registro, inicio de sesión y autorización JWT.
4. Inventariar todos los endpoints reales: método, ruta, permisos, cabeceras, parámetros, cuerpo y respuesta.
5. Registrar ejemplos reproducibles, códigos HTTP y errores observados, sin credenciales ni tokens reales.
6. Comprobar el acceso desde Vite y resolver CORS o configurar un proxy de desarrollo si procede.

El README oficial menciona `POST /register` y `POST /login`; su contrato y el resto de rutas quedan pendientes de verificación. No se presuponen métodos PUT/PATCH ni nombres de campos a partir del plan.
