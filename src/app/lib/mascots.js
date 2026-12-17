// src/app/lib/mascots.js
//
// Os mascotes: silhuetas chapadas (viewBox 100×100) com dois olhos em pílula.
// As onze últimas vieram do projeto Cusco; as outras seguem o mesmo estilo.
// Aqui ficam só os dados e a escolha da pessoa; a "vida" está em
// components/mascot/ e a física em mascotPhysics.js.

const circle = (cx, cy, r) =>
  `M${cx - r} ${cy}A${r} ${r} 0 1 1 ${cx + r} ${cy}A${r} ${r} 0 1 1 ${cx - r} ${cy}Z`;

/**
 * fills: corpo, na cor do mascote      | strokes: traços (alça, rabo, antena)
 * highlights: brilho por cima do corpo | marks: detalhes na cor dos olhos
 * round: arredonda os cantos dos fills | eyes: centro de cada olho
 */
export const MASCOTS = {
  vinil: {
    name: 'Vinil',
    fills: [circle(50, 50, 42)],
    highlights: ['M50 50L20 20.6A42 42 0 0 1 36 10.4Z', 'M50 50L80 79.4A42 42 0 0 1 64 89.6Z'],
    eyes: [[41, 48], [59, 48]],
  },
  fone: {
    name: 'Fone',
    fills: [
      circle(50, 60, 27),
      'M10 56C10 50 14 47 18 47L24 47L24 79L18 79C14 79 10 76 10 70Z',
      'M90 56C90 50 86 47 82 47L76 47L76 79L82 79C86 79 90 76 90 70Z',
    ],
    strokes: ['M18 52C18 2 82 2 82 52'],
    strokeWidth: 8,
    eyes: [[41, 58], [59, 58]],
  },
  fita: {
    name: 'Fita cassete',
    fills: [
      'M6 30C6 23 10 19 17 19L83 19C90 19 94 23 94 30L94 70C94 77 90 81 83 81L17 81C10 81 6 77 6 70Z',
    ],
    highlights: [
      'M20 46C20 37 25 32 34 32L66 32C75 32 80 37 80 46C80 55 75 60 66 60L34 60C25 60 20 55 20 46Z',
      'M30 81L34 70L66 70L70 81Z',
    ],
    eyes: [[37, 46], [63, 46]],
    eyeScale: 0.9,
  },
  ovo: {
    name: 'Ovo',
    fills: ['M50 9C67 9 82 37 82 59C82 79 68 91 50 91C32 91 18 79 18 59C18 37 33 9 50 9Z'],
    eyes: [[42, 50], [59, 50]],
  },
  fantasma: {
    name: 'Fantasma',
    fills: [
      'M50 9C68 9 78 23 78 42L81 84C81 91 74 92 70 86C67 82 63 82 60 87C57 92 53 92 50 87C47 92 43 92 40 87C37 82 33 82 30 86C26 92 19 91 19 84L22 42C22 23 32 9 50 9Z',
    ],
    eyes: [[42, 38], [59, 38]],
  },
  caneca: {
    name: 'Caneca',
    fills: ['M12 24C12 16 68 16 68 24L68 76C68 86 62 90 54 90L26 90C18 90 12 86 12 76Z'],
    strokes: ['M67 40C92 36 92 72 67 68'],
    strokeWidth: 9,
    eyes: [[32, 48], [49, 48]],
  },
  livro: {
    name: 'Livro',
    fills: [
      'M50 26C42 17 24 15 11 19C8 20 7 22 7 25L7 74C7 78 9 79 12 78C24 75 40 76 50 85C60 76 76 75 88 78C91 79 93 78 93 74L93 25C93 22 92 20 89 19C76 15 58 17 50 26Z',
    ],
    eyes: [[41, 48], [59, 48]],
  },
  paleta: {
    name: 'Paleta',
    fills: [
      'M52 14C77 14 93 30 93 50C93 70 76 86 52 86C40 86 40 76 44 70C48 63 40 58 32 62C20 68 7 62 7 48C7 28 27 14 52 14Z',
    ],
    eyes: [[48, 38], [65, 38]],
  },
  controle: {
    name: 'Controle',
    fills: [
      'M28 24C36 24 38 28 50 28C62 28 64 24 72 24C86 24 94 48 95 68C96 82 82 86 75 76C70 69 66 66 58 66L42 66C34 66 30 69 25 76C18 86 4 82 5 68C6 48 14 24 28 24Z',
    ],
    eyes: [[41, 46], [59, 46]],
  },
  estrela: {
    name: 'Estrela',
    fills: [
      'M50 17L60.6 38.4L84.2 41.9L67.1 58.6L71.2 82.1L50 71L28.8 82.1L32.9 58.6L15.8 41.9L39.4 38.4Z',
    ],
    round: 13,
    eyes: [[42, 52], [58, 52]],
    eyeScale: 0.9,
  },
  gato: {
    name: 'Gato',
    fills: [
      'M20 12C26 12 32 19 37 24C45 22 53 22 61 24C66 19 72 12 78 12C82 20 82 32 80 41C83 56 77 64 71 67L73 86C73 92 25 92 25 86L27 67C21 64 15 56 18 41C16 32 16 20 20 12Z',
    ],
    strokes: ['M70 84C90 86 94 70 85 63'],
    strokeWidth: 8,
    eyes: [[41, 44], [58, 44]],
  },
  lampada: {
    name: 'Lâmpada',
    fills: [
      'M50 7C72 7 86 22 86 41C86 57 73 62 67 73C66 75 34 75 33 73C27 62 14 57 14 41C14 22 28 7 50 7Z',
      'M36 72L64 72L63 85C61 94 39 94 37 85Z',
    ],
    eyes: [[41, 40], [59, 40]],
  },
  vaso: {
    name: 'Vasinho',
    fills: [
      'M20 46C20 42 23 40 27 40L73 40C77 40 80 42 80 46L80 54C80 58 78 60 75 60L70 86C69 91 66 93 62 93L38 93C34 93 31 91 30 86L25 60C22 60 20 58 20 54Z',
      'M49 33C36 37 19 31 14 14C32 10 48 16 49 33Z',
      'M51 28C52 12 69 3 88 6C87 23 70 34 51 28Z',
    ],
    strokes: ['M50 42L50 24'],
    strokeWidth: 8,
    eyes: [[41, 65], [59, 65]],
  },
  nuvem: {
    name: 'Nuvem',
    fills: [
      'M26 80C12 80 4 71 4 60C4 49 12 42 22 41C25 26 37 18 51 18C66 18 76 28 79 42C90 43 96 51 96 61C96 72 88 80 76 80Z',
    ],
    eyes: [[42, 53], [60, 53]],
  },
  lupa: {
    name: 'Lupa',
    fills: [circle(41, 41, 33)],
    strokes: ['M66 66L87 87'],
    strokeWidth: 14,
    eyes: [[33, 40], [50, 40]],
  },
  escudo: {
    name: 'Escudo',
    fills: ['M50 9C62 18 74 21 84 20C86 20 87 21 87 23C88 56 78 80 50 92C22 80 12 56 13 23C13 21 14 20 16 20C26 21 38 18 50 9Z'],
    eyes: [[41, 46], [59, 46]],
  },
  balao: {
    name: 'Balão de fala',
    fills: [
      'M24 13L76 13C87 13 94 20 94 31L94 55C94 66 87 73 76 73L48 73L31 90C28 93 24 91 24 87L24 73C13 73 6 66 6 55L6 31C6 20 13 13 24 13Z',
    ],
    eyes: [[41, 42], [59, 42]],
  },
  chapeu: {
    name: 'Chapéu de bruxa',
    fills: [
      'M30 66C34 46 36 22 52 10C60 5 76 14 78 22C79 27 72 26 66 25C64 36 68 52 72 66C84 68 95 74 95 79C95 88 75 91 50 91C25 91 5 88 5 79C5 74 18 68 30 66Z',
    ],
    eyes: [[43, 58], [59, 58]],
  },
  coelho: {
    name: 'Coelho',
    fills: [
      'M33 46C23 32 21 8 31 7C42 6 47 26 45 42Z',
      'M67 46C77 32 79 8 69 7C58 6 53 26 55 42Z',
      'M50 36C70 36 82 50 82 66C82 82 68 92 50 92C32 92 18 82 18 66C18 50 30 36 50 36Z',
    ],
    eyes: [[41, 62], [59, 62]],
  },
  camera: {
    name: 'Câmera',
    fills: [
      'M9 34C9 28 13 26 18 26L29 26L34 18C35 16 37 15 40 15L60 15C63 15 65 16 66 18L71 26L82 26C87 26 91 28 91 34L91 75C91 81 87 84 81 84L19 84C13 84 9 81 9 75Z',
    ],
    highlights: [circle(50, 54, 23)],
    eyes: [[42, 53], [58, 53]],
    eyeScale: 0.9,
  },
  foguete: {
    name: 'Foguete',
    fills: [
      'M50 5C67 17 73 36 69 79L31 79C27 36 33 17 50 5Z',
      'M31 48C17 55 10 68 13 85C14 88 16 88 18 86C23 81 29 79 35 79Z',
      'M69 48C83 55 90 68 87 85C86 88 84 88 82 86C77 81 71 79 65 79Z',
      'M40 78L60 78C60 88 55 93 50 96C45 93 40 88 40 78Z',
    ],
    eyes: [[42, 44], [58, 44]],
  },
  passaro: {
    name: 'Passarinho',
    fills: [
      'M17 42C17 24 30 12 46 12C62 12 72 23 74 37L91 44C94 45 94 48 91 49L74 55C74 77 62 91 43 91C22 91 6 76 3 56C3 53 6 52 8 54C13 58 18 56 18 52C17 49 17 46 17 42Z',
    ],
    eyes: [[45, 38], [61, 38]],
    eyeScale: 0.9,
  },
  viralata: {
    name: 'Vira-lata',
    fills: [
      'M50 22C64 22 73 28 78 35C87 33 95 41 94 53C93 63 87 69 81 65C80 74 75 81 67 85C58 89 42 89 33 85C25 81 20 74 19 65C13 69 7 63 6 53C5 41 13 33 22 35C27 28 36 22 50 22Z',
    ],
    eyes: [
      [40.5, 55],
      [59.5, 55],
    ],
  },
  orelhudo: {
    name: 'Orelhudo',
    fills: [
      'M23 47C20 35 19 21 24 12C31 14 38 21 42 30C47 28.5 53 28.5 58 30C62 22 70 15 79 16C81 22 77 26 72 28.5C76 33 79 39 78 47C84 56 85 70 77 80C69 89 31 89 23 80C15 70 16 56 23 47Z',
    ],
    eyes: [
      [41, 59],
      [59, 59],
    ],
  },
  salsicha: {
    name: 'Salsicha',
    fills: [
      'M19 43C15 35 17 25 25 23C31 21.5 37 25 39 31C53 33 70 33 82 35.5C87 31 94 29 95.5 33.5C97 38 91 40 88.5 42C92.5 48.5 92 60 86 64L86 75C86 79.5 78 79.5 78 75L78 68.5C64 70.5 47 70.5 35 68.5L35 75C35 79.5 27 79.5 27 75L27 66C19 62 13 56.5 10.5 50.5C6.5 48.5 8 42 12.5 41.5C15 41.3 17 42 19 43Z',
    ],
    eyes: [
      [22.5, 37],
      [31, 37],
    ],
    eyeScale: 0.72,
  },
  osso: {
    name: 'Osso',
    fills: [
      'M27 36C22 24 6 27 8.5 39.5C1.5 45 6.5 59 17 57.5C20 63.5 29 64.5 32 60L68 60C71 64.5 80 63.5 83 57.5C93.5 59 98.5 45 91.5 39.5C94 27 78 24 73 36Z',
    ],
    eyes: [
      [43.5, 48],
      [56.5, 48],
    ],
    eyeScale: 0.78,
  },
  patinha: {
    name: 'Patinha',
    fills: [
      'M50 45C66 45 78.5 57.5 78.5 70C78.5 82 67 87 58.5 84.5C54.5 83.3 45.5 83.3 41.5 84.5C33 87 21.5 82 21.5 70C21.5 57.5 34 45 50 45Z',
      'M15.5 38.5C14 31 18.5 25.5 24 26.5C30 27.5 34 35 32 42C30.5 47.5 25 49.5 21 47.5C18 46 16.2 42.5 15.5 38.5Z',
      'M33.5 20C33.5 12.5 38 8 43 9C48.5 10 51 17 49.5 24C48 30 43 33 39 31.5C35.5 30 33.5 25.5 33.5 20Z',
      'M66.5 20C66.5 12.5 62 8 57 9C51.5 10 49 17 50.5 24C52 30 57 33 61 31.5C64.5 30 66.5 25.5 66.5 20Z',
      'M84.5 38.5C86 31 81.5 25.5 76 26.5C70 27.5 66 35 68 42C69.5 47.5 75 49.5 79 47.5C82 46 83.8 42.5 84.5 38.5Z',
    ],
    eyes: [
      [42, 67],
      [58, 67],
    ],
    eyeScale: 0.85,
  },
  cuia: {
    name: 'Cuia',
    fills: [
      'M27 31C27 26 73 26 73 31C81 41 85 57 81 71C77 84 63 91 50 91C37 91 23 84 19 71C15 57 19 41 27 31Z',
      'M59 31L69 8.5C70 6 74.5 7 73.8 9.8L66.5 32.5Z',
    ],
    highlights: ['M26 31C26 28 74 28 74 31C74 35 26 35 26 31Z'],
    eyes: [
      [41, 59],
      [59, 59],
    ],
  },
  chaleira: {
    name: 'Chaleira',
    fills: [
      'M25 79C20 61 29 44.5 50 44.5C71 44.5 80 61 75 79C73 85.5 27 85.5 25 79Z',
      'M29 63C21 59 13 51.5 8.5 45C7 42.5 10.5 40 13 42C19 48 25 52 31 54.5Z',
      'M31 47C31 21 69 21 69 47L61 47C61 31.5 39 31.5 39 47Z',
      'M44 44.5C44 38.5 56 38.5 56 44.5Z',
    ],
    eyes: [
      [42, 65],
      [58, 65],
    ],
  },
  bug: {
    name: 'Bug',
    fills: [
      'M50 31C68 31 79 46 79 62C79 78.5 66.5 89 50 89C33.5 89 21 78.5 21 62C21 46 32 31 50 31Z',
      'M37 33C37 19.5 63 19.5 63 33Z',
    ],
    strokes: [
      'M43 22C40 15 35 11 29 11',
      'M57 22C60 15 65 11 71 11',
      'M24 52L11 46',
      'M22 65L9 65',
      'M25 77L13 84',
      'M76 52L89 46',
      'M78 65L91 65',
      'M75 77L87 84',
    ],
    eyes: [
      [42, 57],
      [58, 57],
    ],
  },
  terminal: {
    name: 'Terminal',
    fills: [
      'M13 25C13 18.5 17.5 15.5 24 15.5L76 15.5C82.5 15.5 87 18.5 87 25L87 65C87 71.5 82.5 74.5 76 74.5L58.5 74.5L62.5 86.5L37.5 86.5L41.5 74.5L24 74.5C17.5 74.5 13 71.5 13 65Z',
    ],
    marks: ['M45 59.5L55 59.5'],
    eyes: [
      [42, 44],
      [58, 44],
    ],
  },
  tecla: {
    name: 'Tecla',
    fills: [
      'M13 31C13 21 20 16 30 16L70 16C80 16 87 21 87 31L87 71C87 81 80 86 70 86L30 86C20 86 13 81 13 71Z',
    ],
    highlights: ['M23 29C23 25 26 23 30 23L70 23C74 23 77 25 77 29L77 62C77 66 74 68 70 68L30 68C26 68 23 66 23 62Z'],
    eyes: [
      [42, 46],
      [58, 46],
    ],
  },
  lua: {
    name: 'Lua',
    fills: [
      'M63 13C40 15 23 33.5 23 54C23 74.5 40 91 62 91C70.5 91 78.5 87.5 85 81.5C66 81.5 50.5 67 50.5 48.5C50.5 32.5 57.5 20.5 63 13Z',
    ],
    eyes: [
      [32.5, 53],
      [42.5, 53],
    ],
    eyeScale: 0.78,
  },
};

