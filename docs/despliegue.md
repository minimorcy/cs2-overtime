# Despliegue

CS2 Overtime se despliega como un contenedor de Docker. El repo trae el `Dockerfile`; la conexión con el VPS y con Coolify la haces tú.

## La imagen

El `Dockerfile` tiene dos etapas: la primera instala las dependencias y construye la app; la final lleva solo `dist/`, las dependencias de producción y `package.json`, y arranca `node ./dist/server/entry.mjs` con el usuario `node` (sin privilegios).

| Dato | Valor |
|---|---|
| Puerto | `4321` (variable `PORT`) |
| Interfaz | `0.0.0.0` (variable `HOST`) |
| Comprobación de salud | `GET /api/health` → `200` y `{ "estado": "ok" }` |

La imagen incluye un `HEALTHCHECK` que llama a `/api/health` cada 30 s. Ese endpoint no consulta PandaScore: solo dice que el servidor responde, así que el contenedor sale «sano» aunque la clave falte o PandaScore esté caído (en ese caso la web enseña sus avisos, ver [uso.md](uso.md)).

## Variables de entorno

| Variable | Obligatoria | Para qué |
|---|---|---|
| `PANDASCORE_TOKEN` | Sí | Clave de la API de PandaScore (cómo conseguirla, en el [README](../README.md#clave-de-pandascore)). Se lee al arrancar el contenedor: no se pasa en el build ni queda guardada en la imagen. |
| `PORT` | No | Puerto en el que escucha; por defecto `4321`. |

No uses `PANDASCORE_MOCK` en producción: los datos de prueba no van en la imagen.

## Pasos en Coolify

1. **Nuevo recurso**: en tu proyecto, *New resource* → repositorio de Git (público o con la app de GitHub) → elige este repo y la rama `main`.
2. **Build pack**: `Dockerfile`. Deja el directorio base en `/` y la ruta del Dockerfile en `/Dockerfile`.
3. **Puerto**: en *Ports Exposes* pon `4321`.
4. **Variables de entorno**: añade `PANDASCORE_TOKEN` con tu clave. No hace falta marcarla como variable de build.
5. **Comprobación de salud**: Coolify usa el `HEALTHCHECK` de la imagen. Si prefieres configurarla en su pestaña *Healthcheck*: ruta `/api/health`, puerto `4321`, código esperado `200`.
6. **Dominio**: pon el tuyo en *Domains* (Coolify gestiona el certificado) y pulsa **Deploy**.

Cuando termine, `https://<tu-dominio>/api/health` debe devolver `{ "estado": "ok" }` y la portada, los partidos del día.

## Probar la imagen en local

```bash
docker build -t cs2-overtime .
docker run --rm -p 4321:4321 -e PANDASCORE_TOKEN=<tu-clave> cs2-overtime
curl http://localhost:4321/api/health
```

El CI construye la imagen en cada PR, la arranca sin clave y comprueba `/api/health`.

## A tener en cuenta

- La caché vive en la memoria del proceso: se vacía en cada despliegue o reinicio, y la primera visita vuelve a pedir los datos a PandaScore.
- Con una sola instancia basta. Con varias, cada una tendría su caché y se multiplicarían las peticiones a PandaScore (el plan gratuito da 1000 por hora).
