// src/app/components/riffo/Riffo.jsx
import { RIFFOS, riffoTones } from '../../lib/riffos';
import styles from './Riffo.module.css';

const ARCS = {
  happy: { w: 5.5, y: 3, peak: -7 }, // ^ ^
  sleepy: { w: 5, y: 2, peak: 5 }, // dormindo
};

function Eyes({ eyes, s, mood, tones }) {
  const stroke = {
    fill: 'none',
    stroke: tones.dark,
    strokeWidth: 4.2 * s,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };
  const arc = ARCS[mood];

  return eyes.map(([cx, cy], i) => {
    if (arc) {
      const y = cy + arc.y * s;
      const d = `M${cx - arc.w * s} ${y}Q${cx} ${cy + arc.peak * s} ${cx + arc.w * s} ${y}`;
      return <path key={cx} d={d} {...stroke} />;
    }
    if (mood === 'laugh') {
      // > <
      const x = 4.5 * s * (i === 0 ? 1 : -1);
      return <path key={cx} d={`M${cx - x} ${cy - 5 * s}L${cx + x} ${cy}L${cx - x} ${cy + 5 * s}`} {...stroke} />;
    }
    if (mood === 'dizzy') {
      const r = 4.6 * s;
      const d = `M${cx - r} ${cy - r}L${cx + r} ${cy + r}M${cx + r} ${cy - r}L${cx - r} ${cy + r}`;
      return <path key={cx} d={d} {...stroke} />;
    }
    const [rx, ry] = mood === 'surprised' ? [6.6 * s, 7.4 * s] : [4.6 * s, 7.4 * s];
    return (
      <g key={cx}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={tones.dark} />
        <circle cx={cx + 1.5 * s} cy={cy - 3.2 * s} r={1.7 * s} fill={tones.glint} />
      </g>
    );
  });
}

function Mouth({ x, y, s, mood, tones }) {
  if (mood === 'laugh' || mood === 'happy') {
    return <path d={`M${x - 5 * s} ${y - 1}H${x + 5 * s}Q${x + 4 * s} ${y + 7 * s} ${x} ${y + 7 * s}Q${x - 4 * s} ${y + 7 * s} ${x - 5 * s} ${y - 1}Z`} fill={tones.dark} />;
  }
  if (mood === 'surprised') return <ellipse cx={x} cy={y + 2 * s} rx={2.6 * s} ry={3.4 * s} fill={tones.dark} />;
  const bend = { dizzy: -3, sleepy: 0.5 }[mood] ?? 3.5;
  return (
    <path
      d={`M${x - 3.4 * s} ${y}Q${x} ${y + bend * s} ${x + 3.4 * s} ${y}`}
      fill="none"
      stroke={tones.dark}
      strokeWidth={2.6 * s}
      strokeLinecap="round"
    />
  );
}

/**
 * Um Riffo parado ou animado. Os olhos acompanham as variáveis --look-x e
 * --look-y de quem o envolve (veja RiffoActor).
 */
export default function Riffo({ shape: id, color, mood = 'idle', animated = false }) {
  const { parts, eyes, eyeScale: s = 1, feet, mouth: customMouth } = RIFFOS[id];
  const tones = riffoTones(color);
  const blinks = animated && (mood === 'idle' || mood === 'thinking');
  const mouth =
    customMouth === undefined
      ? [eyes.reduce((sum, [x]) => sum + x, 0) / eyes.length, eyes[0][1] + 12 * s]
      : customMouth;

  return (
    <svg
      viewBox="0 0 100 100"
      overflow="visible"
      aria-hidden="true"
      className={`${styles.riffo} ${animated ? `${styles.alive} ${styles[mood] || ''}` : ''}`}
    >
      {feet?.map(([x, y]) => (
        <g key={x} className={styles.foot}>
          <path d={`M${x} ${y - 13}V${y - 3}`} stroke={tones.shade} strokeWidth={5} />
          <ellipse cx={x} cy={y - 2} rx={6.5} ry={4} fill={tones.shade} />
        </g>
      ))}
      {parts.map(({ d, tone, line, move, at }) => (
        <path
          key={d}
          d={d}
          className={move ? styles[move] : undefined}
          style={at ? { transformOrigin: `${at[0]}px ${at[1]}px` } : undefined}
          {...(line
            ? { fill: 'none', stroke: tones[tone], strokeWidth: line, strokeLinecap: 'round', strokeLinejoin: 'round' }
            : { fill: tones[tone] })}
        />
      ))}
      <g className={styles.look}>
        <g className={blinks ? styles.blink : undefined}>
          <Eyes eyes={eyes} s={s} mood={mood} tones={tones} />
        </g>
        {mouth && <Mouth x={mouth[0]} y={mouth[1]} s={s} mood={mood} tones={tones} />}
      </g>
    </svg>
  );
}
