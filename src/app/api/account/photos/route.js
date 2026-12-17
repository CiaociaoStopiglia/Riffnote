// src/app/api/account/photos/route.js
//
// Apaga do Cloudinary as fotos de perfil e banner de quem está excluindo a
// conta. Precisa ser no servidor: apagar exige a chave secreta do Cloudinary.
// O uid vem do token de login verificado pelo Firebase, nunca do pedido, então
// cada pessoa só consegue apagar as próprias fotos.
import { fetchUpstream, guard, jsonError } from '../../../lib/apiGuard';

const MAX_PAGES = 10;

async function uidFromToken(request) {
  const idToken = request.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!idToken) return null;

  const res = await fetchUpstream(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}`,
    {
      method: 'POST',
      // Se a chave do Firebase for limitada por site, ela confere o Referer.
      headers: { 'Content-Type': 'application/json', Referer: new URL(request.url).origin },
      body: JSON.stringify({ idToken }),
    }
  );
  if (!res.ok) return null;
  const uid = (await res.json()).users?.[0]?.localId;
  // O uid vira parte de um caminho no Cloudinary: só formato esperado.
  return /^[\w-]{6,128}$/.test(uid || '') ? uid : null;
}

async function deletePrefix(prefix) {
  const { NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  const auth = Buffer.from(`${CLOUDINARY_API_KEY}:${CLOUDINARY_API_SECRET}`).toString('base64');
  let cursor = null;

  for (let page = 0; page < MAX_PAGES; page++) {
    const url = new URL(`https://api.cloudinary.com/v1_1/${cloud}/resources/image/upload`);
    url.searchParams.set('prefix', prefix);
    url.searchParams.set('invalidate', 'true'); // tira também da CDN
    if (cursor) url.searchParams.set('next_cursor', cursor);

    const res = await fetchUpstream(url, { method: 'DELETE', headers: { Authorization: `Basic ${auth}` } });
    if (!res.ok) throw new Error(`Cloudinary respondeu ${res.status}`);
    cursor = (await res.json()).next_cursor;
    if (!cursor) return;
  }
  throw new Error('Cloudinary: fotos demais pra apagar de uma vez');
}

async function handler(request) {
  if (!process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    console.error('[api/account/photos] CLOUDINARY_API_KEY/SECRET não configurados');
    return jsonError('Exclusão de fotos não configurada.', 503);
  }

  const uid = await uidFromToken(request);
  if (!uid) return jsonError('Entre na sua conta de novo.', 401);

  // A barra no final é essencial: sem ela, "abc" apagaria também "abcd".
  await deletePrefix(`riffnote/avatars/${uid}/`);
  await deletePrefix(`riffnote/banners/${uid}/`);
  return Response.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}

export const DELETE = guard('account/photos', handler, { perMinute: 5 });
