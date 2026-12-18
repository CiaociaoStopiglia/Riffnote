// src/app/lib/riffoOutfits.js
//
// Roupas dos Riffos (ganhas em Rewards, ver lib/rewards.js). Cada Riffo tem
// a cabeça num lugar diferente, então aqui fica onde cada peça encaixa nele.
// Tudo no viewBox 100×100 do Riffo.

/** Lugares das peças: uma de cada por vez. */
export const OUTFIT_SLOTS = ['head', 'face', 'neck'];
export const OUTFITS = { gorro: 'head', chifres: 'head', nariz: 'face', cachecol: 'neck' };

/**
 * head  [x, y, giro, escala]: meio da aba do chapéu, em cima da cabeça
 * hideFront  o chapéu do próprio Riffo sai quando ele põe outro
 * nose  [x, y] quando o lugar padrão (embaixo dos olhos) não serve
 * neck  altura do cachecol
 */
const FIT = {
  chiado: { head: [50, 23, -6, 1], neck: 79 },
  gravao: { head: [50, 25, -6, 1], neck: 74 },
  agudinha: { head: [50, 30, -6, 1], neck: 82 },
  palhete: { head: [50, 27, -6, 1], neck: 80 },
  colo: { head: [52, 32, -8, 1], neck: 83 },
  bemolho: { head: [40, 40, -8, 0.95], neck: 84 },
  susto: { head: [50, 28, -4, 1], neck: 81 },
  perai: { head: [50, 30, -6, 1], nose: [50, 78], neck: 84 },
  embolada: { head: [50, 33, -6, 1.1], neck: 84 },
  fole: { head: [50, 33, -6, 1], hideFront: true, neck: 80 },
  tique: { head: [50, 27, -4, 0.9], nose: [50, 63], neck: 76 },
  plugo: { head: [50, 32, -6, 1], neck: 82 },
};

export function outfitFit(shape) {
  return FIT[shape] ?? FIT.chiado;
}

/** Roupa salva: só peças que existem, cada uma no seu lugar. */
export function sanitizeOutfit(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const slot of OUTFIT_SLOTS) {
    if (OUTFITS[raw[slot]] === slot) out[slot] = raw[slot];
  }
  return out;
}
