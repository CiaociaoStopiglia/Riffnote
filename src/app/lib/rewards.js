// src/app/lib/rewards.js
//
// Rewards: prêmios grátis que aparecem em datas especiais (os "drops").
// Cada drop fica aberto de `from` a `to`; quem pega um prêmio fica com ele
// pra sempre, mesmo depois que o drop acaba.
//
// No banco, tudo no próprio doc users/{uid} (a pessoa já pode editar o dela):
//   rewards      -> ids dos prêmios pegos
//   rewardTitle  -> id do título em uso no perfil ('' = nenhum)
//   rewardTag    -> id da tag em uso no perfil ('' = nenhuma)
// O tema do perfil usa os campos de sempre (cardTheme e bgTheme), com os ids
// de tema que só aparecem pra quem pegou o prêmio (ver cardThemes/profileBg).
// A roupa do Riffo fica com o resto das escolhas do Riffo, no navegador.
import { arrayUnion, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

/**
 * Datas de prêmio. Pra criar um drop novo: um item aqui e os prêmios dele em
 * REWARDS. `teaser` são as próximas datas que aparecem como surpresa.
 */
export const DROPS = [
  {
    id: 'natal-2026',
    name: 'Natal 2026',
    blurb: 'Gorro, chifres e cachecol pros Riffos, e um perfil todo natalino.',
    from: '2026-12-01',
    to: '2027-01-06',
  },
];

export const TEASERS = [
  { name: 'Carnaval', when: 'fevereiro' },
  { name: 'Dia Mundial do Rock', when: '13 de julho' },
  { name: 'Halloween', when: 'outubro' },
];

/**
 * kind:
 *   outfit -> roupa do Riffo; `slot` (head, face, neck) e `outfit` (o desenho)
 *   title  -> frase curta que aparece acima do nome no perfil
 *   tag    -> selo ao lado do nome no perfil
 *   theme  -> tema do card + fundo da página do perfil
 */
export const REWARDS = [
  { id: 'natal26-gorro', drop: 'natal-2026', kind: 'outfit', slot: 'head', outfit: 'gorro', name: 'Gorro de Noel' },
  { id: 'natal26-chifres', drop: 'natal-2026', kind: 'outfit', slot: 'head', outfit: 'chifres', name: 'Chifres de rena' },
  { id: 'natal26-nariz', drop: 'natal-2026', kind: 'outfit', slot: 'face', outfit: 'nariz', name: 'Nariz de rena' },
  { id: 'natal26-cachecol', drop: 'natal-2026', kind: 'outfit', slot: 'neck', outfit: 'cachecol', name: 'Cachecol listrado' },
  { id: 'natal26-titulo', drop: 'natal-2026', kind: 'title', name: 'Espírito natalino', text: 'Espírito natalino' },
  { id: 'natal26-tag', drop: 'natal-2026', kind: 'tag', name: 'Selo Natal 2026', text: 'Natal 2026' },
  { id: 'natal26-tema', drop: 'natal-2026', kind: 'theme', name: 'Noite Feliz', card: 'noitefeliz', bg: 'noitefeliz' },
];

export const KIND_LABEL = { outfit: 'Roupa de Riffo', title: 'Título do perfil', tag: 'Tag do perfil', theme: 'Tema do perfil' };

export function getReward(id) {
  return REWARDS.find((r) => r.id === id) || null;
}

/** Dia local 'AAAA-MM-DD' (o drop vira à meia-noite de quem está vendo). */
function today(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function isDropOpen(drop, date = new Date()) {
  const day = today(date);
  return day >= drop.from && day <= drop.to;
}

export function openDrops(date = new Date()) {
  return DROPS.filter((d) => isDropOpen(d, date));
}

/** Dias inteiros até o fim do drop (0 = último dia). */
export function daysLeft(drop, date = new Date()) {
  const [y, m, d] = drop.to.split('-').map(Number);
  const end = new Date(y, m - 1, d);
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.max(0, Math.round((end - start) / 86_400_000));
}

/** O que está salvo no perfil, só com ids conhecidos. */
export function rewardsOf(profile) {
  const owned = Array.isArray(profile?.rewards) ? profile.rewards.filter((id) => getReward(id)) : [];
  return {
    owned,
    title: owned.includes(profile?.rewardTitle) ? profile.rewardTitle : '',
    tag: owned.includes(profile?.rewardTag) ? profile.rewardTag : '',
  };
}

/** Título e tag que o perfil mostra (null quando não tem). */
export function profileFlair(profile) {
  const { title, tag } = rewardsOf(profile);
  return { title: getReward(title), tag: getReward(tag) };
}

export async function loadRewards(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : {};
}

/** Pega um prêmio. Só vale enquanto o drop dele está aberto. */
export async function claimReward(uid, id) {
  const reward = getReward(id);
  const drop = DROPS.find((d) => d.id === reward?.drop);
  if (!reward || !drop || !isDropOpen(drop)) throw new Error('Esse prêmio não está mais disponível.');
  await updateDoc(doc(db, 'users', uid), { rewards: arrayUnion(id) });
}

/** Usa ou tira no perfil: título, tag ou tema ('' tira). */
export async function equipProfileReward(uid, kind, id) {
  const reward = id ? getReward(id) : null;
  if (kind === 'title') return updateDoc(doc(db, 'users', uid), { rewardTitle: id || '' });
  if (kind === 'tag') return updateDoc(doc(db, 'users', uid), { rewardTag: id || '' });
  if (kind === 'theme') {
    return updateDoc(doc(db, 'users', uid), {
      cardTheme: reward ? reward.card : 'palco',
      bgTheme: reward ? reward.bg : 'padrao',
    });
  }
  return undefined;
}
