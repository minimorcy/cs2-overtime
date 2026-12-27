import type { APIRoute } from 'astro';
import { responder } from '../../../../lib/cache';
import { partidosDe } from '../../../../lib/datos';

export const GET: APIRoute = ({ params }) =>
  responder(async () => (/^\d+$/.test(params.id ?? '') ? partidosDe(Number(params.id)) : null));
