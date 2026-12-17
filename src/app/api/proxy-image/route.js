// src/app/api/proxy-image/route.js
import { NextResponse } from 'next/server';
import { fetchUpstream, guard, jsonError } from '../../lib/apiGuard';

// Usado só pra gerar a imagem de compartilhamento (Stories) — desenhar uma
// imagem de outro domínio (Apple/iTunes) direto num <canvas> "contamina"
// o canvas e impede exportar como arquivo. Buscando aqui no servidor e
// servindo pelo nosso próprio domínio, isso deixa de ser um problema.
//
// Só busca nos domínios abaixo. Sem essa lista, qualquer pessoa usaria o
// site como proxy pra baixar o que quisesse gastando a nossa banda.
const ALLOWED_HOSTS = [
  'mzstatic.com', // capas do iTunes / Apple Music
  'dzcdn.net', // Deezer
  'discogs.com',
  'lastfm.freetls.fastly.net',
  'googleusercontent.com', // foto de quem entra com Google
  'res.cloudinary.com', // fotos enviadas pelo site
];
const IMAGE_TYPE = /^image\/(jpeg|png|webp|gif|avif)\b/i; // SVG fica fora: pode ter script
const MAX_BYTES = 8 * 1024 * 1024;

function parseAllowedUrl(raw) {
  try {
    const url = new URL(raw);
    const allowed = ALLOWED_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`));
    return url.protocol === 'https:' && !url.port && allowed ? url : null;
  } catch {
    return null;
  }
}

/** Lê o corpo aos poucos e desiste assim que passar do limite. */
async function readCapped(res) {
  const chunks = [];
  let size = 0;
  for await (const chunk of res.body) {
    size += chunk.length;
    if (size > MAX_BYTES) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function handler(request) {
  const url = parseAllowedUrl(new URL(request.url).searchParams.get('url'));
  if (!url) return jsonError('URL inválida.', 400);

  try {
    // redirect: 'error' impede que um domínio permitido mande pra outro lugar.
    const res = await fetchUpstream(url, { redirect: 'error' });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !IMAGE_TYPE.test(contentType)) return jsonError('Falha ao buscar a imagem.', 502);

    const body = await readCapped(res);
    if (!body) return jsonError('Imagem grande demais.', 413);

    return new NextResponse(body, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
      },
    });
  } catch (err) {
    return jsonError('Falha ao buscar a imagem.', 502);
  }
}

export const GET = guard('proxy-image', handler, { perMinute: 30 });
