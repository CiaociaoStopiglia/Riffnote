// src/app/lib/tastePlaylist.js
//
// "Playlist a partir das suas notas" (recurso PRO): olha os álbuns que você
// deu 5 estrelas, pega os artistas favoritos e busca outros álbuns deles
// que você ainda não avaliou. Não manda nada pro Spotify — monta uma lista
// normal do Riffnote (ver lib/lists.js) com o resultado.
import { searchAlbums } from './musicApi';

const MIN_SOURCE_ALBUMS = 3;
const MAX_ARTISTS = 6;
const MAX_RESULTS = 20;

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

/** Artistas com mais álbuns de 5 estrelas primeiro. */
function topArtistsFrom(albums) {
  const byArtist = new Map();
  for (const a of albums) {
    const name = (a.albumArtist || '').trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (!byArtist.has(key)) byArtist.set(key, { name, count: 0 });
    byArtist.get(key).count += 1;
  }
  return [...byArtist.values()].sort((a, b) => b.count - a.count).slice(0, MAX_ARTISTS);
}

/**
 * ratedAlbums: tudo que a pessoa já avaliou (users/{uid}/ratings), pra não
 * sugerir de novo o que ela já ouviu.
 * Retorna { albums, sourceCount } — sourceCount é quantos 5 estrelas entraram
 * na conta (útil pra avisar se tiver poucos).
 */
export async function buildTastePlaylist(ratedAlbums) {
  const fiveStars = ratedAlbums.filter((a) => a.rating >= 5);
  if (fiveStars.length < MIN_SOURCE_ALBUMS) {
    return { albums: [], sourceCount: fiveStars.length };
  }

  const ratedIds = new Set(ratedAlbums.map((a) => String(a.albumId)));
  const artists = topArtistsFrom(fiveStars);

  const perArtist = await Promise.all(
    artists.map((artist) =>
      searchAlbums(artist.name, { limit: 10 })
        .then((results) =>
          results.filter(
            (a) => a.artist?.toLowerCase() === artist.name.toLowerCase() && !ratedIds.has(String(a.id))
          )
        )
        .catch(() => [])
    )
  );

  const seen = new Set();
  const pool = [];
  for (const list of perArtist) {
    for (const album of list) {
      const id = String(album.id);
      if (seen.has(id)) continue;
      seen.add(id);
      pool.push(album);
    }
  }

  const albums = shuffle(pool)
    .slice(0, MAX_RESULTS)
    .map((a) => ({ id: a.id, title: a.title, artist: a.artist, artwork: a.artwork || null }));

  return { albums, sourceCount: fiveStars.length };
}