export const MASCOT_COLORS = [
  '#F2F2EE',
  '#C9894E',
  '#E5484D',
  '#F76B15',
  '#F5B841',
  '#B8F25A',
  '#4CC38A',
  '#3DBFB0',
  '#3E7BFA',
  '#8B6CFF',
  '#E5559F',
  '#8A8A93',
];

const EYE_DARK = '#101012';
const EYE_LIGHT = '#F4F4F0';

/** Numa cor muito escura, olho preto some: usa olho claro. */
export function eyeColor(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 70 ? EYE_LIGHT : EYE_DARK;
}

// ---------------- escolha da pessoa (só neste navegador) ----------------

const KEY = 'rn_mascot';
// x e y são frações do espaço livre da tela: o lugar vale em qualquer tamanho.
const DEFAULTS = { shape: 'vinil', color: '#E5484D', visible: true, follow: false, x: 1, y: 1 };

const fraction = (n, fallback) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : fallback);

/** O que está salvo pode ser antigo ou ter sido mexido: só passa o que é válido. */
export function sanitizeMascot(raw) {
  const v = raw && typeof raw === 'object' ? raw : {};
  return {
    shape: Object.hasOwn(MASCOTS, v.shape) ? v.shape : DEFAULTS.shape,
    color: /^#[0-9a-f]{6}$/i.test(v.color) ? v.color : DEFAULTS.color,
    visible: v.visible !== false,
    follow: v.follow === true,
    x: fraction(v.x, DEFAULTS.x),
    y: fraction(v.y, DEFAULTS.y),
  };
}

let current = null;
const listeners = new Set();

export function getMascot() {
  if (!current) {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(KEY));
    } catch {}
    current = sanitizeMascot(saved);
  }
  return current;
}

export function setMascot(patch) {
  current = sanitizeMascot({ ...getMascot(), ...patch });
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {}
  for (const listener of listeners) listener();
}

export function subscribeMascot(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// ---------------- reações a coisas do site ----------------

const reactionListeners = new Set();

/** Ex.: reactMascot('done') quando a pessoa salva uma avaliação. */
export function reactMascot(name) {
  for (const listener of reactionListeners) listener(name);
}

export function onMascotReaction(listener) {
  reactionListeners.add(listener);
  return () => reactionListeners.delete(listener);
}
