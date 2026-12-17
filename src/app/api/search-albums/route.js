// src/app/api/search-albums/route.js
import { cachedJson, fetchUpstream, guard, intParam, jsonError, textParam } from '../../lib/apiGuard';

const TTL = 3600; // segundos na CDN

async function handler(request) {
  const { searchParams } = new URL(request.url);
  const term = textParam(searchParams, 'term');
  const limit = intParam(searchParams, 'limit', 12, 1, 200);
  // 'album' (padrão) ou 'song' — permite buscar por música também.
  const entity = searchParams.get('entity') === 'song' ? 'song' : 'album';

  if (!term) {
    return jsonError('Parâmetro "term" é obrigatório.', 400);
  }

  const itunesUrl = new URL('https://itunes.apple.com/search');
  itunesUrl.searchParams.set('term', term);
  itunesUrl.searchParams.set('entity', entity);
  itunesUrl.searchParams.set('limit', String(limit));

  try {
    const res = await fetchUpstream(itunesUrl.toString());

    if (!res.ok) {
      return jsonError(`iTunes respondeu ${res.status}`, 502);
    }

    const data = await res.json();
    return cachedJson(data, TTL);
  } catch (err) {
    return jsonError('Falha ao buscar no iTunes.', 502);
  }
}

export const GET = guard('search-albums', handler, { perMinute: 120 });
