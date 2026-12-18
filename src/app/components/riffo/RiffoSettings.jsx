// src/app/components/riffo/RiffoSettings.jsx
'use client';

import { useSyncExternalStore } from 'react';
import { Switch } from 'antd';
import { getRiffo, setRiffo, subscribeRiffo } from '../../lib/riffos';
import styles from './RiffoSettings.module.css';

const OPTIONS = [
  { key: 'visible', label: 'Andar comigo pelo site', hint: 'Desligado, ele só aparece na tela dos Riffos.' },
  { key: 'voice', label: 'Falar', hint: 'Comentários curtos. Os avisos de álbum guardado aparecem sempre.' },
  { key: 'follow', label: 'Seguir o mouse', hint: 'Ele vem andando atrás, em vez de só olhar.', mouseOnly: true },
  { key: 'daily', label: 'Surpresa do dia', hint: 'Todo dia aparece um Riffo diferente, de outra cor.' },
];

/**
 * Liga/desliga do Riffo neste navegador. `only` mostra só uma das opções;
 * `skip` esconde uma (a tela dos Riffos já tem o botão grande de passear).
 */
export default function RiffoSettings({ only, skip }) {
  const riffo = useSyncExternalStore(subscribeRiffo, getRiffo, () => null);
  return (
    <div className={styles.list}>
      {OPTIONS.filter((o) => (!only || o.key === only) && o.key !== skip).map(({ key, label, hint, mouseOnly }) => (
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
            disabled={!riffo || (key !== 'visible' && key !== 'daily' && !riffo.visible)}
            onChange={(on) => setRiffo({ [key]: on })}
          />
        </label>
      ))}
    </div>
  );
}
