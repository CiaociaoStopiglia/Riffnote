// src/app/components/AlbumReviews.jsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Spin } from 'antd';
import { listAlbumRatings } from '../lib/ratings';
import StarRating from './StarRating';
import AvatarFrame from './AvatarFrame';
import ReviewVoteButtons, { useReviewVotes } from './ReviewVotes';
import styles from './AlbumReviews.module.css';

const INITIAL_VISIBLE = 3;
const LOAD_MORE_STEP = 5;

export default function AlbumReviews({ albumId, albumTitle = '', refreshKey = 0 }) {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(INITIAL_VISIBLE);

  // Só avaliação com texto pode ser curtida/descurtida.
  const voteTargets = useMemo(
    () => ratings.filter((r) => r.review).map((r) => ({ authorUid: r.uid, albumId, albumTitle })),
    [ratings, albumId, albumTitle]
  );
  const { getVotes, vote, react, isPro, isMine } = useReviewVotes(voteTargets);

  // refreshKey muda quando a pessoa salva/remove a própria nota, pra lista
  // refletir na hora.
  useEffect(() => {
    if (!albumId) return;
    let cancelled = false;
    setLoading(true);
    listAlbumRatings(albumId)
      .then((data) => {
        if (!cancelled) setRatings(data);
      })
      .catch((err) => {
        console.error('Erro ao carregar avaliações do álbum:', err);
        if (!cancelled) setRatings([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [albumId, refreshKey]);

  if (loading) {
    return (
      <div className={styles.loading}>
        <Spin size="small" /> carregando avaliações…
      </div>
    );
  }

  if (ratings.length === 0) return null;

  const shown = ratings.slice(0, visible);
  const hasMore = ratings.length > visible;

  return (
    <div className={styles.wrap}>
      <div className={styles.title}>
        Avaliações <span className={styles.count}>{ratings.length}</span>
      </div>

      <div className={`${styles.list} ${hasMore ? styles.listFaded : ''}`}>
        {shown.map((r) => (
          <div key={r.uid} className={`${styles.item} ${r.review && r.isPro ? styles.itemPro : ''}`}>
            <Link href={`/profile/${r.uid}`} prefetch={false} className={styles.avatarLink}>
              <AvatarFrame frame={r.avatarFrame}>
                {r.photoURL ? (
                  <img src={r.photoURL} alt={r.displayName} className={styles.avatar} />
                ) : (
                  <span className={styles.avatarFallback}>
                    {r.displayName.charAt(0).toUpperCase()}
                  </span>
                )}
              </AvatarFrame>
            </Link>

            <div className={styles.body}>
              <div className={styles.head}>
                <Link href={`/profile/${r.uid}`} prefetch={false} className={styles.name}>
                  {r.displayName}
                </Link>
                {r.review && r.isPro && <span className={styles.proTag}>crítico PRO</span>}
                <StarRating value={r.rating} readOnly size={13} />
                <span className={styles.score}>{r.rating}/5</span>
              </div>
              {r.review && (
                <>
                  <p className={styles.review}>{r.review}</p>
                  <div className={styles.votes}>
                    <ReviewVoteButtons
                      {...getVotes(r.uid, albumId)}
                      onVote={(value) => vote({ authorUid: r.uid, albumId, albumTitle }, value)}
                      onReact={(key) => react({ authorUid: r.uid, albumId, albumTitle }, key)}
                      isPro={isPro}
                      readOnly={isMine(r.uid)}
                      size="sm"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {hasMore && (
        <button
          type="button"
          className={styles.moreBtn}
          onClick={() => setVisible((v) => v + LOAD_MORE_STEP)}
        >
          ver mais
        </button>
      )}
    </div>
  );
}
