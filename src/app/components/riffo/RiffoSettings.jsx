// src/app/components/riffo/RiffoSettings.jsx
'use client';

import { useSyncExternalStore } from 'react';
import { Switch } from 'antd';
import { getRiffo, setRiffo, subscribeRiffo } from '../../lib/riffos';
import styles from './RiffoSettings.module.css';

const OPTIONS = [
  { key: 'visible', label: 'Andar comigo pelo site', hint: 'Desligado, ele só aparece na tela dos Riffos.' },
  { key: 'voice', label: 'Falar', hint: 'Gracinhas e reações. Avisos de álbum guardado aparecem sempre.' },
  { key: 'follow', label: 'Seguir o mouse', hint: 'Ele vem andando atrás, em vez de só olhar.', mouseOnly: true },
];

/** Liga/desliga do Riffo neste navegador. `only` mostra só uma das opções. */
export default function RiffoSettings({ only }) {
  const riffo = useSyncExternalStore(subscribeRiffo, getRiffo, () => null);
  return (
    <div className={styles.list}>
      {OPTIONS.filter((o) => !only || o.key === only).map(({ key, label, hint, mouseOnly }) => (
        <label
          key={key}
          htmlFor={`riffo-${key}`}
          className={`${styles.option} ${mouseOnly ? styles.mouseOnly : ''}`}
        >
          <span>
            <span className={styles.label}>{label}</span>
            <span className={styles.hint}>{hint}</span>
          </span>
          <Switch
            id={`riffo-${key}`}
            checked={!!riffo?.[key]}
            disabled={!riffo || (key !== 'visible' && !riffo.visible)}
            onChange={(on) => setRiffo({ [key]: on })}
          />
        </label>
      ))}
    </div>
  );
}
