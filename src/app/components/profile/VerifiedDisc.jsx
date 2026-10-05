// src/app/components/profile/VerifiedDisc.jsx

import styles from './ProfileShell.module.css';

/**
 * Selo de conta verificada no formato de um vinil vermelho:
 * sulcos, brilho e um rótulo central com o ✓ branco.
 * O disco gira no hover (o ✓ fica parado).
 */
export default function VerifiedDisc({ size = 22 }) {
  return (
    <svg
      className={styles.verifiedDisc}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <g className={styles.verifiedDiscSpin}>
        {/* disco */}
        <circle cx="12" cy="12" r="11.25" fill="var(--accent)" />
        <circle cx="12" cy="12" r="11.25" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="0.5" />
        {/* sulcos */}
        <circle cx="12" cy="12" r="9.4" fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="0.45" />
        <circle cx="12" cy="12" r="8" fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth="0.4" />
        <circle cx="12" cy="12" r="6.7" fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="0.45" />
        {/* brilho do vinil */}
        <path d="M5.2 6.4 A9.4 9.4 0 0 1 10.2 2.8" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M18.8 17.6 A9.4 9.4 0 0 1 13.8 21.2" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.1" strokeLinecap="round" />
        {/* rótulo */}
        <circle cx="12" cy="12" r="5.4" fill="rgba(0,0,0,0.28)" />
      </g>
      {/* ✓ */}
      <path
        d="M9.4 12.2 L11.3 14 L14.8 10.2"
        fill="none"
        stroke="#fff"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
