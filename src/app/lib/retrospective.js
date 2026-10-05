// src/app/lib/retrospective.js
//
// Retrospectiva mensal (estilo "Wrapped"). Cada usuário calcula a SUA,
// lendo só os próprios dados — nenhuma regra extra de leitura é necessária:
//   users/{uid}/ratings        -> álbuns avaliados no mês + artista favorito
//   users/{uid}/following      -> quem a pessoa passou a seguir
//   users/{uid}/followers      -> quem passou a seguir a pessoa
//   users/{uid}/activity, trackRatings, listenlist -> dias em que esteve ativa
//   users/{uid}/visits/{YYYY-MM} -> { days: { '05': true, ... } } dias em que abriu o site
//
// A notificação users/{uid}/notifications/retrospectiva-{YYYY-MM} é criada
// pelo próprio usuário (id fixo = idempotente) quando o mês seguinte começa.
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  setDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { dayKey } from './analytics';

// Primeiro mês com retrospectiva. Meses anteriores não geram notificação.
export const FIRST_PERIOD = '2026-09';

const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export function isValidPeriod(period) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(period || '');
}

export function periodLabel(period) {
  const [year, month] = period.split('-').map(Number);
  return { month: MONTHS[month - 1], year };
}

export function daysInPeriod(period) {
  const [year, month] = period.split('-').map(Number);
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

// Limites do mês no fuso de São Paulo (mesmo fuso das métricas do site).
function periodBounds(period) {
  const [year, month] = period.split('-').map(Number);
  const pad = (n) => String(n).padStart(2, '0');
  const next = month === 12 ? `${year + 1}-01` : `${year}-${pad(month + 1)}`;
  return {
    start: Timestamp.fromDate(new Date(`${period}-01T00:00:00-03:00`)),
    end: Timestamp.fromDate(new Date(`${next}-01T00:00:00-03:00`)),
  };
}

export function previousPeriod(date = new Date()) {
  const [year, month] = dayKey(date).split('-').map(Number);
  const y = month === 1 ? year - 1 : year;
  const m = month === 1 ? 12 : month - 1;
  return `${y}-${String(m).padStart(2, '0')}`;
}

// Timestamp do Firestore, Date.now() (seguidores) ou nada.
function toMs(value) {
  if (!value) return null;
  if (typeof value === 'number') return value;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (value instanceof Date) return value.getTime();
  return null;
}

// 'YYYY-MM-DD' -> dia do mês, se cair no período; senão null.
function dayInPeriod(ms, period) {
  if (ms == null) return null;
  const key = dayKey(new Date(ms));
  return key.startsWith(`${period}-`) ? key.slice(8) : null;
}

async function safeDocs(q) {
  try {
    const snap = await getDocs(q);
    return snap.docs;
  } catch {
    return [];
  }
}

function rangeQuery(uid, sub, field, bounds) {
  return query(
    collection(db, 'users', uid, sub),
    where(field, '>=', bounds.start),
    where(field, '<', bounds.end)
  );
}

function pickFavoriteArtist(albums) {
  const byArtist = new Map();
  for (const album of albums) {
    const name = (album.albumArtist || '').trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (!byArtist.has(key)) byArtist.set(key, { name, albums: [], sum: 0 });
    const entry = byArtist.get(key);
    entry.albums.push(album);
    entry.sum += album.rating || 0;
  }

  let best = null;
  for (const entry of byArtist.values()) {
    const avg = entry.sum / entry.albums.length;
    if (
      !best ||
      entry.albums.length > best.albums.length ||
      (entry.albums.length === best.albums.length && avg > best.average)
    ) {
      best = { ...entry, average: avg };
    }
  }
  if (!best) return null;
  return {
    name: best.name,
    count: best.albums.length,
    average: best.average,
    albums: best.albums.slice(0, 6),
    distinctArtists: byArtist.size,
  };
}

function longestStreak(days) {
  const sorted = [...days].map(Number).sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  let prev = null;
  for (const d of sorted) {
    run = prev !== null && d === prev + 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

// "Persona" do mês — um rótulo divertido, como os do Wrapped.
function persona({ albumsCount, averageRating, activeDays, totalDays, newConnections }) {
  if (albumsCount === 0 && activeDays === 0) {
    return { title: 'Em pausa', text: 'Esse mês foi de silêncio. O toca-discos está te esperando.' };
  }
  if (activeDays >= totalDays * 0.6) {
    return { title: 'Morador do Riffnote', text: 'Você praticamente morou aqui esse mês.' };
  }
  if (albumsCount >= 10 && averageRating && averageRating < 3) {
    return { title: 'Crítico implacável', text: 'Muita escuta, pouca paciência pra disco morno.' };
  }
  if (averageRating && averageRating >= 4.3) {
    return { title: 'Coração mole', text: 'Quase tudo que você ouviu virou favorito.' };
  }
  if (newConnections >= 5) {
    return { title: 'Alma da festa', text: 'Música é melhor em boa companhia — e você sabe disso.' };
  }
  if (albumsCount >= 10) {
    return { title: 'Garimpeiro de discos', text: 'Você foi atrás de muita coisa nova esse mês.' };
  }
  return { title: 'Ouvinte atento', text: 'Cada álbum ouvido com calma, do lado A ao lado B.' };
}

async function loadProfiles(uids) {
  const profiles = await Promise.all(
    uids.map(async (uid) => {
      try {
        const snap = await getDoc(doc(db, 'users', uid));
        return snap.exists() ? { uid, ...snap.data() } : { uid };
      } catch {
        return { uid };
      }
    })
  );
  return profiles;
}

export async function computeRetrospective(uid, period) {
  const bounds = periodBounds(period);
  const totalDays = daysInPeriod(period);

  const [ratingDocs, followingDocs, followerDocs, activityDocs, trackDocs, listenDocs, visitsSnap] =
    await Promise.all([
      // Todas as notas: algumas antigas não têm createdAt e caem no updatedAt.
      safeDocs(collection(db, 'users', uid, 'ratings')),
      safeDocs(collection(db, 'users', uid, 'following')),
      safeDocs(collection(db, 'users', uid, 'followers')),
      safeDocs(rangeQuery(uid, 'activity', 'createdAt', bounds)),
      safeDocs(rangeQuery(uid, 'trackRatings', 'updatedAt', bounds)),
      safeDocs(rangeQuery(uid, 'listenlist', 'addedAt', bounds)),
      getDoc(doc(db, 'users', uid, 'visits', period)).catch(() => null),
    ]);

  const activeDays = new Set();
  const markDay = (ms) => {
    const d = dayInPeriod(ms, period);
    if (d) activeDays.add(d);
  };

  // ---- álbuns avaliados ----
  const albums = [];
  for (const d of ratingDocs) {
    const r = d.data();
    const createdMs = toMs(r.createdAt) ?? toMs(r.updatedAt);
    markDay(toMs(r.updatedAt));
    if (dayInPeriod(createdMs, period) && r.rating > 0) {
      markDay(createdMs);
      albums.push({ ...r, ratedAt: createdMs });
    }
  }
  albums.sort((a, b) => b.ratedAt - a.ratedAt);
  const reviewsCount = albums.filter((a) => (a.review || '').trim()).length;
  const averageRating = albums.length ? albums.reduce((s, a) => s + a.rating, 0) / albums.length : null;
  const topAlbum = albums.length
    ? [...albums].sort((a, b) => b.rating - a.rating || b.ratedAt - a.ratedAt)[0]
    : null;

  // ---- amigos ----
  const inPeriod = (d) => dayInPeriod(toMs(d.data().createdAt), period);
  const followedNow = followingDocs.filter(inPeriod).map((d) => d.id);
  const followersNow = followerDocs.filter(inPeriod).map((d) => d.id);
  for (const d of [...followingDocs, ...followerDocs]) {
    if (inPeriod(d)) markDay(toMs(d.data().createdAt));
  }
  const allFollowing = new Set(followingDocs.map((d) => d.id));
  const allFollowers = new Set(followerDocs.map((d) => d.id));
  const newPeople = [...new Set([...followedNow, ...followersNow])];
  const mutual = newPeople.filter((p) => allFollowing.has(p) && allFollowers.has(p));
  // Mostra primeiro as amizades mútuas (as mais "amigas" de verdade).
  const featured = [...mutual, ...newPeople.filter((p) => !mutual.includes(p))].slice(0, 8);
  const people = await loadProfiles(featured);

  // ---- frequência ----
  for (const d of activityDocs) markDay(toMs(d.data().createdAt));
  for (const d of trackDocs) markDay(toMs(d.data().updatedAt));
  for (const d of listenDocs) markDay(toMs(d.data().addedAt));
  const visitDays = visitsSnap?.exists?.() ? Object.keys(visitsSnap.data().days || {}) : [];
  for (const d of visitDays) activeDays.add(d.padStart(2, '0'));

  const favoriteArtist = pickFavoriteArtist(albums);

  const stats = {
    period,
    totalDays,
    albums: albums.slice(0, 12),
    albumsCount: albums.length,
    reviewsCount,
    averageRating,
    topAlbum,
    favoriteArtist,
    friends: {
      newConnections: newPeople.length,
      followed: followedNow.length,
      gainedFollowers: followersNow.length,
      mutual: mutual.length,
      people,
    },
    frequency: {
      activeDays: activeDays.size,
      days: [...activeDays].sort(),
      longestStreak: longestStreak(activeDays),
    },
  };
  stats.persona = persona({
    albumsCount: stats.albumsCount,
    averageRating,
    activeDays: activeDays.size,
    totalDays,
    newConnections: newPeople.length,
  });
  return stats;
}

// ---- frequência: 1 escrita por usuário por dia ----
export async function recordUserVisit(uid) {
  if (!uid) return;
  const today = dayKey();
  const lsKey = `rn_visit_${uid}`;
  try {
    if (localStorage.getItem(lsKey) === today) return;
  } catch {}
  try {
    await setDoc(
      doc(db, 'users', uid, 'visits', today.slice(0, 7)),
      { days: { [today.slice(8)]: true }, updatedAt: serverTimestamp() },
      { merge: true }
    );
    localStorage.setItem(lsKey, today);
  } catch {
    // sem permissão/offline: a frequência ainda sai das outras atividades
  }
}

// ---- notificação ----
export async function ensureRetrospectiveNotification(uid) {
  if (!uid) return;
  const period = previousPeriod();
  if (period < FIRST_PERIOD) return;

  const lsKey = `rn_retro_${period}_${uid}`;
  try {
    if (localStorage.getItem(lsKey)) return;
  } catch {}

  const notifRef = doc(db, 'users', uid, 'notifications', `retrospectiva-${period}`);
  const existing = await getDoc(notifRef);
  if (!existing.exists()) {
    // Quem criou a conta depois do mês não tem retrospectiva dele.
    const userSnap = await getDoc(doc(db, 'users', uid));
    const createdMs = toMs(userSnap.exists() ? userSnap.data().createdAt : null);
    if (createdMs && createdMs >= periodBounds(period).end.toMillis()) {
      try {
        localStorage.setItem(lsKey, 'skip');
      } catch {}
      return;
    }
    await setDoc(notifRef, {
      type: 'retrospective',
      period,
      read: false,
      createdAt: serverTimestamp(),
    });
  }
  try {
    localStorage.setItem(lsKey, 'ok');
  } catch {}
}
