// Graba en tests/fixtures/ respuestas reales de PandaScore, recortadas a los campos que usa la app.
// Uso: node --env-file-if-exists=.env scripts/grabar-fixtures.mjs
// La clave solo viaja en la cabecera Authorization: no se escribe en ningún archivo.
import { writeFile } from "node:fs/promises";

const token = process.env.PANDASCORE_TOKEN;
if (!token) {
  console.error("Falta la variable de entorno PANDASCORE_TOKEN");
  process.exit(1);
}

async function pedir(ruta, filtro = "") {
  const res = await fetch(
    `https://api.pandascore.co/csgo/${ruta}?per_page=100${filtro}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  if (!res.ok) throw new Error(`PandaScore respondió ${res.status} en ${ruta}`);
  return res.json();
}

const torneo = (t) => ({
  id: t.id,
  name: t.name,
  tier: t.tier,
  begin_at: t.begin_at,
  end_at: t.end_at,
  league: t.league && { name: t.league.name, image_url: t.league.image_url },
  serie: t.serie && { full_name: t.serie.full_name },
});

const partido = (m) => ({
  id: m.id,
  tournament_id: m.tournament_id,
  name: m.name,
  status: m.status,
  number_of_games: m.number_of_games,
  scheduled_at: m.scheduled_at,
  begin_at: m.begin_at,
  opponents: m.opponents?.map(({ type, opponent: o }) => ({
    type,
    opponent: { id: o.id, name: o.name, image_url: o.image_url },
  })),
  results: m.results,
});

const guardar = (nombre, datos) =>
  writeFile(
    `tests/fixtures/${nombre}.json`,
    JSON.stringify(datos, null, 2) + "\n",
  );

const tier = "&filter[tier]=s,a&sort=begin_at";
// Los terminados, como en src/lib/pandascore.ts: los de los últimos 90 días, el más reciente primero.
const ahora = Date.now();
const hace90 = new Date(ahora - 90 * 86_400_000).toISOString();
const [enCurso, proximos, terminados, enJuego] = await Promise.all([
  pedir("tournaments/running", tier),
  pedir("tournaments/upcoming", tier),
  pedir(
    "tournaments/past",
    `&filter[tier]=s,a&range[end_at]=${hace90},${new Date(ahora).toISOString()}&sort=-end_at`,
  ),
  pedir("matches/running", "&sort=begin_at"),
]);

// Sin directo no hay nada que grabar: las fixtures necesitan un partido en juego.
if (!enJuego.length) {
  console.error(
    `Torneos S/A en curso: ${enCurso.length} · próximos: ${proximos.length}. ` +
      "No hay partidos en juego: no se graba nada.",
  );
  process.exitCode = 2;
} else {
  // Partidos de los torneos de tier S y A en curso (o, si no hay, del primero próximo)
  // y del terminado más reciente.
  const ids = [
    ...(enCurso.length ? enCurso : proximos.slice(0, 1)),
    ...terminados.slice(0, 1),
  ].map((t) => t.id);
  const partidos = ids.length
    ? await pedir(
        "matches",
        `&filter[tournament_id]=${ids.join(",")}&sort=scheduled_at`,
      )
    : [];

  await Promise.all([
    guardar("tournaments_running", enCurso.map(torneo)),
    guardar("tournaments_upcoming", proximos.map(torneo)),
    guardar("tournaments_past", terminados.map(torneo)),
    guardar("matches_running", enJuego.map(partido)),
    guardar("matches", partidos.map(partido)),
  ]);

  const cuenta = (lista, campo) =>
    Object.entries(Object.groupBy(lista, (x) => String(x[campo])))
      .map(([k, v]) => `${k}: ${v.length}`)
      .join(", ");
  console.log(
    `Torneos S/A en curso: ${enCurso.length} · próximos: ${proximos.length} · terminados: ${terminados.length}`,
  );
  console.log(
    `Partidos de ${ids.join(", ") || "—"}: ${partidos.length} (${cuenta(partidos, "status")})`,
  );
  console.log(
    `Partidos en juego: ${enJuego.length} (${cuenta(enJuego, "status")})`,
  );
  for (const m of enJuego) {
    console.log(
      `  ${m.id} torneo ${m.tournament_id} BO${m.number_of_games} results=${JSON.stringify(m.results)}`,
    );
  }
}
