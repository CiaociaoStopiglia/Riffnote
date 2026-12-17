// src/app/lib/riffoHelp.js
//
// O que os Riffos fazem de útil: guardar álbuns e sugerir o que ouvir.
import { addToListenlist, isInListenlist, listListenlist } from './listenlist';
import { fetchAlbumFull, fetchTopAlbums } from './musicApi';
import { listUserRatings } from './ratings';

/** Guarda na Listenlist um álbum conhecido só pelo id (veio do link da capa). */
export async function saveAlbumById(uid, albumId) {
  const { album } = await fetchAlbumFull(albumId);
  if (!album) throw new Error('Álbum não encontrado');
  if (await isInListenlist(uid, album.id)) return { album, already: true };
  await addToListenlist(uid, album);
  return { album, already: false };
}

/**
 * Sugere o que ouvir agora: algo da Listenlist que ainda não tem nota. Sem
 * nada lá, algo do chart que a pessoa não avaliou. `skip` são ids já
 * mostrados. Devolve null se não sobrou nada.
 */
export async function suggestAlbum(uid, skip = []) {
  const [saved, ratings] = await Promise.all([listListenlist(uid), listUserRatings(uid)]);
  const seen = new Set([...ratings.map((r) => String(r.albumId)), ...skip.map(String)]);
  const pickNew = (list) => {
    const fresh = list.filter((a) => a.id && !seen.has(String(a.id)));
    return fresh[Math.floor(Math.random() * fresh.length)] || null;
  };

  const fromList = pickNew(
    saved.map((a) => ({ id: a.albumId, title: a.albumTitle, artist: a.albumArtist, artwork: a.artwork }))
  );
  if (fromList) return { album: fromList, from: 'listenlist' };

  const fromChart = pickNew(await fetchTopAlbums({ limit: 50 }));
  return fromChart ? { album: fromChart, from: 'chart' } : null;
}

const ALBUM_PATH = /^\/album\/([\w-]+)\/?$/;

/** Link de álbum que está nesse ponto da tela, mesmo embaixo do Riffo. */
export function albumLinkAt(x, y) {
  for (const el of document.elementsFromPoint(x, y)) {
    const link = el.closest?.('a[href^="/album/"]');
    const id = link?.getAttribute('href').match(ALBUM_PATH)?.[1];
    if (id) return { link, id };
  }
  return null;
}
