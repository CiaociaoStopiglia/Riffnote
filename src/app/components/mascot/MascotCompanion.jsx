// src/app/components/mascot/MascotCompanion.jsx
'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { Palette } from 'lucide-react';
import { createBody, createRubDetector, launch, stepBody, throwVelocity } from '../../lib/mascotPhysics';
import { getMascot, onMascotReaction, setMascot, subscribeMascot } from '../../lib/mascots';
import Mascot from './Mascot';
import MascotPicker from './MascotPicker';
import Ribbons from './Ribbons';
import styles from './MascotCompanion.module.css';

// Telas em que ele atrapalharia: login, painel e a retrospectiva em tela cheia.
const HIDDEN_ON = /^\/(login|admin|retrospectiva)(\/|$)/;
const MARGIN = 12;
const DRAG_THRESHOLD = 5;
const SLEEP_AFTER_MS = 45_000;
const GESTURES = ['hop', 'tilt', 'wiggle', 'stretch'];
const LAUGHS = ['hahaha!', 'para, para!', 'hihihi', 'aí não!', 'kkkkk', 'cosquinha!'];

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const between = (min, max) => min + Math.random() * (max - min);
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Mostra o mascote nas telas certas, se a pessoa não o escondeu. */
export default function MascotCompanion() {
  const pathname = usePathname();
  const choice = useSyncExternalStore(subscribeMascot, getMascot, () => null);
  if (!choice?.visible || HIDDEN_ON.test(pathname)) return null;
  return <Companion choice={choice} />;
}

