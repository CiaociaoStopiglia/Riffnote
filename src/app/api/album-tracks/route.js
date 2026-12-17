// src/app/api/album-tracks/route.js
import { cachedJson, fetchUpstream, guard, jsonError } from '../../lib/apiGuard';

const TTL = 86400; // segundos na CDN

// "lookup" é o endpoint do iTunes pra pegar detalhes de um item específico
// (aqui, um álbum) junto com suas faixas (entity=song), incluindo previewUrl.
async function handler(request) {
  const { searchParams } = new URL(request.url);
  const collectionId = searchParams.get('collectionId');

  if (!/^\d{1,15}$/.test(collectionId || '')) {
    return jsonError('Parâmetro "collectionId" inválido.', 400);
  }

  const lookupUrl = new URL('https://itunes.apple.com/lookup');
  lookupUrl.searchParams.set('id', collectionId);
  lookupUrl.searchParams.set('entity', 'song');

  try {
    const res = await fetchUpstream(lookupUrl.toString());

    if (!res.ok) {
      return jsonError(`iTunes respondeu ${res.status}`, 502);
    }

    const data = await res.json();
    return cachedJson(data, TTL);
  } catch (err) {
    return jsonError('Falha ao buscar as faixas do álbum.', 502);
  }
}

export const GET = guard('album-tracks', handler, { perMinute: 120 });
