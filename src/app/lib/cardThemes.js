// src/app/lib/cardThemes.js
//
// Temas do card do perfil (users/{uid}.cardTheme guarda o id).
// Todos escuros, com texto creme: o card fica legível em qualquer modo.
//   from / to -> degradê do fundo do card (topo -> base)
//   ring      -> borda colorida em volta do card
//   accent    -> botões, hover e destaques dentro do card
//   pro       -> true = só quem é PRO pode escolher (ver lib/pro.js)
//   reward    -> id do prêmio que libera o tema (ver lib/rewards.js)
// 'palco' é o visual padrão do Riffnote (sem tema).

export const DEFAULT_CARD_THEME = 'palco';

export const CARD_THEMES = [
  { id: 'palco', name: 'Palco' },
  { id: 'vinho', name: 'Vinho', from: '#4a1b2b', to: '#2a0f19', ring: '#d9466f', accent: '#e0527a' },
  { id: 'cafe', name: 'Café', from: '#3d2619', to: '#22150e', ring: '#9a6a48', accent: '#c58a5c' },
  { id: 'ferrugem', name: 'Ferrugem', from: '#4a2112', to: '#28110a', ring: '#d0592f', accent: '#e06a3d' },
  { id: 'musgo', name: 'Musgo', from: '#26331f', to: '#141c11', ring: '#7f9a4e', accent: '#9bb55e' },
  { id: 'petroleo', name: 'Petróleo', from: '#123335', to: '#0a1d1f', ring: '#2f9c97', accent: '#3fb8b1' },
  { id: 'grafite', name: 'Grafite', from: '#2a2b30', to: '#16171a', ring: '#6b6e78', accent: '#a3a7b3' },

  // -- exclusivos PRO: os 3 de cima que já existiam, agora trancados --
  { id: 'meianoite', name: 'Meia-noite', from: '#18233d', to: '#0d1323', ring: '#4b6fd1', accent: '#6688ea', pro: true },
  { id: 'ametista', name: 'Ametista', from: '#2e1d42', to: '#181024', ring: '#8d5bd6', accent: '#a575ee', pro: true },
  { id: 'chiclete', name: 'Chiclete', from: '#4a1d40', to: '#270e22', ring: '#e05bb5', accent: '#f06cc6', pro: true },

  // -- exclusivos PRO: novos --
  { id: 'ouro', name: 'Ouro', from: '#4a3814', to: '#28190a', ring: '#e0ab3c', accent: '#f0c75e', pro: true },
  { id: 'safira', name: 'Safira', from: '#152a4a', to: '#0a1628', ring: '#3f7fe0', accent: '#5f9cf5', pro: true },
  { id: 'esmeralda', name: 'Esmeralda', from: '#123d2e', to: '#0a211a', ring: '#2fbf87', accent: '#4ddba1', pro: true },
  { id: 'aurora', name: 'Aurora', from: '#3a1a4a', to: '#14223f', ring: '#c060e0', accent: '#7f8cf0', pro: true },
  { id: 'coral', name: 'Coral', from: '#4a2420', to: '#230f0d', ring: '#e06a56', accent: '#ef7f69', pro: true },
  { id: 'lavanda', name: 'Lavanda', from: '#352a4a', to: '#1a1428', ring: '#9b86d9', accent: '#b39eef', pro: true },
  { id: 'oceano', name: 'Oceano', from: '#0f2e42', to: '#081822', ring: '#3bb4d6', accent: '#5fd0ee', pro: true },
  { id: 'terracota', name: 'Terracota', from: '#4a2d1e', to: '#241510', ring: '#c97a4a', accent: '#e0935f', pro: true },
  { id: 'noite', name: 'Noite estrelada', from: '#1a1a3a', to: '#0a0a1f', ring: '#5a5ad6', accent: '#7c7cf0', pro: true },
  { id: 'framboesa', name: 'Framboesa', from: '#4a1530', to: '#230a18', ring: '#e0397a', accent: '#f06c9a', pro: true },
  { id: 'oliva', name: 'Oliva', from: '#363314', to: '#1b190a', ring: '#a9a23f', accent: '#c4bd5e', pro: true },
  { id: 'ceu', name: 'Céu', from: '#1c3a4a', to: '#0c1d26', ring: '#4fa8d6', accent: '#6fc3ee', pro: true },
  { id: 'carvao', name: 'Carvão', from: '#1f1f22', to: '#0d0d0f', ring: '#55555f', accent: '#7a7a88', pro: true },
  { id: 'pordosol', name: 'Pôr do sol', from: '#4a2a14', to: '#28140a', ring: '#e0823c', accent: '#f0a35e', pro: true },
  { id: 'cereja', name: 'Cereja', from: '#4a1018', to: '#22080c', ring: '#d6314a', accent: '#ef5c74', pro: true },
  { id: 'vermelho', name: 'Vermelho', from: '#4a1210', to: '#230806', ring: '#e0392f', accent: '#ef5c4f', pro: true },
  { id: 'amarelo', name: 'Amarelo', from: '#4a3a0a', to: '#251d05', ring: '#e0c93c', accent: '#f0de5e', pro: true },
  { id: 'girassol', name: 'Girassol', from: '#6e5306', to: '#2b2003', ring: '#ffc61a', accent: '#ffd24d', pro: true },

  // -- degradês de duas cores (não é só tom escuro -> claro da mesma cor) --
  { id: 'realeza', name: 'Realeza', from: '#3a1550', to: '#4a1030', ring: '#b05fd0', accent: '#c070d8', pro: true },
  { id: 'melancia', name: 'Melancia', from: '#1f4a22', to: '#4a1018', ring: '#5fcf6f', accent: '#ef5c6f', pro: true },
  { id: 'tropical', name: 'Tropical', from: '#0f4a3a', to: '#0a1f4a', ring: '#3fd0c0', accent: '#4fa0f0', pro: true },

  // -- prêmios (lib/rewards.js): só aparecem pra quem pegou --
  { id: 'noitefeliz', name: 'Noite Feliz', from: '#4a1424', to: '#0f2a1c', ring: '#d9b15c', accent: '#e0586f', reward: 'natal26-tema' },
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
