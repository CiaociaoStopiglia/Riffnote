// src/app/components/riffo/Riffo.jsx
import { useId } from 'react';
import { RIFFOS, riffoTones } from '../../lib/riffos';
import { outfitFit } from '../../lib/riffoOutfits';
import { FaceOutfit, HeadOutfit, NeckOutfit } from './Outfit';
import styles from './Riffo.module.css';

const EYE = 11.6;
const ARCS = {
  happy: { y: 3, peak: -8 }, // ^ ^
  sleepy: { y: -1, peak: 9 }, // dormindo
};

function Parts({ parts = [], tones }) {
  return parts.map(({ d, tone, line, move, at }) => {
    const color = tones[tone] ?? tone;
    return (
      <path
        key={d}
        d={d}
        className={move ? styles[move] : undefined}
        // Cor em `style`: atributo de SVG não aceita var().
        style={{
          [line ? 'stroke' : 'fill']: color,
          transformOrigin: at ? `${at[0]}px ${at[1]}px` : undefined,
        }}
        {...(line ? { fill: 'none', strokeWidth: line, strokeLinecap: 'round', strokeLinejoin: 'round' } : {})}
      />
    );
  });
}

function Pupil({ x, y, s, side, mood, size, tones }) {
  if (ARCS[mood] || mood === 'laugh') {
    const w = 5.6 * s;
    const { y: base, peak } = ARCS[mood] ?? {};
    const d = ARCS[mood]
      ? `M${x - w} ${y + base * s}Q${x} ${y + peak * s} ${x + w} ${y + base * s}`
      : `M${x + side * 5 * s} ${y - 5 * s}L${x - side * 4 * s} ${y}L${x + side * 5 * s} ${y + 5 * s}`; // > <
    return <path d={d} fill="none" stroke={tones.dark} strokeWidth={4 * s} strokeLinecap="round" strokeLinejoin="round" />;
  }
  if (mood === 'dizzy') {
    // Cada olho gira pra um lado.
    return (
      <g className={side < 0 ? styles.roll : styles.rollBack} style={{ transformOrigin: `${x}px ${y}px` }}>
        <circle cx={x + side * 5 * s} cy={y + side * 3.5 * s} r={5.4 * s} fill={tones.dark} />
      </g>
    );
  }
  const r = 6 * s * (mood === 'surprised' ? 1.3 : size);
  const cy = mood === 'thinking' ? y - 5 * s : y;
  return <circle cx={x} cy={cy} r={r} fill={tones.dark} />;
}

function Mouth({ at: [x, y, style], mood, tones }) {
  if (mood === 'happy' || mood === 'laugh') {
    return (
      <path d={`M${x - 5} ${y - 2}H${x + 5}Q${x + 4.5} ${y + 4.5} ${x} ${y + 4.5}Q${x - 4.5} ${y + 4.5} ${x - 5} ${y - 2}Z`} fill={tones.mouth} />
    );
  }
  if (mood === 'surprised') return <ellipse cx={x} cy={y + 0.5} rx={2.4} ry={3} fill={tones.mouth} />;
  const wobble = `M${x - 4.8} ${y}q1.6 -2.6 3.2 0t3.2 0t3.2 0`;
  const d =
    { dizzy: wobble, sleepy: `M${x - 2} ${y}H${x + 2}` }[mood] ??
    {
      sorriso: `M${x - 4} ${y - 1}Q${x} ${y + 3.2} ${x + 4} ${y - 1}`,
      torto: `M${x - 3.5} ${y + 0.6}Q${x + 1.5} ${y + 2} ${x + 4} ${y - 1.8}`,
      reto: `M${x - 3} ${y}H${x + 3}`,
      medo: wobble,
    }[style];
  return <path d={d} fill="none" stroke={tones.mouth} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />;
}

