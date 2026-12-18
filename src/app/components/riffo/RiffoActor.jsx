// src/app/components/riffo/RiffoActor.jsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { createBody, createRubDetector, glideVelocity, launch, stepBody, throwVelocity } from '../../lib/riffoPhysics';
import { onRiffoReaction, RIFFOS } from '../../lib/riffos';
import Ribbons from './Ribbons';
import Riffo from './Riffo';
import styles from './RiffoActor.module.css';

const DRAG_THRESHOLD = 5;
const SLEEP_AFTER_MS = 45_000;
const GESTURES = ['hop', 'tilt', 'wiggle', 'stretch'];
const NO_VELOCITY = { vx: 0, vy: 0 };

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const between = (min, max) => min + Math.random() * (max - min);

/**
 * Um Riffo vivo: cócegas, arremesso, olhos no mouse, sono. Vive na tela toda
 * ou, com `areaRef`, dentro de um elemento (que precisa de position: relative).
 *
 * start   lugar inicial, em frações do espaço livre      gravity px/s², cai no chão
 * onRest  recebe o novo lugar quando ele para            apiRef  { celebrate, say, setMood }
 * onDragOver(x, y)  a cada passo na mão da pessoa        onDrop(x, y) => true: não arremessa,
 *                                                        volta pra onde estava
 */
