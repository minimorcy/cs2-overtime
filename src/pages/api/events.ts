import type { APIRoute } from 'astro';
import { responder } from '../../lib/cache';
import { eventos } from '../../lib/datos';

export const GET: APIRoute = () => responder(eventos);
