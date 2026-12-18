// src/app/components/riffo/RiffoMenu.jsx
'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { searchAlbums } from '../../lib/musicApi';
import { riffoName, setRiffo } from '../../lib/riffos';
import Suggestion from './Suggestion';
import styles from './RiffoMenu.module.css';

/** O que dá pra pedir ao Riffo em qualquer página. */
export default function RiffoMenu({ riffo, uid, style, onClose }) {
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const [term, setTerm] = useState('');
  const [search, setSearch] = useState({ status: 'idle', albums: [] });

  useEffect(() => {
    const opener = document.activeElement;
    // Com mouse já deixa pronto pra digitar; no celular abriria o teclado.
    const target = window.matchMedia('(hover: hover)').matches ? inputRef.current : panelRef.current;
    target?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    const onDown = (e) => !panelRef.current?.contains(e.target) && onClose();
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
      opener?.focus?.();
    };
  }, [onClose]);

  async function handleSearch(e) {
    e.preventDefault();
    if (!term.trim()) return;
    setSearch({ status: 'loading', albums: [] });
    try {
      const albums = await searchAlbums(term.trim(), { limit: 5 });
      setSearch({ status: 'done', albums: albums.slice(0, 5) });
    } catch {
      setSearch({ status: 'error', albums: [] });
    }
  }

  function turnOff() {
    setRiffo({ visible: false });
    toast(
      (t) => (
        <span className={styles.toast}>
          {riffoName(riffo)} foi pra casa.
          <button
            type="button"
            onClick={() => {
              setRiffo({ visible: true });
              toast.dismiss(t.id);
            }}
          >
            Chamar de volta
          </button>
        </span>
      ),
      { id: 'riffo-toggle', duration: 6000 }
    );
  }

  return (
    <div ref={panelRef} role="dialog" aria-label="Ajuda do Riffo" tabIndex={-1} className={styles.panel} style={style}>
      <div className={styles.header}>
        <span className={styles.title}>{riffoName(riffo)} tá ouvindo</span>
        <button type="button" className={styles.iconBtn} onClick={onClose} aria-label="Fechar">
          <X size={16} />
        </button>
      </div>

      <div className={styles.content}>
        <form className={styles.search} onSubmit={handleSearch}>
          <input
            ref={inputRef}
            type="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Acha um álbum pra mim"
            aria-label="Buscar álbum"
          />
          <button type="submit" aria-label="Buscar" disabled={search.status === 'loading'}>
            <Search size={15} />
          </button>
        </form>

        <div aria-live="polite">
          {search.status === 'loading' && <p className={styles.note}>Procurando…</p>}
          {search.status === 'error' && <p className={styles.note}>A busca falhou. Tenta de novo.</p>}
          {search.status === 'done' && !search.albums.length && <p className={styles.note}>Não achei nada com esse nome.</p>}
          {search.albums.map((album) => (
            <Link key={album.id} href={`/album/${album.id}`} prefetch={false} className={styles.result}>
              {album.artwork ? <img src={album.artwork} alt="" /> : <span className={styles.noCover} />}
              <span>
                <strong>{album.title}</strong>
                {album.artist}
              </span>
            </Link>
          ))}
        </div>

        <Suggestion uid={uid} />

        <p className={styles.note}>Me arraste até a capa de um álbum e solte: eu guardo na sua Listenlist.</p>
      </div>

      <div className={styles.footer}>
        <Link href="/riffos">Trocar de Riffo</Link>
        <button type="button" onClick={turnOff}>
          Desligar
        </button>
      </div>
    </div>
  );
}