export default function RiffoActor({
  shape,
  color,
  outfit = null,
  start,
  areaRef,
  margin = 12,
  gravity = 0,
  follow = false,
  voice = true,
  onRest,
  onDragOver,
  onDrop,
  apiRef,
  className = '',
  children,
}) {
  const [mood, setMoodState] = useState('idle');
  const [bubble, setBubble] = useState(null);
  const [gesture, setGesture] = useState({ name: 'hop', id: 0 });
  const [party, setParty] = useState(0); // muda a cada comemoração; 0 = nenhuma
  const [dragging, setDragging] = useState(false);

  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  // O motor roda fora do React e lê daqui sempre os valores mais novos.
  const latest = useRef({});
  useEffect(() => {
    latest.current = { shape, follow, voice, onRest, onDragOver, onDrop };
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: o motor liga uma vez só; o que muda vem de `latest`
  useEffect(() => {
    const root = rootRef.current;
    const el = bodyRef.current;
    const area = areaRef?.current ?? null;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = () => root.offsetWidth;
    const origin = () => (area ? area.getBoundingClientRect() : { left: 0, top: 0 });
    const bounds = () => ({
      w: Math.max(0, (area ?? document.documentElement).clientWidth - size() - margin * 2),
      h: Math.max(0, (area ? area.clientHeight : window.innerHeight) - size() - margin * 2),
    });

    let place = start;
    const free = bounds();
    const body = createBody(place.x * free.w, place.y * free.h);

    let frame = 0;
    let lastFrame = 0;
    let grab = null;
    let pointer = null;
    let moodNow = 'idle';
    let moodTimer = 0;
    let bubbleTimer = 0;
    let partyTimer = 0;
    let skipClick = false;
    let shaken = null;
    let lastActive = performance.now();
    let nextGesture = lastActive + between(4000, 8000);
    const tickled = createRubDetector({ turns: 2, distance: 90, windowMs: 700 });

    function setMood(next, ms) {
      clearTimeout(moodTimer);
      moodNow = next;
      setMoodState(next);
      if (ms) moodTimer = setTimeout(() => setMood('idle'), ms);
    }

    // `always`: recado que a pessoa pediu, aparece mesmo com a fala desligada.
    function say(text, { ms = 1600, always = false } = {}) {
      if (!latest.current.voice && !always) return;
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
      if (moodNow !== 'laugh') say(pick(RIFFOS[latest.current.shape].says));
      setMood('laugh', 1100);
    }

    // ---------- movimento ----------
    function paint() {
      root.style.transform = `translate3d(${margin + body.x}px, ${margin + body.y}px, 0)`;
      el.style.transform = `rotate(${body.angle}deg) scale(${1 + body.squash}, ${1 - body.squash})`;
      root.toggleAttribute('data-top', body.y < 34); // sem espaço em cima: fala embaixo
      // No ar (na mão, voando ou caindo) a sombra some.
      const falling = gravity > 0 && body.y < bounds().h - 3;
      root.toggleAttribute('data-air', !!grab?.moved || falling || Math.abs(body.angle) > 2);
    }

    // Ponteiro em relação ao centro do Riffo.
    function toPointer() {
      const { left, top } = origin();
      const half = size() / 2;
      return { dx: pointer.x - left - margin - half - body.x, dy: pointer.y - top - margin - half - body.y };
    }

    function look() {
      if (!pointer) return;
      const { dx, dy } = toPointer();
      const distance = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, distance / 220);
      root.style.setProperty('--look-x', `${(dx / distance) * reach * 5}px`);
      root.style.setProperty('--look-y', `${(dy / distance) * reach * 4}px`);
      root.style.setProperty('--lean', still ? '0deg' : `${(dx / distance) * reach * 7}deg`);
    }

    function rest() {
      const { w, h } = bounds();
      const next = { x: w ? body.x / w : 1, y: h ? body.y / h : 1 };
      if (Math.abs(next.x - place.x) + Math.abs(next.y - place.y) > 0.002) {
        place = next;
        latest.current.onRest?.(next);
      }
      if (body.hits >= 4) {
        setMood('dizzy', 2200);
        say('tô tonto…');
      }
      body.hits = 0;
    }

    function tick(time) {
      const dt = Math.max(0.001, (time - lastFrame) / 1000);
      lastFrame = time;
      let follow = null;
      if (latest.current.follow && pointer?.mouse && !still && !grab) {
        const { dx, dy } = toPointer();
        follow = { x: body.x + dx, y: body.y + dy };
      }
      const moving = stepBody(body, dt, bounds(), { drag: grab?.moved ? grab.target : null, follow, gravity });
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
      const { left, top } = origin();
      grab = {
        id: e.pointerId,
        dx: e.clientX - left - body.x,
        dy: e.clientY - top - body.y,
        startX: e.clientX,
        startY: e.clientY,
        home: { x: body.x, y: body.y },
        target: { x: body.x, y: body.y },
        moved: false,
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
      const { left, top } = origin();
      grab.target = {
        x: Math.min(w, Math.max(0, e.clientX - left - grab.dx)),
        y: Math.min(h, Math.max(0, e.clientY - top - grab.dy)),
      };
      grab.samples.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
      if (grab.samples.length > 12) grab.samples.shift();
      if (moodNow !== 'dizzy' && shaken(e.clientX, e.clientY, e.timeStamp)) {
        setMood('dizzy');
        say('tô tonto…');
      }
      latest.current.onDragOver?.(e.clientX, e.clientY);
      run();
    }

    function onUp(e) {
      if (!grab || e.pointerId !== grab.id) return;
      const { moved, samples, home } = grab;
      grab = null;
      if (!moved) return; // foi clique: o onClick cuida
      setDragging(false);
      // O navegador ainda dispara um "click" depois de soltar: ignora esse.
      skipClick = true;
      setTimeout(() => {
        skipClick = false;
      }, 50);

      const thrown = e.type === 'pointerup' && !still ? throwVelocity(samples, e.timeStamp) : NO_VELOCITY;
      const fast = Math.hypot(thrown.vx, thrown.vy) > 900;
      const dizzy = moodNow === 'dizzy';
      // Sempre avisa que soltou; só conta como entrega se não foi arremesso.
      const delivered = latest.current.onDrop?.(e.clientX, e.clientY, fast || e.type !== 'pointerup');
      if (delivered) {
        setMood('thinking');
        launch(body, still ? NO_VELOCITY : glideVelocity(home.x - body.x, home.y - body.y));
        body.spin = 0;
      } else {
        launch(body, thrown);
        if (dizzy) setMood('dizzy', 1800);
        else if (fast) setMood('surprised', 1400);
        else setMood('idle');
        if (fast) say('uhuuul!');
      }
      run();
    }

    const onClick = () => !skipClick && tickle();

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
      if (!grab) Object.assign(body, { x: place.x * w, y: place.y * h });
      paint();
    }

    if (apiRef) apiRef.current = { celebrate, say, setMood };
    paint();
    root.style.visibility = 'visible';

    const stopReactions = onRiffoReaction((name) => name === 'done' && celebrate());
    const resizes = new ResizeObserver(onResize);
    resizes.observe(area ?? document.documentElement);
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onWindowMove, { passive: true });
    window.addEventListener('wheel', wake, { passive: true });
    window.addEventListener('input', onInput);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('click', onClick);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(routine);
      for (const timer of [moodTimer, bubbleTimer, partyTimer]) clearTimeout(timer);
      stopReactions();
      resizes.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('wheel', wake);
      window.removeEventListener('input', onInput);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('click', onClick);
      if (apiRef) apiRef.current = null;
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={`${styles.root} ${areaRef ? styles.inArea : ''} ${className}`}
      style={{ visibility: 'hidden' }}
    >
      {bubble && (
        <span key={bubble} className={styles.bubble} role="status">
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
      <span className={styles.shadow} aria-hidden="true" />
      {party > 0 && <Ribbons key={`back-${party}`} layer="back" color={color} />}
      <button
        ref={bodyRef}
        type="button"
        className={`${styles.body} ${dragging ? styles.dragging : ''}`}
        aria-label={`${RIFFOS[shape].name}: clique pra fazer cócegas, arraste pra jogar`}
      >
        <span className={styles.lean}>
          {/* A key recomeça a animação a cada gesto e a cada troca de Riffo. */}
          <span
            key={`${shape}-${gesture.id}`}
            className={`${styles.gesture} ${gesture.id ? styles[gesture.name] : styles.arrive}`}
          >
            <Riffo shape={shape} color={color} outfit={outfit} mood={mood} animated shadow={false} />
          </span>
        </span>
      </button>
      {party > 0 && <Ribbons key={`front-${party}`} layer="front" color={color} />}
      {children}
    </div>
  );
}