function Companion({ choice }) {
  const [mood, setMoodState] = useState('idle');
  const [bubble, setBubble] = useState(null);
  const [gesture, setGesture] = useState({ name: 'hop', id: 0 });
  const [party, setParty] = useState(0); // muda a cada comemoração; 0 = nenhuma
  const [dragging, setDragging] = useState(false);
  const [panel, setPanel] = useState(null); // posição do painel aberto

  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const engineRef = useRef(null); // tudo que muda a cada quadro, fora do React
  const followRef = useRef(choice.follow);

  useEffect(() => {
    followRef.current = choice.follow;
  }, [choice.follow]);

  useEffect(() => {
    const root = rootRef.current;
    const el = bodyRef.current;
    const still = reducedMotion();
    const size = () => root.offsetWidth;
    const bounds = () => ({
      w: Math.max(0, document.documentElement.clientWidth - size() - MARGIN * 2),
      h: Math.max(0, window.innerHeight - size() - MARGIN * 2),
    });

    const saved = getMascot();
    const start = bounds();
    const body = createBody(saved.x * start.w, saved.y * start.h);

    let frame = 0;
    let lastFrame = 0;
    let grab = null; // { id, dx, dy, startX, startY, moved, samples, wasDizzy }
    let pointer = null;
    let moodNow = 'idle';
    let moodTimer = 0;
    let bubbleTimer = 0;
    let partyTimer = 0;
    let lastActive = performance.now();
    let nextGesture = lastActive + between(4000, 8000);

    const tickled = createRubDetector({ turns: 2, distance: 90, windowMs: 700 });
    let shaken = null;

    function setMood(next, ms) {
      clearTimeout(moodTimer);
      moodNow = next;
      setMoodState(next);
      if (ms) moodTimer = setTimeout(() => setMood('idle'), ms);
    }

    function say(text, ms = 1500) {
      clearTimeout(bubbleTimer);
      setBubble(text);
      bubbleTimer = setTimeout(() => setBubble(null), ms);
    }

    const play = (name) => !still && setGesture((g) => ({ name, id: g.id + 1 }));

    function celebrate() {
      clearTimeout(partyTimer);
      setMood('happy', 2900);
      setParty((n) => n + 1);
      partyTimer = setTimeout(() => setParty(0), 3000);
    }

    function tickle() {
      if (moodNow !== 'laugh') say(pick(LAUGHS));
      setMood('laugh', 1100);
    }

    // ---------- movimento ----------
    function paint() {
      root.style.transform = `translate3d(${MARGIN + body.x}px, ${MARGIN + body.y}px, 0)`;
      el.style.transform = `rotate(${body.angle}deg) scale(${1 + body.squash}, ${1 - body.squash})`;
      root.toggleAttribute('data-top', body.y < 34); // sem espaço em cima: fala embaixo
    }

    function look() {
      if (!pointer) return;
      const half = size() / 2;
      const dx = pointer.x - (MARGIN + body.x + half);
      const dy = pointer.y - (MARGIN + body.y + half);
      const distance = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, distance / 220);
      root.style.setProperty('--look-x', `${(dx / distance) * reach * 5}px`);
      root.style.setProperty('--look-y', `${(dy / distance) * reach * 4}px`);
      // O corpo também se inclina um pouco pro lado do mouse.
      root.style.setProperty('--lean', still ? '0deg' : `${(dx / distance) * reach * 7}deg`);
    }

    function rest() {
      const { w, h } = bounds();
      const next = { x: w ? body.x / w : 1, y: h ? body.y / h : 1 };
      const now = getMascot();
      if (Math.abs(next.x - now.x) + Math.abs(next.y - now.y) > 0.002) setMascot(next);
      if (body.hits >= 3) {
        setMood('dizzy', 2200);
        say('tô tonto…');
      }
      body.hits = 0;
    }

    function tick(time) {
      const dt = Math.max(0.001, (time - lastFrame) / 1000);
      lastFrame = time;
      const half = size() / 2;
      const follow =
        followRef.current && pointer?.mouse && !still && !grab
          ? { x: pointer.x - MARGIN - half, y: pointer.y - MARGIN - half }
          : null;
      const drag = grab?.moved ? grab.target : null;
      const moving = stepBody(body, dt, bounds(), { drag, follow });
      paint();
      look();
      root.toggleAttribute('data-walking', !!follow && Math.hypot(body.vx, body.vy) > 40);
      if (moving) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        rest();
      }
    }

    // Só gasta processador enquanto há algo se mexendo.
    function run() {
      if (frame) return;
      lastFrame = performance.now() - 16;
      frame = requestAnimationFrame(tick);
    }

    // ---------- ponteiro ----------
    function wake() {
      lastActive = performance.now();
      if (moodNow === 'sleepy') {
        setMood('surprised', 900);
        say('opa!');
      }
    }

    function onWindowMove(e) {
      wake();
      pointer = { x: e.clientX, y: e.clientY, mouse: e.pointerType === 'mouse' };
      run();
    }

    function onDown(e) {
      if (e.button !== 0 || grab) return;
      el.setPointerCapture(e.pointerId);
      grab = {
        id: e.pointerId,
        dx: e.clientX - body.x,
        dy: e.clientY - body.y,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        target: { x: body.x, y: body.y },
        samples: [],
      };
      shaken = createRubDetector({ turns: 6, distance: 700, windowMs: 1100 });
      body.vx = 0;
      body.vy = 0;
    }

    function onMove(e) {
      if (!grab) {
        // Passar o mouse de um lado pro outro em cima dele é cócega.
        if (e.pointerType === 'mouse' && tickled(e.clientX, e.clientY, e.timeStamp)) tickle();
        return;
      }
      if (e.pointerId !== grab.id) return;
      if (!grab.moved) {
        if (Math.hypot(e.clientX - grab.startX, e.clientY - grab.startY) < DRAG_THRESHOLD) return;
        grab.moved = true;
        setDragging(true);
        setMood('surprised');
      }
      const { w, h } = bounds();
      grab.target = {
        x: Math.min(w, Math.max(0, e.clientX - grab.dx)),
        y: Math.min(h, Math.max(0, e.clientY - grab.dy)),
      };
      grab.samples.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
      if (grab.samples.length > 12) grab.samples.shift();
      if (moodNow !== 'dizzy' && shaken(e.clientX, e.clientY, e.timeStamp)) {
        setMood('dizzy');
        say('tô tonto…');
      }
      run();
    }

    function onUp(e) {
      if (!grab || e.pointerId !== grab.id) return;
      const { moved, samples } = grab;
      grab = null;
      if (!moved) return; // foi clique: o onClick cuida
      setDragging(false);
      const velocity = e.type === 'pointerup' && !still ? throwVelocity(samples, e.timeStamp) : { vx: 0, vy: 0 };
      launch(body, velocity);
      const fast = Math.hypot(velocity.vx, velocity.vy) > 900;
      if (moodNow === 'dizzy') setMood('dizzy', 1800);
      else setMood(fast ? 'surprised' : 'idle', fast ? 1400 : undefined);
      if (fast) say('uhuuul!');
      // O navegador ainda dispara um "click" depois de soltar: ignora esse.
      engineRef.current.skipClick = true;
      setTimeout(() => {
        if (engineRef.current) engineRef.current.skipClick = false;
      }, 50);
      run();
    }

    // ---------- rotina própria ----------
    const routine = setInterval(() => {
      if (document.hidden || grab || frame || moodNow !== 'idle') return;
      const now = performance.now();
      if (now - lastActive > SLEEP_AFTER_MS) {
        setMood('sleepy');
      } else if (now > nextGesture) {
        nextGesture = now + between(5000, 11_000);
        play(pick(GESTURES));
      }
    }, 1000);

    // Enquanto a pessoa escreve um texto, ele pensa junto.
    function onInput(e) {
      wake();
      if (e.target instanceof HTMLTextAreaElement && (moodNow === 'idle' || moodNow === 'thinking')) {
        setMood('thinking', 1600);
      }
    }

    function onResize() {
      const { w, h } = bounds();
      const { x, y } = getMascot();
      if (!grab) Object.assign(body, { x: x * w, y: y * h });
      paint();
    }

    engineRef.current = { tickle, celebrate, play, skipClick: false };
    paint();
    root.style.visibility = 'visible';

    const stopReactions = onMascotReaction((name) => name === 'done' && celebrate());
    window.addEventListener('pointermove', onWindowMove, { passive: true });
    window.addEventListener('wheel', wake, { passive: true });
    window.addEventListener('input', onInput);
    window.addEventListener('resize', onResize);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(routine);
      for (const timer of [moodTimer, bubbleTimer, partyTimer]) clearTimeout(timer);
      stopReactions();
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('wheel', wake);
      window.removeEventListener('input', onInput);
      window.removeEventListener('resize', onResize);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      engineRef.current = null;
    };
  }, []);

  // Abre do lado do mascote; em tela estreita, em cima ou embaixo dele, onde
  // houver mais espaço.
  function openPanel() {
    const rect = rootRef.current.getBoundingClientRect();
    const { innerWidth, innerHeight } = window;
    const width = Math.min(348, innerWidth - 24);
    const left = [rect.left - width - 12, rect.right + 12].find((x) => x >= 12 && x + width <= innerWidth - 12);
    const above = rect.top - 24;
    const below = innerHeight - rect.bottom - 24;
    const beside = left !== undefined;
    const height = Math.min(470, beside ? innerHeight - 24 : Math.max(260, above, below));
    const top = !beside && below > above ? rect.bottom + 12 : beside ? rect.bottom - height : rect.top - height - 12;
    setPanel({
      left: beside ? left : (innerWidth - width) / 2,
      top: Math.max(12, Math.min(top, innerHeight - height - 12)),
      height,
    });
  }

  const closePanel = useCallback(() => setPanel(null), []);

  return (
    <>
      <div ref={rootRef} className={styles.root} style={{ visibility: 'hidden' }}>
        {bubble && !panel && (
          <span key={bubble} className={styles.bubble} aria-hidden="true">
            {bubble}
          </span>
        )}
        {mood === 'sleepy' && (
          <span className={styles.zzz} aria-hidden="true">
            <i>z</i>
            <i>z</i>
            <i>z</i>
          </span>
        )}
        {party > 0 && <Ribbons key={`back-${party}`} layer="back" color={choice.color} />}
        <button
          ref={bodyRef}
          type="button"
          className={`${styles.body} ${dragging ? styles.dragging : ''}`}
          aria-label="Mascote: clique pra fazer cócegas, arraste pra jogar"
          onClick={() => !engineRef.current.skipClick && engineRef.current.tickle()}
        >
          <span className={styles.lean}>
            <span key={gesture.id} className={`${styles.gesture} ${gesture.id ? styles[gesture.name] : styles.arrive}`}>
              <Mascot shape={choice.shape} color={choice.color} mood={mood} animated />
            </span>
          </span>
        </button>
        {party > 0 && <Ribbons key={`front-${party}`} layer="front" color={choice.color} />}
        <button type="button" className={styles.edit} onClick={openPanel} aria-label="Trocar mascote" title="Trocar mascote">
          <Palette size={13} />
        </button>
      </div>

      {panel && (
        <MascotPicker
          choice={choice}
          style={panel}
          onChange={setMascot}
          onPick={(shape) => {
            setMascot({ shape });
            engineRef.current?.celebrate();
          }}
          onHide={() => setMascot({ visible: false })}
          onClose={closePanel}
        />
      )}
    </>
  );
}
