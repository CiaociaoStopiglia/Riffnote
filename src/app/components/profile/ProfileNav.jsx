// src/app/components/profile/ProfileNav.jsx
'use client';

import styles from './ProfileShell.module.css';

/**
 * Menu das abas do perfil: vertical na lateral (desktop), vira uma fileira
 * de pílulas com rolagem horizontal no celular.
 * tabs: [{ key, label, icon: Componente, count? }]
 */
export default function ProfileNav({ tabs, active, onChange, children }) {
  return (
    <nav className={styles.nav} aria-label="Seções do perfil">
      <div className={styles.navList}>
        {tabs.map(({ key, label, icon: Icon, count }) => (
          <button
            key={key}
            type="button"
            className={`${styles.navItem} ${active === key ? styles.navItemActive : ''}`}
            onClick={() => onChange(key)}
            aria-current={active === key ? 'page' : undefined}
          >
            <Icon size={17} />
            <span>{label}</span>
            {count > 0 && <span className={styles.navCount}>{count > 99 ? '99+' : count}</span>}
          </button>
        ))}
      </div>
      {children}
    </nav>
  );
}
