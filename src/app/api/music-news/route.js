// src/app/api/music-news/route.js
import { cachedJson, fetchUpstream, guard, intParam, jsonError } from '../../lib/apiGuard';

const TTL = 1800; // segundos na CDN

async function handler(request) {
  const { searchParams } = new URL(request.url);
  const limit = intParam(searchParams, 'limit', 20, 1, 50);

  const url = new URL('https://api.currentsapi.services/v1/search');
  url.searchParams.set('keywords', 'música OR music OR álbum OR artista');
  url.searchParams.set('language', 'pt');
  url.searchParams.set('apiKey', process.env.CURRENTS_API_KEY);

  try {
    const res = await fetchUpstream(url.toString());
    const data = await res.json();

    if (!res.ok || data.status !== 'ok') {
      return jsonError('Falha ao buscar notícias.', 502);
    }

    const news = (data.news || []).slice(0, limit).map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      url: item.url,
      image: item.image && item.image !== 'None' ? item.image : null,
      source: item.author || new URL(item.url).hostname.replace('www.', ''),
      publishedAt: item.published,
    }));

    return cachedJson({ news }, TTL);
  } catch (err) {
    return jsonError('Falha ao buscar notícias.', 502);
  }
}

export const GET = guard('music-news', handler, { perMinute: 30 });
