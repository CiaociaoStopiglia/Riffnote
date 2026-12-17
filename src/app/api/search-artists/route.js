// src/app/api/search-artists/route.js
import { cachedJson, fetchUpstream, guard, intParam, jsonError, textParam } from '../../lib/apiGuard';

const TTL = 3600; // segundos na CDN

async function handler(request) {
  const { searchParams } = new URL(request.url);
  const term = textParam(searchParams, 'term');
  const limit = intParam(searchParams, 'limit', 16, 1, 50);

  if (!term) {
    return jsonError('Parâmetro "term" é obrigatório.', 400);
  }

  const url = new URL('https://itunes.apple.com/search');
  url.searchParams.set('term', term);
  url.searchParams.set('entity', 'musicArtist');
  url.searchParams.set('limit', String(limit));

  try {
    const res = await fetchUpstream(url.toString());
    if (!res.ok) {
      return jsonError(`iTunes respondeu ${res.status}`, 502);
    }
    const data = await res.json();
    return cachedJson(data, TTL);
  } catch (err) {
    return jsonError('Falha ao buscar artistas.', 502);
  }
}

export const GET = guard('search-artists', handler, { perMinute: 120 });
