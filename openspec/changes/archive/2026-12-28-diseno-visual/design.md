## Context

Tres páginas Astro renderizadas en servidor, cada una con su `<head>` y su bloque `<style>` (columna de 40rem, `system-ui`, el aviso ámbar repetido tres veces). `Partido.astro` y `crearPartido` de `src/lib/directo.ts` generan el mismo marcado, uno en servidor y otro en el navegador al sondear. Los e2e se apoyan en clases e ids concretos.

## Goals / Non-Goals

**Goals:** que la web parezca un producto terminado, de deportes electrónicos, legible de un vistazo; un solo sitio donde tocar colores y medidas.

**Non-Goals:** cambiar datos, textos o rutas; selector manual de tema; animaciones más allá del punto del directo; componentes de terceros.

## Decisions

- **CSS propio con variables, sin Tailwind**: son tres páginas y un componente; una hoja global de unas 200 líneas basta. Tailwind añadiría una dependencia y obligaría a repetir las clases en `crearPartido`.
- **Un layout `Base.astro`** con `title` y `description` como props y un `<slot />`. Importa `src/styles/global.css`. Quita tres copias del `<head>` y de los estilos.
- **Tema por `prefers-color-scheme`**, oscuro y claro, con `color-scheme: light dark` y variables (`--fondo`, `--superficie`, `--texto`, `--texto-suave`, `--borde`, `--acento`, `--directo`, `--aviso`). Alternativa descartada: solo oscuro; con variables el claro cuesta diez líneas y respeta al usuario. Sin selector manual: nadie lo ha pedido.
- **Paleta**: fondo casi negro azulado, superficies un punto más claras, acento ámbar (el color de CS) para enlaces y días con evento, rojo para el directo. Se comprueba el contraste AA de texto y de las insignias.
- **Fuente del sistema** (`system-ui`), con cifras tabulares en horas y marcadores. Sin fuentes web: ni peticiones a terceros ni salto de texto al cargar.
- **Tarjeta de partido**: se conserva el marcado actual (`li.partido > p.meta + ul.equipos > li > img + .nombre + strong.mapas`) y se añade solo la clase `ganador` al equipo con más mapas de un partido terminado. Así no se rompen los e2e ni el sondeo. `crearPartido` añade la misma clase.
- **Insignia de tier** en las tarjetas de evento del calendario: `<span class="tier">S</span>`, con texto accesible «Tier S».
- **Rejilla de partidos**: `grid` con `repeat(auto-fill, minmax(18rem, 1fr))`; en móvil queda en una columna sin media queries.
- **Estilos globales, no con ámbito**: los scripts de la ficha y del directo crean nodos que no llevarían el atributo de ámbito de Astro (hoy ya se usa `is:global` por eso).

## Risks / Trade-offs

- [El marcado está duplicado entre `Partido.astro` y `crearPartido`] → se tocan en la misma tarea y los e2e del directo comparan lo pintado tras el sondeo.
- [El diseño es cuestión de gusto] → la propuesta fija estructura y paleta; los ajustes finos se hacen viendo la app, con capturas en el PR.
- [Los logos de PandaScore tienen fondos y proporciones dispares] → caja fija con `object-fit: contain` sobre una superficie neutra.
