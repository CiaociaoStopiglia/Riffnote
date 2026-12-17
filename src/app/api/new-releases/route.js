// src/app/api/new-releases/route.js
import { cachedJson, fetchUpstream, guard, intParam, jsonError } from '../../lib/apiGuard';

const TTL = 3600; // segundos na CDN

async function handler(request) {
  const { searchParams } = new URL(request.url);
  // Os dois entram no caminho da URL da Apple, então só passa formato válido.
  const countryParam = (searchParams.get('country') || 'us').toLowerCase();
  const country = /^[a-z]{2}$/.test(countryParam) ? countryParam : 'us';
  const limit = intParam(searchParams, 'limit', 20, 1, 100);

  // 'non-explicit' filtra capa/conteúdo marcado como impróprio direto na
  // Apple — não é só estético, evita mostrar isso sem a pessoa pedir.
  const url = `https://rss.itunes.apple.com/api/v1/${country}/itunes-music/recent-releases/${limit}/non-explicit.json`;

  try {
    const res = await fetchUpstream(url);
    if (!res.ok) {
      return jsonError(`Apple respondeu ${res.status}`, 502);
    }
    const data = await res.json();
    return cachedJson(data, TTL);
  } catch (err) {
    return jsonError('Falha ao buscar lançamentos recentes.', 502);
  }
}

export const GET = guard('new-releases', handler, { perMinute: 60 });
