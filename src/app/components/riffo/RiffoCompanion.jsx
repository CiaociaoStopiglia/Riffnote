// src/app/components/riffo/RiffoCompanion.jsx
'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import toast from 'react-hot-toast';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isProUser } from '../../lib/pro';
import { RESERVED_USERNAMES } from '../../lib/profileFields';
import { albumLinkAt, saveAlbumById } from '../../lib/riffoHelp';
import { activeRiffo, getRiffo, RIFFO_SIZES, riffoName, setRiffo, subscribeRiffo } from '../../lib/riffos';
import RiffoActor from './RiffoActor';
import RiffoMenu from './RiffoMenu';
import styles from './RiffoActor.module.css';

// Telas em que ele atrapalharia (login, admin, retrospectiva em tela cheia),
// a casa dos Riffos, onde ele já está no palco, e as telas que ficam sóbrias:
// a home e os perfis (/profile e riffnote.com.br/{username}).
const HIDDEN_ON = /^\/(login|admin|retrospectiva|riffos|profile)(\/|$)/;

function hiddenOn(pathname) {
  if (pathname === '/' || HIDDEN_ON.test(pathname)) return true;
  const parts = pathname.split('/').filter(Boolean);
  return parts.length === 1 && !RESERVED_USERNAMES.includes(parts[0]);
}
const TARGET = 'data-riffo-target';

/** O Riffo que acompanha quem é PRO pelo site, se não estiver desligado. */
export default function RiffoCompanion() {
  const pathname = usePathname();
  const { user } = useAuth();
  const riffo = useSyncExternalStore(subscribeRiffo, getRiffo, () => null);
  const isPro = isProUser(user);
  useShortcut(isPro);
  if (!riffo?.visible || !isPro || hiddenOn(pathname)) return null;
  return <Companion riffo={activeRiffo(riffo)} uid={user.uid} pathname={pathname} />;
}

function isTyping(el) {
  return el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName));
}

/** Shift + R, fora de campo de texto: manda o Riffo pra casa ou chama de volta. */
function useShortcut(enabled) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e) => {
      if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || e.code !== 'KeyR' || isTyping(e.target)) return;
      const riffo = getRiffo();
      setRiffo({ visible: !riffo.visible });
      toast(riffo.visible ? `${riffoName(riffo)} foi pra casa. Shift + R chama de volta.` : `${riffoName(riffo)} voltou!`, {
        id: 'riffo-toggle',
      });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}

function Companion({ riffo, uid, pathname }) {
  const [menu, setMenu] = useState(null); // posição do menu aberto
  const wrapRef = useRef(null);
  const apiRef = useRef(null);
  const targetRef = useRef(null); // capa que está embaixo dele agora

  function highlight(link) {
    if (targetRef.current === link) return;
    targetRef.current?.removeAttribute(TARGET);
    link?.setAttribute(TARGET, '');
    targetRef.current = link;
  }

  useEffect(() => () => targetRef.current?.removeAttribute(TARGET), []);

  const closeMenu = useCallback(() => setMenu(null), []);

  // Mudou de página: o menu fecha.
  // biome-ignore lint/correctness/useExhaustiveDependencies: só interessa a troca de página
  useEffect(() => setMenu(null), [pathname]);

  async function deliver(albumId) {
    const api = apiRef.current;
    try {
      const { album, already } = await saveAlbumById(uid, albumId);
      if (already) {
        api?.setMood('idle');
        api?.say(`${album.title} já está na sua Listenlist`, { ms: 3000, always: true });
        return;
      }
      setRiffo({ saves: getRiffo().saves + 1 });
      api?.celebrate();
      api?.say(`Guardei ${album.title} na Listenlist!`, { ms: 3000, always: true });
    } catch (err) {
      console.error('Riffo não conseguiu guardar o álbum', err);
      api?.setMood('idle');
      api?.say('Não consegui guardar. Tenta de novo?', { ms: 3000, always: true });
    }
  }

  function handleDrop(x, y, thrown) {
    highlight(null);
    const found = thrown ? null : albumLinkAt(x, y);
    if (!found) return false;
    deliver(found.id);
    return true;
  }

  // Abre do lado do Riffo; em tela estreita, em cima ou embaixo dele, onde
  // houver mais espaço.
  function openMenu() {
    const rect = wrapRef.current.parentElement.getBoundingClientRect();
    const { innerWidth, innerHeight } = window;
    const width = Math.min(320, innerWidth - 24);
    const left = [rect.left - width - 12, rect.right + 12].find((x) => x >= 12 && x + width <= innerWidth - 12);
    const below = innerHeight - rect.bottom;
    // Ancorado pela borda mais próxima: o menu cresce sem sair da tela.
    const down = left === undefined ? below > rect.top : rect.top < innerHeight / 2;
    const edge = left === undefined ? (down ? rect.bottom + 12 : innerHeight - rect.top + 12) : down ? rect.top : below;
    const offset = Math.max(12, edge);
    setMenu({
      width,
      left: left ?? (innerWidth - width) / 2,
      [down ? 'top' : 'bottom']: offset,
      maxHeight: innerHeight - offset - 12,
    });
  }

  return (
    <div style={{ display: 'contents', '--riffo-size': `${RIFFO_SIZES[riffo.size].px}px` }}>
      <RiffoActor
        shape={riffo.shape}
        color={riffo.color}
        outfit={riffo.outfit}
        start={riffo}
        follow={riffo.follow && !menu}
        voice={riffo.voice}
        apiRef={apiRef}
        onRest={setRiffo}
        onDragOver={(x, y) => highlight(albumLinkAt(x, y)?.link ?? null)}
        onDrop={handleDrop}
      >
        <span ref={wrapRef}>
          <button type="button" className={styles.menuBtn} onClick={openMenu} aria-label="Pedir ajuda ao Riffo" title="Pedir ajuda">
            <MessageCircle size={14} />
          </button>
        </span>
      </RiffoActor>

      {menu && <RiffoMenu riffo={riffo} uid={uid} style={menu} onClose={closeMenu} />}
    </div>
  );
}
