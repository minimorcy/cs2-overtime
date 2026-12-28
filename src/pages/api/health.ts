import type { APIRoute } from 'astro';

// No consulta PandaScore: solo dice que el proceso responde.
export const GET: APIRoute = () => Response.json({ estado: 'ok' });
