// src/app/lib/cardThemes.js
//
// Temas do card do perfil (users/{uid}.cardTheme guarda o id).
// Todos escuros, com texto creme: o card fica legível em qualquer modo.
//   from / to -> degradê do fundo do card (topo -> base)
//   ring      -> borda colorida em volta do card
//   accent    -> botões, hover e destaques dentro do card
// 'palco' é o visual padrão do Riffnote (sem tema).

export const DEFAULT_CARD_THEME = 'palco';

export const CARD_THEMES = [
  { id: 'palco', name: 'Palco' },
  { id: 'vinho', name: 'Vinho', from: '#4a1b2b', to: '#2a0f19', ring: '#d9466f', accent: '#e0527a' },
  { id: 'cafe', name: 'Café', from: '#3d2619', to: '#22150e', ring: '#9a6a48', accent: '#c58a5c' },
  { id: 'ferrugem', name: 'Ferrugem', from: '#4a2112', to: '#28110a', ring: '#d0592f', accent: '#e06a3d' },
  { id: 'musgo', name: 'Musgo', from: '#26331f', to: '#141c11', ring: '#7f9a4e', accent: '#9bb55e' },
  { id: 'petroleo', name: 'Petróleo', from: '#123335', to: '#0a1d1f', ring: '#2f9c97', accent: '#3fb8b1' },
  { id: 'meianoite', name: 'Meia-noite', from: '#18233d', to: '#0d1323', ring: '#4b6fd1', accent: '#6688ea' },
  { id: 'ametista', name: 'Ametista', from: '#2e1d42', to: '#181024', ring: '#8d5bd6', accent: '#a575ee' },
  { id: 'chiclete', name: 'Chiclete', from: '#4a1d40', to: '#270e22', ring: '#e05bb5', accent: '#f06cc6' },
  { id: 'grafite', name: 'Grafite', from: '#2a2b30', to: '#16171a', ring: '#6b6e78', accent: '#a3a7b3' },
];

export const CARD_THEME_IDS = CARD_THEMES.map((t) => t.id);

export function getCardTheme(id) {
  return CARD_THEMES.find((t) => t.id === id) || CARD_THEMES[0];
}

/** Variáveis CSS do tema pro `style` do card (null = visual padrão). */
export function cardThemeStyle(id) {
  const t = getCardTheme(id);
  if (!t.from) return null;
  return { '--ct-from': t.from, '--ct-to': t.to, '--ct-ring': t.ring, '--ct-accent': t.accent };
}
