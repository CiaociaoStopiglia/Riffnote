// src/app/context/ThemeContext.jsx
'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';

export const THEME_KEY = 'rn_theme';

// Roda no <head> antes da pintura: aplica o tema salvo sem "piscar".
export const THEME_BOOT_SCRIPT = `try{var t=localStorage.getItem('${THEME_KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;}catch(e){}`;

const ThemeContext = createContext({ theme: 'dark', setTheme: () => {}, toggleTheme: () => {} });

// Mesmas cores do globals.css, pros componentes do Ant Design (Modal, Input...).
const ANTD_TOKENS = {
  dark: {
    colorPrimary: '#c9432b',
    colorBgContainer: '#1c1920',
    colorBgElevated: '#1c1920',
    colorBorder: '#322c36',
    colorText: '#f4efe6',
    colorTextPlaceholder: '#6f6860',
  },
  light: {
    colorPrimary: '#b83a22',
    colorBgContainer: '#f3eee5',
    colorBgElevated: '#f3eee5',
    colorBgLayout: '#e9e3d7',
    colorBorder: '#d3c9b6',
    colorText: '#24201b',
    colorTextPlaceholder: '#958b7c',
  },
};

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('dark');

  // O script do <head> já aplicou o tema; aqui só sincroniza o estado.
  useEffect(() => {
    if (document.documentElement.dataset.theme === 'light') setThemeState('light');
  }, []);

  const setTheme = useCallback((next) => {
    setThemeState(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
  }, []);

  const toggleTheme = useCallback(() => setTheme(theme === 'light' ? 'dark' : 'light'), [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      <ConfigProvider
        theme={{
          algorithm: theme === 'light' ? antdTheme.defaultAlgorithm : antdTheme.darkAlgorithm,
          token: {
            ...ANTD_TOKENS[theme],
            borderRadius: 10,
            fontFamily: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif",
          },
        }}
      >
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
