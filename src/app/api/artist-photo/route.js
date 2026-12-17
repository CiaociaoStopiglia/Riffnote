// src/app/api/artist-photo/route.js
import { cachedJson, fetchUpstream, guard, intParam, jsonError, textParam } from '../../lib/apiGuard';

const TTL = 86400; // segundos na CDN

// A Deezer não manda cabeçalho CORS, então precisamos buscar no servidor
// (aqui) em vez de direto do navegador. Não exige chave/login pra busca
// pública de artistas.
async function handler(request) {
  const { searchParams } = new URL(request.url);
  const name = textParam(searchParams, 'name');

  if (!name) {
    return jsonError('Parâmetro "name" é obrigatório.', 400);
  }

  const url = new URL('https://api.deezer.com/search/artist');
  url.searchParams.set('q', name);
  // Padrão 1; a retrospectiva pede alguns pra escolher o homônimo certo.
  const limit = intParam(searchParams, 'limit', 1, 1, 10);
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
    return jsonError('Falha ao buscar foto do artista.', 502);
  }
}

export const GET = guard('artist-photo', handler, { perMinute: 200 });
