// src/app/api/artist-albums/route.js
import { cachedJson, fetchUpstream, guard, intParam, jsonError } from '../../lib/apiGuard';

const TTL = 86400; // segundos na CDN

async function handler(request) {
  const { searchParams } = new URL(request.url);
  const artistId = searchParams.get('artistId');
  const limit = intParam(searchParams, 'limit', 50, 1, 200);

  if (!/^\d{1,15}$/.test(artistId || '')) {
    return jsonError('Parâmetro "artistId" inválido.', 400);
  }

  const url = new URL('https://itunes.apple.com/lookup');
  url.searchParams.set('id', artistId);
  url.searchParams.set('entity', 'album');
  url.searchParams.set('limit', String(limit));

  try {
    const res = await fetchUpstream(url.toString());
    if (!res.ok) {
      return jsonError(`iTunes respondeu ${res.status}`, 502);
    }
    const data = await res.json();
    return cachedJson(data, TTL);
  } catch (err) {
    return jsonError('Falha ao buscar a discografia.', 502);
  }
}

export const GET = guard('artist-albums', handler, { perMinute: 120 });
