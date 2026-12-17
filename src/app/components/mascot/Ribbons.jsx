// src/app/components/mascot/Ribbons.jsx
import styles from './Ribbons.module.css';

const ELLIPSE = 'M-84 0A84 34 0 1 1 84 0A84 34 0 1 1 -84 0';
const RIBBONS = [
  { tilt: 12, tone: 'bright', width: 5, delay: 0 },
  { tilt: 18, tone: 'sun', width: 6.5, delay: 0.12 },
  { tilt: -52, tone: 'bright', width: 5, delay: 0.2 },
  { tilt: -44, tone: 'sun', width: 6.5, delay: 0.3 },
  { tilt: 62, tone: 'deep', width: 7, delay: 0.1 },
  { tilt: 108, tone: 'deep', width: 5, delay: 0.36 },
];

/**
 * Fitas coloridas girando em volta do mascote (quando ele comemora). Cada fita
 * é desenhada duas vezes: inteira atrás dele e só a metade de baixo na frente.
 * Como as duas andam juntas, parece que a fita dá a volta no corpo.
 */
export default function Ribbons({ layer, color }) {
  const front = layer === 'front';
  return (
    <svg
      viewBox="-50 -50 100 100"
      overflow="visible"
      aria-hidden="true"
      className={styles.ribbons}
      style={{ '--mascot-color': color }}
    >
      {front && (
        <clipPath id="mascot-ribbon-front">
          <rect x="-100" y="0" width="200" height="60" />
        </clipPath>
      )}
      {RIBBONS.map((r) => (
        <g key={r.tilt} transform={`rotate(${r.tilt})`}>
          <g clipPath={front ? 'url(#mascot-ribbon-front)' : undefined}>
            <path
              d={ELLIPSE}
              pathLength="100"
              className={`${styles.ribbon} ${styles[r.tone]}`}
              strokeWidth={r.width}
              style={{ animationDelay: `${r.delay}s` }}
            />
          </g>
        </g>
      ))}
    </svg>
  );
}
