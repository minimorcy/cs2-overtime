import type { APIRoute } from 'astro';
import { responder } from '../../lib/cache';
import { enDirecto } from '../../lib/datos';

export const GET: APIRoute = () => responder(enDirecto);
