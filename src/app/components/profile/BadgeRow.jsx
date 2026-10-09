// src/app/components/profile/BadgeRow.jsx
import { getUserBadges } from '../../lib/badges';
import { BadgeIcon } from './BadgeIcons';
import styles from './ProfileShell.module.css';

/**
 * Selos ao lado do nome, no mesmo estilo do selo verificado e do PRO:
 * ícones pequenos, todos visíveis, sem legenda. Fica dentro do <h1> do
 * card. Não renderiza nada se a pessoa não tem selos.
 */
export default function BadgeRow({ email }) {
  const badges = getUserBadges(email);
  if (badges.length === 0) return null;

  return (
    <span className={styles.badgeRow}>
      {badges.map((b) => (
        <span key={b.id} className={styles.badgeItem} role="img" aria-label={b.name}>
          <BadgeIcon id={b.id} size={22} />
        </span>
      ))}
    </span>
  );
}
