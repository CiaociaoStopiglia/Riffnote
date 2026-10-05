// src/app/components/ReviewVotes.jsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { loadReviewVotes, reviewIdOf, voteReview } from '../lib/reviewVotes';
import styles from './ReviewVotes.module.css';

const EMPTY = { likes: 0, dislikes: 0, myVote: 0 };

/** Aplica um voto localmente (pra UI responder antes do Firestore). */
function applyVote(state, value) {
  const prev = state.myVote;
  const next = prev === value ? 0 : value;
  return {
    likes: state.likes - (prev === 1 ? 1 : 0) + (next === 1 ? 1 : 0),
    dislikes: state.dislikes - (prev === -1 ? 1 : 0) + (next === -1 ? 1 : 0),
    myVote: next,
  };
}

/**
 * Votos de uma lista de reviews. reviews: [{ authorUid, albumId, albumTitle }]
 * Devolve { votes, getVotes(authorUid, albumId), vote(review, value), isMine(authorUid) }.
 */
export function useReviewVotes(reviews) {
  const { user } = useAuth();
  const [votes, setVotes] = useState({});

  // Recarrega só quando muda o conjunto de reviews (não a ordem).
  const key = useMemo(
    () => reviews.map((r) => reviewIdOf(r.authorUid, r.albumId)).sort().join('|'),
    [reviews]
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: `key` resume a lista
  useEffect(() => {
    let cancelled = false;
    loadReviewVotes(reviews, user?.uid)
      .then((data) => !cancelled && setVotes(data))
      .catch((err) => console.error('Erro ao carregar votos das reviews:', err));
    return () => {
      cancelled = true;
    };
  }, [key, user?.uid]);

  const getVotes = (authorUid, albumId) => votes[reviewIdOf(authorUid, albumId)] || EMPTY;

  async function vote(review, value) {
    if (!user) {
      toast('Entre na sua conta pra curtir reviews.');
      return;
    }
    const id = reviewIdOf(review.authorUid, review.albumId);
    const before = votes[id] || EMPTY;
    setVotes((v) => ({ ...v, [id]: applyVote(before, value) }));
    try {
      await voteReview({ voter: user, value, ...review });
    } catch (err) {
      setVotes((v) => ({ ...v, [id]: before }));
      toast.error(err.message?.includes('permission') ? 'Não consegui registrar seu voto.' : err.message);
    }
  }

  return { votes, getVotes, vote, isMine: (authorUid) => user?.uid === authorUid };
}

/**
 * Botões 👍/👎 com contador. Na própria review, só mostra os números.
 */
export default function ReviewVoteButtons({ likes, dislikes, myVote, onVote, readOnly = false, size = 'md' }) {
  const cls = (active, kind) =>
    `${styles.btn} ${styles[kind]} ${active ? styles.active : ''} ${size === 'sm' ? styles.sm : ''}`;

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={cls(myVote === 1, 'like')}
        onClick={() => onVote?.(1)}
        disabled={readOnly}
        aria-pressed={myVote === 1}
        aria-label={`Curtir (${likes})`}
      >
        <ThumbsUp size={size === 'sm' ? 13 : 15} />
        <span>{likes}</span>
      </button>
      <button
        type="button"
        className={cls(myVote === -1, 'dislike')}
        onClick={() => onVote?.(-1)}
        disabled={readOnly}
        aria-pressed={myVote === -1}
        aria-label={`Descurtir (${dislikes})`}
      >
        <ThumbsDown size={size === 'sm' ? 13 : 15} />
        <span>{dislikes}</span>
      </button>
    </div>
  );
}
