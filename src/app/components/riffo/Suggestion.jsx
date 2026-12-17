// src/app/components/riffo/Suggestion.jsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { suggestAlbum } from '../../lib/riffoHelp';
import styles from './Suggestion.module.css';

/** Botão "o que eu ouço agora?" e a resposta do Riffo. */
export default function Suggestion({ uid }) {
  const [shown, setShown] = useState([]); // ids já sugeridos
  const [result, setResult] = useState(null); // { album, from } | 'empty' | 'error'
  const [loading, setLoading] = useState(false);

  async function ask() {
    setLoading(true);
    try {
      const next = await suggestAlbum(uid, shown);
      setResult(next || 'empty');
      // Acabaram as novidades: a próxima rodada recomeça do zero.
      setShown(next ? [...shown, next.album.id] : []);
    } catch (err) {
      console.error('Riffo não conseguiu sugerir', err);
      setResult('error');
    } finally {
      setLoading(false);
    }
  }

  const album = result?.album;
  const label = loading ? 'Escolhendo…' : album ? 'Outro' : 'O que eu ouço agora?';

  return (
    <div className={styles.wrap} aria-live="polite">
      {album && (
        <Link href={`/album/${album.id}`} prefetch={false} className={styles.album}>
          {album.artwork && <img src={album.artwork} alt="" className={styles.cover} />}
          <span className={styles.info}>
            <span className={styles.from}>
              {result.from === 'listenlist' ? 'Tá esperando na sua Listenlist' : 'Em alta, e você ainda não avaliou'}
            </span>
            <span className={styles.title}>{album.title}</span>
            <span className={styles.artist}>{album.artist}</span>
          </span>
        </Link>
      )}
      {result === 'empty' && <p className={styles.note}>Você já passou por tudo que eu tinha. Guarde mais álbuns na Listenlist.</p>}
      {result === 'error' && <p className={styles.note}>Não consegui olhar seus álbuns. Tenta de novo.</p>}
      <button type="button" className={styles.ask} onClick={ask} disabled={loading}>
        {label}
      </button>
    </div>
  );
}
