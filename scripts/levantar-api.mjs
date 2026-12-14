// Prepara y levanta la API Flask (MongoDB + Flask + Nginx) con Docker Compose.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const CARPETA = 'backend/api-citas-flask';
const REPOSITORIO = 'https://github.com/andriufit/api-citas-flask.git';
const VERSION = 'e4fb3d7e63c9522a33c63424443749d69fc99ad4';

function ejecutar(comando, argumentos, mensajeError, stdio = 'inherit') {
  const { status } = spawnSync(comando, argumentos, { stdio });
  if (status !== 0) {
    console.error(`\nError: ${mensajeError}`);
    process.exit(1);
  }
}

// 1. Docker tiene que estar en marcha.
ejecutar('docker', ['info'], 'Docker no responde. Abre Docker Desktop, espera a que arranque y repite el comando.', 'ignore');

// 2. Si falta el backend, se descarga en la versión probada.
if (!existsSync(`${CARPETA}/docker-compose.yml`)) {
  ejecutar('git', ['clone', REPOSITORIO, CARPETA], 'No se pudo descargar la API.');
  ejecutar('git', ['-C', CARPETA, 'checkout', '--detach', VERSION], 'No se pudo seleccionar la versión probada.');
}

// 3. Se levantan los contenedores y se espera a que estén listos.
ejecutar(
  'docker',
  ['compose', '-f', `${CARPETA}/docker-compose.yml`, 'up', '-d', '--wait'],
  'No se pudo levantar la API. Consulta los registros con "npm run api:logs".',
);

console.log('\nAPI lista en http://localhost:5001 (Swagger: http://localhost:5001/apidocs/)\n');
