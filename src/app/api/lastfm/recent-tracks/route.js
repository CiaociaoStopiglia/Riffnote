// src/app/api/lastfm/recent-tracks/route.js
import { cachedJson, fetchUpstream, guard, intParam, jsonError, textParam } from '../../../lib/apiGuard';

const TTL = 30; // segundos na CDN

async function handler(request) {
  const { searchParams } = new URL(request.url);
  const username = textParam(searchParams, 'username', 40);
  const limit = intParam(searchParams, 'limit', 25, 1, 50);

  if (!username) {
    return jsonError('Parâmetro "username" é obrigatório.', 400);
  }

  const url = new URL('https://ws.audioscrobbler.com/2.0/');
  url.searchParams.set('method', 'user.getrecenttracks');
  url.searchParams.set('user', username);
  url.searchParams.set('api_key', process.env.LASTFM_API_KEY);
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', String(limit));

  try {
    const res = await fetchUpstream(url.toString());
    const data = await res.json();

    if (data.error) {
      // erro 6 do Last.fm = usuário não encontrado
      const message = data.error === 6 ? 'Usuário do Last.fm não encontrado.' : data.message;
      return jsonError(message, 404);
    }

    return cachedJson(data, TTL);
  } catch (err) {
    return jsonError('Falha ao buscar no Last.fm.', 502);
  }
}

export const GET = guard('lastfm/recent-tracks', handler, { perMinute: 60 });
