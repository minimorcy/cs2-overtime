## Why

La app funciona, pero parece un esqueleto: HTML con la fuente del sistema, una columna estrecha y cuatro reglas de CSS repetidas en cada página. El PRD solo pedía «interfaz en castellano, adaptada a móvil» y no había ningún requisito de diseño.

## What Changes

- **Layout común** `src/layouts/Base.astro` para las tres páginas: `<head>`, cabecera con el nombre de la web y navegación (Inicio, Calendario), pie con el origen de los datos, y una hoja de estilos global con variables de color, tipografía y espaciado. Desaparecen el `<head>` y los estilos duplicados de cada página.
- **Tema oscuro y claro** según la preferencia del sistema (`prefers-color-scheme`), con un color de acento y contraste AA.
- **Tarjeta de partido**: cada partido es una tarjeta con los logos, los nombres y el marcador grande a la derecha; el ganador de un partido terminado va destacado, y el directo lleva una insignia roja con un punto que late (quieto con `prefers-reduced-motion`).
- **Calendario**: rejilla con más aire, el día de hoy marcado, y los eventos del mes como tarjetas con logo, fechas e insignia de tier (S o A).
- **Portada y ficha**: secciones con cabeceras claras, grupos por evento y por día como bloques, y estados vacíos y avisos con estilo propio.
- Ancho de página mayor en escritorio (los partidos en dos columnas) y una columna en móvil.

Sin dependencias nuevas (ni Tailwind ni fuentes web): CSS propio y la fuente del sistema. No cambian los datos, los endpoints ni los textos.

## Capabilities

### New Capabilities

- `interfaz`: cabecera y navegación comunes, tema según el sistema, ganador destacado, insignia de tier y portada sin desplazamiento horizontal en móvil.

### Modified Capabilities

Ninguna: el calendario, la ficha y la portada conservan sus requisitos.

## Impact

- Código: `src/layouts/Base.astro` y `src/styles/global.css` (nuevos), `src/pages/index.astro`, `src/pages/calendario.astro`, `src/pages/eventos/[id].astro`, `src/components/Partido.astro` y `src/lib/directo.ts` (`crearPartido` repite el marcado de la tarjeta y tiene que cambiar a la vez).
- Tests: los 31 e2e actuales dependen de selectores (`.partido`, `.equipos li`, `.hora`, `.estado`, `#hoy`, `#directo`, `#resultados`, `.rejilla .dia`, `.con-evento`, `.eventos li`) y de los niveles de los encabezados; se conservan. E2E nuevos en `tests/e2e/interfaz.spec.ts`.
- Documentación: `docs/uso.md` y `docs/arquitectura.md`.
