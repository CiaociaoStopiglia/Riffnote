// src/app/components/profile/ProfileReviews.jsx
'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Quote } from 'lucide-react';
import StarRating from '../StarRating';
import styles from './ProfileReviews.module.css';

const SORTS = [
  { key: 'recent', label: 'Recentes' },
  { key: 'best', label: 'Maior nota' },
  { key: 'worst', label: 'Menor nota' },
];

// Reviews acima disso aparecem cortadas, com "ler mais".
const LONG_REVIEW = 260;

const toMillis = (ts) => (ts?.seconds ? ts.seconds * 1000 : 0);

function formatDate(ts) {
  const ms = toMillis(ts);
  if (!ms) return '';
  return new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

/** Só as avaliações que têm texto, na ordem escolhida. */
export function onlyReviews(ratings) {
  return (ratings || []).filter((r) => (r.review || '').trim());
}

function ReviewCard({ item }) {
  const [expanded, setExpanded] = useState(false);
  const text = item.review.trim();
  const isLong = text.length > LONG_REVIEW;

  return (
    <article className={styles.card}>
      <Link href={`/album/${item.albumId}`} className={styles.cover}>
        {item.artwork ? <img src={item.artwork} alt={item.albumTitle} /> : <span className={styles.coverFallback} />}
      </Link>

      <div className={styles.body}>
        <div className={styles.head}>
          <div className={styles.titles}>
            <Link href={`/album/${item.albumId}`} className={styles.title}>
              {item.albumTitle}
            </Link>
            <span className={styles.artist}>{item.albumArtist}</span>
          </div>
          <span className={styles.score}>{Number(item.rating).toFixed(1)}</span>
        </div>

        <div className={styles.meta}>
          <StarRating value={item.rating} readOnly size={13} />
          {formatDate(item.updatedAt) && <span className={styles.date}>{formatDate(item.updatedAt)}</span>}
        </div>

        <blockquote className={`${styles.text} ${isLong && !expanded ? styles.textClamped : ''}`}>
          <Quote size={14} className={styles.quoteIcon} aria-hidden="true" />
          {text}
        </blockquote>
        {isLong && (
          <button type="button" className={styles.more} onClick={() => setExpanded((v) => !v)}>
            {expanded ? 'mostrar menos' : 'ler mais'}
          </button>
        )}

        {item.tags?.length > 0 && (
          <div className={styles.tags}>
            {item.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

/**
 * Aba "Reviews" do perfil: as avaliações que vieram com texto.
 * ratings: lista de users/{uid}/ratings (já carregada pela página).
 */
export default function ProfileReviews({ ratings, emptyText }) {
  const [sort, setSort] = useState('recent');

  const reviews = useMemo(() => {
    const list = onlyReviews(ratings);
    if (sort === 'best') return list.sort((a, b) => b.rating - a.rating || toMillis(b.updatedAt) - toMillis(a.updatedAt));
    if (sort === 'worst') return list.sort((a, b) => a.rating - b.rating || toMillis(b.updatedAt) - toMillis(a.updatedAt));
    return list.sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
  }, [ratings, sort]);

  if (reviews.length === 0) {
    return <div className={styles.empty}>{emptyText}</div>;
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <h2 className={styles.heading}>
          Reviews <span>{reviews.length}</span>
        </h2>
        <div className={styles.sorts}>
          {SORTS.map((s) => (
            <button
              key={s.key}
              type="button"
              className={`${styles.sortBtn} ${sort === s.key ? styles.sortBtnActive : ''}`}
              onClick={() => setSort(s.key)}
              aria-pressed={sort === s.key}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.list}>
        {reviews.map((item) => (
          <ReviewCard key={item.albumId} item={item} />
        ))}
      </div>
    </div>
  );
}
