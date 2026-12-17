// src/app/components/mascot/MascotToggle.jsx
'use client';

import { useSyncExternalStore } from 'react';
import { Switch } from 'antd';
import { getMascot, setMascot, subscribeMascot } from '../../lib/mascots';

/** Mostra/esconde o mascote neste navegador. */
export default function MascotToggle() {
  const choice = useSyncExternalStore(subscribeMascot, getMascot, () => null);
  return (
    <label htmlFor="mascot-toggle" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: 'var(--ink)' }}>
      <Switch
        id="mascot-toggle"
        checked={!!choice?.visible}
        disabled={!choice}
        onChange={(visible) => setMascot({ visible })}
      />
      Mostrar o mascote
    </label>
  );
}
