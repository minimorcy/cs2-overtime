## Decisiones

- **Forma de la respuesta**: `{ datos, obsoleto, actualizado }`. `obsoleto: true` significa que PandaScore falló y se sirve el último dato guardado; la interfaz lo usará para el aviso del PRD (funcionalidad 5). Alternativa descartada: responder 502 con los datos; obliga al cliente a tratar un error que no lo es.
- **Sin dato guardado y con la API caída**: 503 con `{ error }` genérico. El detalle del fallo solo va al log del servidor, para no filtrar nada interno.
- **`/api/events/[id]/matches` solo acepta ids de eventos conocidos** (los de `/api/events`); el resto, 404. Así un visitante no puede llenar la caché ni gastar el límite de PandaScore pidiendo ids arbitrarios.
- **`/api/live`**: una petición a `matches/running` filtrada en el servidor por los eventos de tier S y A (lista ya en caché), en vez de una petición por evento.
- **`/api/health`** no llama a PandaScore: indica que el proceso responde, que es lo que necesita Coolify.
- **Caché propia de 30 líneas** en lugar de una dependencia: un `Map` con marca de tiempo. No hay expulsión porque las claves están acotadas (eventos, directo y un evento conocido por clave).
- **Límite conocido**: con el dato caducado y la API caída, cada petición reintenta la carga. Se acepta por ahora; si hiciera falta, se añade una espera entre reintentos.
