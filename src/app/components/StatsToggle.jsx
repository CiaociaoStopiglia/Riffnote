// src/app/components/StatsToggle.jsx
'use client';

import { useEffect, useState } from 'react';
import { Switch } from 'antd';
import { browserAsksNoTracking, isStatsAllowed, setStatsAllowed } from '../lib/analytics';

/** Liga/desliga as estatísticas de uso neste navegador. Funciona sem conta. */
export default function StatsToggle() {
  // Só dá pra saber no navegador: começa neutro pra não divergir do servidor.
  const [state, setState] = useState({ ready: false, allowed: false, forced: false });

  useEffect(() => {
    setState({ ready: true, allowed: isStatsAllowed(), forced: browserAsksNoTracking() });
  }, []);

  function handleChange(allowed) {
    setStatsAllowed(allowed);
    setState((s) => ({ ...s, allowed: isStatsAllowed() }));
  }

  return (
    <div>
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: 'var(--ink)' }}>
        <Switch checked={state.allowed} disabled={!state.ready || state.forced} onChange={handleChange} />
        Permitir estatísticas de uso neste navegador
      </label>
      {state.forced && (
        <p>Seu navegador já pede pra não ser rastreado, e a gente respeita: as estatísticas estão desligadas.</p>
      )}
    </div>
  );
}