function Eyes({ riffo, mood, tones, blinks, id }) {
  const { eyes, eyeScale: s = 1, pupil = 1, single, lid, lashes, ring } = riffo;
  const [x, y] = eyes;
  const r = EYE * s;
  const gap = r + 0.9; // separados por um fio de corpo
  const sides = single ? [[x, 1]] : [[x - gap, -1], [x + gap, 1]];
  const open = mood === 'idle' || mood === 'thinking';
  const edge = gap + r + 2;

  return (
    <g className={styles.face}>
      <g className={blinks ? styles.blink : undefined}>
        {(tones.pale || ring) &&
          sides.map(([cx]) => <circle key={cx} cx={cx} cy={y} r={r + 2.2} fill={tones.shade} />)}
        {lashes && (
          <path
            d={[[x - gap, -1], [x + gap, 1]]
              .map(([cx, k]) => `M${cx + k * r * 0.8} ${y - r * 0.5}l${k * 5} -3.4M${cx + k * r * 0.97} ${y - r * 0.08}l${k * 5.4} -1.2`)
              .join('')}
            stroke={tones.dark}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        )}
        {sides.map(([cx]) => (
          <circle key={cx} cx={cx} cy={y} r={r} fill="#fff" />
        ))}
        <g className={mood === 'dizzy' ? undefined : styles.look}>
          {sides.map(([cx, side]) => (
            <Pupil key={cx} x={cx} y={y} s={s} side={side} mood={mood} size={pupil} tones={tones} />
          ))}
        </g>
        {lid && open && (
          <>
            <clipPath id={`${id}-eyes`}>
              {sides.map(([cx]) => (
                <circle key={cx} cx={cx} cy={y} r={r + 0.4} />
              ))}
            </clipPath>
            <path
              clipPath={`url(#${id}-eyes)`}
              fill={tones.body}
              d={
                lid === 'bravo'
                  ? `M${x - edge} ${y - r * 0.95}L${x} ${y - r * 0.12}L${x + edge} ${y - r * 0.95}V${y - r - 4}H${x - edge}Z`
                  : `M${x - edge} ${y - r * 0.22}H${x + edge}V${y - r - 4}H${x - edge}Z`
              }
            />
          </>
        )}
      </g>
    </g>
  );
}

/**
 * Um Riffo parado ou animado. Os olhos acompanham as variáveis --look-x e
 * --look-y de quem o envolve (veja RiffoActor, que também faz a própria sombra).
 * `outfit` são as roupas ganhas em Rewards: { head, face, neck }.
 */
export default function Riffo({ shape, color, mood = 'idle', animated = false, shadow = true, outfit = null }) {
  const id = useId();
  const riffo = RIFFOS[shape];
  const tones = riffoTones(color);
  const blinks = animated && (mood === 'idle' || mood === 'thinking');
  // Chapéu novo tira o chapéu de sempre (o Fole e o de palha, por exemplo).
  const front = outfit?.head && outfitFit(shape).hideFront ? [] : riffo.front;

  return (
    <svg
      viewBox="0 0 100 100"
      overflow="visible"
      aria-hidden="true"
      className={`${styles.riffo} ${animated ? styles.alive : ''}`}
    >
      {shadow && <ellipse cx={50} cy={98} rx={23} ry={3.6} className={styles.shadow} />}
      <g className={`${styles.mood} ${animated ? styles[mood] || '' : ''}`}>
        <Parts parts={riffo.back} tones={tones} />
        <clipPath id={`${id}-body`}>
          <path d={riffo.body} />
        </clipPath>
        <clipPath id={`${id}-lit`}>
          <path d={riffo.body} transform="translate(-7.5 -2)" />
        </clipPath>
        {tones.pale && <path d={riffo.body} className={styles.edge} />}
        <g clipPath={`url(#${id}-body)`}>
          {/* Luz de palco: sobra um filete claro à esquerda e uma faixa de sombra à direita. */}
          <path d={riffo.body} fill={tones.shade} />
          <g clipPath={`url(#${id}-lit)`}>
            <path d={riffo.body} fill={tones.light} />
            <path d={riffo.body} fill={tones.body} transform="translate(2.6 0)" />
          </g>
          <Parts parts={riffo.skin} tones={tones} />
        </g>
        <Eyes riffo={riffo} mood={mood} tones={tones} blinks={blinks} id={id} />
        {riffo.mouth && (
          <g className={styles.face}>
            <Mouth at={riffo.mouth} mood={mood} tones={tones} />
          </g>
        )}
        <NeckOutfit shape={shape} outfit={outfit} clip={`url(#${id}-body)`} />
        <FaceOutfit shape={shape} outfit={outfit} eyes={{ x: riffo.eyes[0], y: riffo.eyes[1], s: riffo.eyeScale ?? 1 }} />
        <Parts parts={front} tones={tones} />
        <HeadOutfit shape={shape} outfit={outfit} />
        {riffo.hands?.map(({ at: [x, y], hold }) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <g className={styles.hand}>
              <Parts parts={hold} tones={tones} />
              <g transform={x < 50 ? undefined : 'scale(-1 1)'} fill={tones.body} className={tones.pale ? styles.edge : undefined}>
                <ellipse rx={6} ry={6.6} transform="rotate(-18)" />
                <ellipse cx={4.6} cy={-5} rx={2.5} ry={3.8} transform="rotate(28 4.6 -5)" />
              </g>
            </g>
          </g>
        ))}
      </g>
      {animated && (mood === 'happy' || mood === 'laugh') && (
        <g className={styles.joy} fill="none" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
          <path d="M-3 16V3L7 0V13M-6 16a3 2.4 0 1 0 3 0M4 13a3 2.4 0 1 0 3 0" />
          <path d="M103 14V1Q104 6 109 8M100 14a3 2.4 0 1 0 3 0" />
        </g>
      )}
    </svg>
  );
}
