// src/app/api/deezer-search/route.js
import { cachedJson, fetchUpstream, guard, intParam, jsonError, textParam } from '../../lib/apiGuard';

const TTL = 3600; // segundos na CDN

// Busca álbuns na Deezer (sem chave). Aceita `artist` + `album` pra busca
// precisa por campo, ou `term` pra busca livre.
async function handler(request) {
  const { searchParams } = new URL(request.url);
  const term = textParam(searchParams, 'term');
  const artist = textParam(searchParams, 'artist');
  const album = textParam(searchParams, 'album');
  const limit = intParam(searchParams, 'limit', 10, 1, 100);

  let q = term;
  if (artist && album) q = `artist:"${artist}" album:"${album}"`;

  if (!q) {
    return jsonError('Informe "term" ou "artist" + "album".', 400);
  }

  const url = new URL('https://api.deezer.com/search/album');
  url.searchParams.set('q', q);
  url.searchParams.set('limit', String(limit));

  try {
    const res = await fetchUpstream(url.toString());
    if (!res.ok) {
      return jsonError(`Deezer respondeu ${res.status}`, 502);
    }
    const data = await res.json();
    // Cota estourada na Deezer vem como status 200 + { error }: não pode ir pro cache.
    if (data?.error) return jsonError('Deezer indisponível agora.', 502);
    return cachedJson(data, TTL);
  } catch (err) {
    return jsonError('Falha ao buscar na Deezer.', 502);
  }
}

export const GET = guard('deezer-search', handler, { perMinute: 120 });
