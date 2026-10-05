// src/app/components/ThemeToggle.jsx
'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

/** Botão sol/lua. Recebe a className do lugar onde aparece. */
export default function ThemeToggle({ className }) {
  const { theme, toggleTheme } = useTheme();
  const light = theme === 'light';
  return (
    <button
      type="button"
      className={className}
      onClick={toggleTheme}
      title={light ? 'Mudar para o modo escuro' : 'Mudar para o modo claro'}
      aria-label={light ? 'Mudar para o modo escuro' : 'Mudar para o modo claro'}
    >
      {light ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );
}
