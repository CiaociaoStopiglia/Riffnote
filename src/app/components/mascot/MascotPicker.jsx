// src/app/components/mascot/MascotPicker.jsx
'use client';

import { useEffect, useRef } from 'react';
import { EyeOff, X } from 'lucide-react';
import { Switch } from 'antd';
import { MASCOT_COLORS, MASCOTS } from '../../lib/mascots';
import Mascot from './Mascot';
import styles from './MascotPicker.module.css';

/** Painel pra escolher o mascote e a cor. */
export default function MascotPicker({ choice, style, onChange, onPick, onHide, onClose }) {
  const panelRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    panelRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    const onDown = (e) => !panelRef.current?.contains(e.target) && onClose();
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
      opener?.focus?.();
    };
  }, [onClose]);

  const customColor = !MASCOT_COLORS.includes(choice.color);

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Escolher mascote"
      tabIndex={-1}
      className={styles.panel}
      style={style}
    >
      <div className={styles.header}>
        <span className={styles.title}>Seu mascote</span>
        <button type="button" className={styles.iconBtn} onClick={onHide} aria-label="Esconder mascote" title="Esconder mascote">
          <EyeOff size={16} />
        </button>
        <button type="button" className={styles.iconBtn} onClick={onClose} aria-label="Fechar">
          <X size={16} />
        </button>
      </div>

      <div className={styles.grid}>
        {Object.entries(MASCOTS).map(([id, { name }]) => (
          <button
            key={id}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={choice.shape === id}
            className={`${styles.option} ${choice.shape === id ? styles.optionActive : ''}`}
            onClick={() => onPick(id)}
          >
            <Mascot shape={id} color={choice.color} />
          </button>
        ))}
      </div>

      <div className={styles.colors}>
        {MASCOT_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`Cor ${color}`}
            aria-pressed={choice.color === color}
            className={`${styles.color} ${choice.color === color ? styles.colorActive : ''}`}
            style={{ background: color }}
            onClick={() => onChange({ color })}
          />
        ))}
        <label className={`${styles.color} ${styles.rainbow} ${customColor ? styles.colorActive : ''}`} title="Outra cor">
          <input
            type="color"
            aria-label="Outra cor"
            value={choice.color}
            onChange={(e) => onChange({ color: e.target.value })}
          />
        </label>
      </div>

      <label htmlFor="mascot-follow" className={styles.follow}>
        <Switch id="mascot-follow" size="small" checked={choice.follow} onChange={(follow) => onChange({ follow })} />
        Andar atrás do mouse
      </label>
    </div>
  );
}
