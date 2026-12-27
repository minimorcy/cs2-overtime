## 1. Imagen

- [x] 1.1 [diseño] `Dockerfile` multietapa (build y ejecución) con usuario `node`, `HOST`/`PORT` y `HEALTHCHECK` contra `/api/health`
- [x] 1.2 [mecánica] `.dockerignore`

## 2. Comprobación

- [x] 2.1 [mecánica] Paso de CI que construye la imagen, la arranca sin clave y comprueba `/api/health`

## 3. Documentación

- [x] 3.1 [mecánica] `docs/despliegue.md`: pasos en Coolify, variables de entorno y endpoint de salud
- [x] 3.2 [mecánica] README: estado, sección de despliegue con Docker y enlace a la guía

## Incidencias

- sin delegar: las cuatro tareas [mecánica] son archivos cortos que dependen del Dockerfile; delegarlas costaba más que escribirlas.
- No hay Docker en la máquina de la fábrica: la imagen no se ha construido en local. La comprueba el paso de CI (build, arranque y `/api/health`).
