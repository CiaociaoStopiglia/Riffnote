'use client';

// Enfeites de Natal do site inteiro: neve caindo e alguns easter eggs. Liga/desliga em lib/season.js. Nada aqui toca nos Riffos.
//
// Easter eggs:
//  - digitar "hohoho" fora de um campo de texto: o trenó cruza a tela;
//  - digitar "neve": nevasca por alguns segundos;
//  - às vezes um presente aparece no canto e dá uma música de Natal;
//  - em 24 e 25/12 o site deseja Feliz Natal (uma vez por ano).

import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import styles from './Natal.module.css';

const SONGS = [
  ['All I Want for Christmas Is You', 'Mariah Carey'],
  ['Last Christmas', 'Wham!'],
  ['Então é Natal', 'Simone'],
  ['Fairytale of New York', 'The Pogues e Kirsty MacColl'],
  ['Christmas (Baby Please Come Home)', 'Darlene Love'],
  ['Run Rudolph Run', 'Chuck Berry'],
  ['Happy Xmas (War Is Over)', 'John Lennon e Yoko Ono'],
  ['Feliz Navidad', 'José Feliciano'],
  ['Blue Christmas', 'Elvis Presley'],
  ['Rockin’ Around the Christmas Tree', 'Brenda Lee'],
  ['Jingle Bell Rock', 'Bobby Helms'],
  ['Christmas Wrapping', 'The Waitresses'],
];

const GIFT_KEY = 'rn_natal_presente';
const GREET_KEY = 'rn_natal_feliz';

// Flocos com posição, tamanho e ritmo variados (aleatório só no navegador).
function makeFlakes(n, fast) {
  return Array.from({ length: n }, (_, i) => ({
    id: `${fast ? 'b' : 'f'}${i}`,
    left: Math.random() * 100,
    size: 3 + Math.random() * (fast ? 5 : 4),
    duration: fast ? 3 + Math.random() * 3 : 9 + Math.random() * 10,
    delay: fast ? -Math.random() * 3 : -Math.random() * 18,
    drift: (Math.random() - 0.5) * 80,
    opacity: 0.35 + Math.random() * 0.5,
  }));
}

function Snow({ flakes, className }) {
  return (
    <div className={className} aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          className={styles.flake}
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            '--drift': `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

function isTyping(el) {
  return el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName));
}

export default function Natal() {
  const [flakes, setFlakes] = useState(null);
  const [blizzard, setBlizzard] = useState(null);
  const [sleigh, setSleigh] = useState(0);
  const [gift, setGift] = useState(false);
  const typed = useRef('');
  const timers = useRef([]);

  useEffect(() => {
    setFlakes(makeFlakes(14, false));
    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

    // Feliz Natal em 24 e 25/12, uma vez por ano.
    const now = new Date();
    if (now.getMonth() === 11 && (now.getDate() === 24 || now.getDate() === 25)) {
      try {
        if (localStorage.getItem(GREET_KEY) !== String(now.getFullYear())) {
          localStorage.setItem(GREET_KEY, String(now.getFullYear()));
          later(() => toast('Feliz Natal! Obrigado por guardar sua música aqui.', { icon: '🎄', duration: 5000 }), 1500);
        }
      } catch {}
    }

    // O presente aparece em mais ou menos uma a cada três visitas.
    try {
      if (!sessionStorage.getItem(GIFT_KEY) && Math.random() < 0.35) {
        sessionStorage.setItem(GIFT_KEY, '1');
        later(() => setGift(true), 12000);
      }
    } catch {}

    const onKey = (e) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k.length !== 1) return;
      typed.current = (typed.current + k).slice(-6);
      if (typed.current.endsWith('hohoho')) {
        typed.current = '';
        setSleigh((n) => n + 1);
      } else if (typed.current.endsWith('neve')) {
        typed.current = '';
        setBlizzard(makeFlakes(90, true));
        later(() => setBlizzard(null), 7000);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      for (const t of timers.current) clearTimeout(t);
      timers.current = [];
    };
  }, []);

  const openGift = () => {
    const [song, artist] = SONGS[Math.floor(Math.random() * SONGS.length)];
    setGift(false);
    toast(`Seu presente: ouça "${song}" (${artist}).`, { icon: '🎁', duration: 6000 });
  };

  if (!flakes) return null;

  return (
    <>
      <Snow flakes={flakes} className={styles.snow} />
      {blizzard && <Snow flakes={blizzard} className={styles.snow} />}

      {sleigh > 0 && (
        <div key={sleigh} className={styles.sleigh} aria-hidden="true">
          <span className={styles.sleighRide}>🦌🦌🛷🎅</span>
          <span className={styles.sleighSay}>Ho ho ho!</span>
        </div>
      )}

      {gift && (
        <button type="button" className={styles.gift} onClick={openGift} aria-label="Abrir presente de Natal">
          🎁
        </button>
      )}
    </>
  );
}
