// src/app/lib/profileFields.js
//
// Campos extras do perfil, todos no próprio doc users/{uid}:
//   username      -> '@handle' único, minúsculo (a-z, 0-9, _ e .)
//   pronouns, location, favoriteGenre -> texto livre curto
//   links         -> { website, instagram, x, spotify, lastfm, youtube }
//                    guarda o que a pessoa digitou (@user, user ou URL);
//                    a URL final é montada na hora de exibir.
//   cardTheme     -> id do tema do card (ver cardThemes.js)
import { collection, doc, getDocs, limit, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { updateProfile as updateAuthProfile } from 'firebase/auth';
import { auth, db } from './firebase';
import { CARD_THEME_IDS, DEFAULT_CARD_THEME } from './cardThemes';
import { PROFILE_BG_IDS, DEFAULT_PROFILE_BG } from './profileBg';

export const FIELD_MAX = { displayName: 40, pronouns: 20, location: 40, favoriteGenre: 30, bio: 280 };
export const USERNAME_RE = /^[a-z0-9_.]{3,20}$/;

// Nomes de rota do site — um @username igual a um desses nunca abriria o
// perfil em riffnote.com.br/{username}, porque a rota estática sempre
// ganha da dinâmica. Bloqueado na escolha do @ pra pessoa não achar que
// configurou um link que não funciona (ver [username]/page.jsx).
export const RESERVED_USERNAMES = [
  'admin', 'afinidade', 'album', 'albuns', 'api', 'artista', 'artistas',
  'comunidade', 'configuracoes', 'descobrir', 'enciclopedia', 'lastfm',
  'lista', 'login', 'noticias', 'onboarding', 'privacidade', 'profile',
  'regras', 'retrospectiva', 'rewards', 'riffos', 'robots.txt', 'tierlist', 'usuarios',
];

export const LINK_KINDS = [
  { key: 'instagram', label: 'Instagram', placeholder: '@seuusuario', base: 'https://instagram.com/' },
  { key: 'x', label: 'X / Twitter', placeholder: '@seuusuario', base: 'https://x.com/' },
  { key: 'spotify', label: 'Spotify', placeholder: 'link do seu perfil', base: null },
  { key: 'lastfm', label: 'Last.fm', placeholder: 'seuusuario', base: 'https://www.last.fm/user/' },
  { key: 'youtube', label: 'YouTube', placeholder: '@seucanal', base: 'https://youtube.com/@' },
];

export function normalizeUsername(value) {
  return (value || '').trim().replace(/^@/, '').toLowerCase();
}

/**
 * Link do perfil: riffnote.com.br/{username} pra quem tem @ escolhido,
 * ou /profile/{uid} como antes pra quem ainda não tem.
 */
export function profileHref(profile) {
  return profile?.username ? `/${profile.username}` : `/profile/${profile?.uid}`;
}

function isUrl(value) {
  return /^https?:\/\//i.test(value);
}

/** Valor digitado -> URL clicável (ou null se não der pra montar). */
export function buildLinkUrl(kind, raw) {
  const value = (raw || '').trim();
  if (!value) return null;
  if (kind === 'website') return isUrl(value) ? value : `https://${value}`;
  if (isUrl(value)) return value;
  const def = LINK_KINDS.find((k) => k.key === kind);
  if (!def?.base) return null; // Spotify só aceita link completo
  return def.base + value.replace(/^@/, '');
}

export function websiteLabel(raw) {
  const url = buildLinkUrl('website', raw);
  if (!url) return '';
  try {
    const { host, pathname } = new URL(url);
    return (host.replace(/^www\./, '') + (pathname === '/' ? '' : pathname)).slice(0, 40);
  } catch {
    return raw;
  }
}

export async function isUsernameTaken(username, myUid) {
  const snap = await getDocs(query(collection(db, 'users'), where('username', '==', username), limit(2)));
  return snap.docs.some((d) => d.id !== myUid);
}

/**
 * Salva os campos editáveis do perfil. Lança Error com mensagem amigável
 * quando algo não passa na validação.
 */
export async function saveProfileFields(uid, values) {
  const username = normalizeUsername(values.username);
  if (username && !USERNAME_RE.test(username)) {
    throw new Error('O @ precisa ter de 3 a 20 caracteres: letras minúsculas, números, _ ou .');
  }
  if (username && RESERVED_USERNAMES.includes(username)) {
    throw new Error(`@${username} é reservado pelo site. Tenta outro.`);
  }
  if (username && (await isUsernameTaken(username, uid))) {
    throw new Error(`O @${username} já está em uso. Tenta outro.`);
  }

  const links = {};
  for (const key of ['website', ...LINK_KINDS.map((k) => k.key)]) {
    const v = (values.links?.[key] || '').trim().slice(0, 200);
    if (v) links[key] = v;
  }
  if (links.spotify && !isUrl(links.spotify)) {
    throw new Error('No Spotify, cola o link completo do seu perfil (Compartilhar → Copiar link).');
  }

  const clean = (key) => (values[key] || '').trim().slice(0, FIELD_MAX[key]);
  const data = {
    displayName: clean('displayName'),
    username,
    pronouns: clean('pronouns'),
    location: clean('location'),
    favoriteGenre: clean('favoriteGenre'),
    bio: (values.bio || '').slice(0, FIELD_MAX.bio),
    links,
    cardTheme: CARD_THEME_IDS.includes(values.cardTheme) ? values.cardTheme : DEFAULT_CARD_THEME,
    bgTheme: PROFILE_BG_IDS.includes(values.bgTheme) ? values.bgTheme : DEFAULT_PROFILE_BG,
  };
  if (!data.displayName) throw new Error('O nome não pode ficar vazio.');

  await updateDoc(doc(db, 'users', uid), { ...data, updatedAt: serverTimestamp() });
  if (auth.currentUser && auth.currentUser.displayName !== data.displayName) {
    await updateAuthProfile(auth.currentUser, { displayName: data.displayName });
  }
  return data;
}
