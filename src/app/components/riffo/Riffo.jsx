// src/app/components/mascot/Mascot.jsx
import { eyeColor, MASCOTS } from '../../lib/mascots';
import styles from './Mascot.module.css';

const line = (cx, cy, s, d) => `M${cx - d.w * s} ${cy + d.y * s}Q${cx} ${cy + d.peak * s} ${cx + d.w * s} ${cy + d.y * s}`;
const ARCS = {
  happy: { w: 5.5, y: 3, peak: -7 }, // ^ ^
  sleepy: { w: 5, y: 2, peak: 5 }, // dormindo
};

function Eyes({ shape, mood, color }) {
  const s = shape.eyeScale ?? 1;
  const stroke = { fill: 'none', stroke: color, strokeWidth: 4.2 * s, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const arc = ARCS[mood];

  return shape.eyes.map(([cx, cy], i) => {
    if (arc) return <path key={cx} d={line(cx, cy, s, arc)} {...stroke} />;
    if (mood === 'laugh') {
      // > <
      const dir = i === 0 ? 1 : -1;
      const x = 4.5 * s * dir;
      return <path key={cx} d={`M${cx - x} ${cy - 5 * s}L${cx + x} ${cy}L${cx - x} ${cy + 5 * s}`} {...stroke} />;
    }
    if (mood === 'dizzy') {
      const r = 4.6 * s;
      return (
        <path
          key={cx}
          d={`M${cx - r} ${cy - r}L${cx + r} ${cy + r}M${cx + r} ${cy - r}L${cx - r} ${cy + r}`}
          {...stroke}
        />
      );
    }
    if (mood === 'surprised') return <circle key={cx} cx={cx} cy={cy} r={6.4 * s} fill={color} />;
    const w = 8.5 * s;
    const h = 17 * s;
    return <rect key={cx} x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={w / 2} fill={color} />;
  });
}

/**
 * Um mascote parado ou animado. Os olhos acompanham as variáveis --look-x e
 * --look-y de quem o envolve (veja MascotCompanion).
 */
export default function Mascot({ shape: id, color, mood = 'idle', animated = false, className = '' }) {
  const shape = MASCOTS[id];
  const eye = eyeColor(color);
  const blinks = animated && (mood === 'idle' || mood === 'thinking');

  return (
    <svg
      viewBox="0 0 100 100"
      overflow="visible"
      aria-hidden="true"
      className={`${styles.mascot} ${animated ? styles[mood] || '' : ''} ${className}`}
    >
      {shape.fills.map((d) => (
        <path
          key={d}
          d={d}
          fill={color}
          stroke={shape.round ? color : undefined}
          strokeWidth={shape.round}
          strokeLinejoin="round"
        />
      ))}
      {shape.strokes?.map((d) => (
        <path key={d} d={d} fill="none" stroke={color} strokeWidth={shape.strokeWidth ?? 5.5} strokeLinecap="round" />
      ))}
      {shape.highlights?.map((d) => (
        <path key={d} d={d} fill="#fff" opacity={0.16} />
      ))}
      {shape.marks?.map((d) => (
        <path key={d} d={d} fill="none" stroke={eye} strokeWidth={4} strokeLinecap="round" />
      ))}
      <g className={styles.look}>
        <g className={blinks ? styles.blink : undefined}>
          <Eyes shape={shape} mood={mood} color={eye} />
        </g>
      </g>
    </svg>
  );
}
