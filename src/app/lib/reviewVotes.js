// src/app/lib/reviewVotes.js
//
// Curtir / descurtir reviews.
//
// Modelo de dados no Firestore:
//   reviewVotes/{reviewId}              -> { authorUid, albumId, likes, dislikes }
//   users/{uid}/reviewVotes/{reviewId}  -> { value: 1 | -1, createdAt }  (voto de {uid})
//
// reviewId = `${authorUid}_${albumId}` (a review é users/{authorUid}/ratings/{albumId}).
// Os contadores ficam fora do doc da review pra ninguém precisar escrever
// no ratings de outra pessoa; o voto fica no doc de quem votou (dá pra ler
// "meus votos" sem query cruzada). Regras: firestore-reviews.rules.
import {
  collection,
  doc,
  documentId,
  getDocs,
  increment,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import { createNotification } from './notifications';

export function reviewIdOf(authorUid, albumId) {
  return `${authorUid}_${albumId}`;
}

// Firestore aceita no máximo 30 valores num `in`.
async function getDocsByIds(col, ids) {
  const out = {};
  const unique = [...new Set(ids)];
  for (let i = 0; i < unique.length; i += 30) {
    const chunk = unique.slice(i, i + 30);
    const snap = await getDocs(query(col, where(documentId(), 'in', chunk)));
    for (const d of snap.docs) out[d.id] = d.data();
  }
  return out;
}

/**
 * Contadores + o voto de `myUid` (se logado) pra uma lista de reviews.
 * reviews: [{ authorUid, albumId }]
 * -> { [reviewId]: { likes, dislikes, myVote: 1 | -1 | 0 } }
 */
export async function loadReviewVotes(reviews, myUid) {
  const ids = reviews.map((r) => reviewIdOf(r.authorUid, r.albumId));
  if (ids.length === 0) return {};

  const [counts, mine] = await Promise.all([
    getDocsByIds(collection(db, 'reviewVotes'), ids),
    myUid ? getDocsByIds(collection(db, 'users', myUid, 'reviewVotes'), ids) : {},
  ]);

  const result = {};
  for (const id of ids) {
    result[id] = {
      likes: Math.max(0, counts[id]?.likes || 0),
      dislikes: Math.max(0, counts[id]?.dislikes || 0),
      myVote: mine[id]?.value || 0,
    };
  }
  return result;
}

/**
 * Registra o voto. Clicar de novo no mesmo botão desfaz; clicar no outro troca.
 * value: 1 (curtir) | -1 (descurtir). Devolve o novo myVote (1 | -1 | 0).
 */
export async function voteReview({ voter, authorUid, albumId, albumTitle, value }) {
  if (!voter?.uid) throw new Error('Entre na sua conta pra votar.');
  if (voter.uid === authorUid) throw new Error('Você não pode votar na própria review.');

  const reviewId = reviewIdOf(authorUid, albumId);
  const countsRef = doc(db, 'reviewVotes', reviewId);
  const myVoteRef = doc(db, 'users', voter.uid, 'reviewVotes', reviewId);

  const { previous, next } = await runTransaction(db, async (tx) => {
    const mySnap = await tx.get(myVoteRef);
    const prev = mySnap.exists() ? mySnap.data().value : 0;
    const nxt = prev === value ? 0 : value;

    const delta = { likes: 0, dislikes: 0 };
    if (prev === 1) delta.likes -= 1;
    if (prev === -1) delta.dislikes -= 1;
    if (nxt === 1) delta.likes += 1;
    if (nxt === -1) delta.dislikes += 1;

    tx.set(
      countsRef,
      {
        authorUid,
        albumId: String(albumId),
        likes: increment(delta.likes),
        dislikes: increment(delta.dislikes),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    if (nxt === 0) tx.delete(myVoteRef);
    else tx.set(myVoteRef, { value: nxt, authorUid, albumId: String(albumId), createdAt: serverTimestamp() });

    return { previous: prev, next: nxt };
  });

  // Só avisa o autor em curtida nova (descurtida não gera notificação).
  if (next === 1 && previous !== 1) {
    createNotification(authorUid, {
      type: 'review_like',
      fromUid: voter.uid,
      fromName: voter.displayName || voter.email || 'alguém',
      fromPhoto: voter.photoURL || null,
      albumId: String(albumId),
      albumTitle: albumTitle || '',
    }).catch(() => {});
  }

  return next;
}
