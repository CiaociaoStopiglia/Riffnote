'use client';

// Natal discreto: as cores e o filete no topo vêm do globals.css. Aqui fica
// só a mensagem de 24 e 25/12, uma vez por ano. Liga/desliga em lib/season.js.

import { useEffect } from 'react';
import toast from 'react-hot-toast';

const GREET_KEY = 'rn_natal_feliz';

export default function Natal() {
  useEffect(() => {
    const now = new Date();
    if (now.getMonth() !== 11 || (now.getDate() !== 24 && now.getDate() !== 25)) return;
    let timer;
    try {
      if (localStorage.getItem(GREET_KEY) !== String(now.getFullYear())) {
        localStorage.setItem(GREET_KEY, String(now.getFullYear()));
        timer = setTimeout(() => toast('Boas festas. Obrigado por guardar sua música no Riffnote.', { duration: 5000 }), 1500);
      }
    } catch {}
    return () => clearTimeout(timer);
  }, []);

  return null;
}
