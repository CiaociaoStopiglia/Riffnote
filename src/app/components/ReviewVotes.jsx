// src/app/components/ReviewVotes.jsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { ThumbsDown, ThumbsUp, Smile, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isProUser } from '../lib/pro';
import { loadReviewVotes, reviewIdOf, voteReview, reactToReview, REACTION_KINDS } from '../lib/reviewVotes';
import styles from './ReviewVotes.module.css';

const EMPTY_REACTIONS = Object.fromEntries(REACTION_KINDS.map((r) => [r.key, 0]));
const EMPTY = { likes: 0, dislikes: 0, myVote: 0, reactions: EMPTY_REACTIONS, myReaction: null };

/** Aplica um voto localmente (pra UI responder antes do Firestore). */
function applyVote(state, value) {
  const prev = state.myVote;
  const next = prev === value ? 0 : value;
  return {
    ...state,
    likes: state.likes - (prev === 1 ? 1 : 0) + (next === 1 ? 1 : 0),
    dislikes: state.dislikes - (prev === -1 ? 1 : 0) + (next === -1 ? 1 : 0),
    myVote: next,
  };
}

/** Aplica uma reação extra localmente (pra UI responder antes do Firestore). */
function applyReaction(state, key) {
  const prev = state.myReaction;
  const next = prev === key ? null : key;
  const reactions = { ...state.reactions };
  if (prev) reactions[prev] = Math.max(0, (reactions[prev] || 0) - 1);
  if (next) reactions[next] = (reactions[next] || 0) + 1;
  return { ...state, reactions, myReaction: next };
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

  async function react(review, key) {
    if (!user) {
      toast('Entre na sua conta pra reagir.');
      return;
    }
    if (!isProUser(user)) {
      toast('Reações extras são exclusivas de assinantes PRO.');
      return;
    }
    const id = reviewIdOf(review.authorUid, review.albumId);
    const before = votes[id] || EMPTY;
    setVotes((v) => ({ ...v, [id]: applyReaction(before, key) }));
    try {
      await reactToReview({ voter: user, key, ...review });
    } catch (err) {
      setVotes((v) => ({ ...v, [id]: before }));
      toast.error('Não consegui registrar sua reação.');
    }
  }

  return {
    votes,
    getVotes,
    vote,
    react,
    isPro: isProUser(user),
    isMine: (authorUid) => user?.uid === authorUid,
  };
}

/**
 * Botões 👍/👎 com contador. Na própria review, só mostra os números.
 */
export default function ReviewVoteButtons({
  likes,
  dislikes,
  myVote,
  reactions = EMPTY_REACTIONS,
  myReaction = null,
  onVote,
  onReact,
  isPro = false,
  readOnly = false,
  size = 'md',
}) {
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

      {!readOnly && (
        <div className={`${styles.reactions} ${size === 'sm' ? styles.reactionsSm : ''}`}>
          {REACTION_KINDS.map((r) => {
            const count = reactions[r.key] || 0;
            const active = myReaction === r.key;
            if (!isPro && count === 0 && !active) return null;
            return (
              <button
                key={r.key}
                type="button"
                className={`${styles.reactionBtn} ${active ? styles.reactionActive : ''} ${!isPro ? styles.reactionLocked : ''}`}
                onClick={() => onReact?.(r.key)}
                title={isPro ? r.label : 'Exclusivo PRO'}
                aria-label={`${r.label} (${count})`}
              >
                {!isPro && count === 0 ? <Lock size={10} /> : r.emoji}
                {count > 0 && <span>{count}</span>}
              </button>
            );
          })}
          {!isPro && (
            <span className={styles.reactionsHint} title="Reações extras são exclusivas PRO">
              <Smile size={size === 'sm' ? 13 : 14} />
            </span>
          )}
        </div>
      )}
    </div>
  );
}
