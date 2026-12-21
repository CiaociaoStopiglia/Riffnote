'use client';

// Liga o pacote do Riffo (repositório privado `riffo`) ao Riffnote: busca,
// Listenlist e notas vêm do Firebase, os avisos são os do site e só quem é
// PRO tem um Riffo andando pela tela. O resto mora no pacote.
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import toast from 'react-hot-toast';
import { RiffoCompanion, RiffoProvider } from 'riffo';
import { useAuth } from '../context/AuthContext';
import { fetchRecentTracks, getLastfmUsername } from '../lib/lastfm';
import { addToListenlist, isInListenlist, listListenlist } from '../lib/listenlist';
import { fetchAlbumFull, fetchTopAlbums, searchAlbums } from '../lib/musicApi';
import { isProUser } from '../lib/pro';
import { RESERVED_USERNAMES } from '../lib/profileFields';
import { getUserRating, listUserRatings, rateAlbum } from '../lib/ratings';
import styles from './SiteRiffo.module.css';

// Telas em que ele atrapalharia (login, admin, retrospectiva em tela cheia),
// a casa dos Riffos, onde ele já está no palco, e as telas que ficam sóbrias:
// a home e os perfis (/profile e riffnote.com.br/{username}).
const HIDDEN_ON = /^\/(login|admin|retrospectiva|riffos|profile)(\/|$)/;

function hiddenOn(pathname) {
  if (pathname === '/' || HIDDEN_ON.test(pathname)) return true;
  const parts = pathname.split('/').filter(Boolean);
  return parts.length === 1 && !RESERVED_USERNAMES.includes(parts[0]);
}

function Link(props) {
  return <NextLink prefetch={false} {...props} />;
}

/** Aviso do site; `action` vira um botão dentro dele. */
function notify(message, { id, duration, action } = {}) {
  if (!action) return toast(message, { id, duration });
  return toast(
    (t) => (
      <span className={styles.toast}>
        {message}
        <button
          type="button"
          onClick={() => {
            action.onClick();
            toast.dismiss(t.id);
          }}
        >
          {action.label}
        </button>
      </span>
    ),
    { id, duration }
  );
}

function servicesFor(uid) {
  const base = {
    Link,
    notify,
    albumHref: (album) => `/album/${album.id}`,
    riffosHref: '/riffos',
    searchAlbums: (term, { limit = 5 } = {}) => searchAlbums(term, { limit }),
    getAlbum: async (id) => (await fetchAlbumFull(id)).album ?? null,
    topAlbums: () => fetchTopAlbums({ limit: 50 }),
    getRating: async () => null,
    rateAlbum: async () => {
      throw new Error('Entre na sua conta pra dar nota.');
    },
  };
  if (!uid) return base;

  // Usuário do Last.fm, buscado uma vez só (null se não conectou).
  let lastfmUser;
  const lastfm = () => {
    lastfmUser ??= getLastfmUsername(uid).catch(() => null);
    return lastfmUser;
  };

  return {
    ...base,
    isSaved: (album) => isInListenlist(uid, album.id),
    saveAlbum: (album) => addToListenlist(uid, album),
    listSaved: async () =>
      (await listListenlist(uid)).map((a) => ({
        id: a.albumId,
        title: a.albumTitle,
        artist: a.albumArtist,
        artwork: a.artwork,
      })),
    listRatedIds: async () => (await listUserRatings(uid)).map((r) => r.albumId),
    getRating: async (album) => (await getUserRating(uid, album.id))?.rating ?? null,
    // Nota rápida: mantém a resenha que já existia (sem ela, seria apagada).
    rateAlbum: async (album, rating) => {
      const current = await getUserRating(uid, album.id);
      await rateAlbum(uid, album, rating, current?.review ?? '');
    },
    nowPlaying: async () => {
      const username = await lastfm();
      if (!username) return null;
      const [track] = await fetchRecentTracks(username, 1);
      if (!track?.nowPlaying) return null;
      return { title: track.title, artist: track.artist, album: track.album, artwork: track.artwork };
    },
  };
}

/** Envolve o site: os serviços do Riffo e o Riffo que acompanha quem é PRO. */
export default function SiteRiffo({ children }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const services = useMemo(() => servicesFor(uid), [uid]);

  return (
    <RiffoProvider services={services}>
      {children}
      <RiffoCompanion enabled={isProUser(user)} hidden={hiddenOn(pathname)} page={pathname} />
    </RiffoProvider>
  );
}
