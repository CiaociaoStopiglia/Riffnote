// src/app/api/deezer-album/route.js
import { cachedJson, fetchUpstream, guard, jsonError } from '../../lib/apiGuard';

// As prévias da Deezer são links assinados que vencem: cache curto.
const TTL = 300; // segundos na CDN

// Detalhes de um álbum da Deezer (já inclui a lista de faixas).
async function handler(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id || !/^\d{1,15}$/.test(id)) {
    return jsonError('Parâmetro "id" inválido.', 400);
  }

  try {
    const res = await fetchUpstream(`https://api.deezer.com/album/${id}`);
    if (!res.ok) {
      return jsonError(`Deezer respondeu ${res.status}`, 502);
    }
    const data = await res.json();
    if (data?.error) {
      return jsonError('Álbum não encontrado.', 404);
    }
    return cachedJson(data, TTL, 0);
  } catch (err) {
    return jsonError('Falha ao buscar na Deezer.', 502);
  }
}

export const GET = guard('deezer-album', handler, { perMinute: 120 });
