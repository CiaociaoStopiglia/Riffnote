// src/app/lib/riffos.js
//
// Os Riffos: criaturas feitas de coisas da música que ajudam quem é PRO.
// Aqui ficam só os dados e a escolha da pessoa. A "vida" está em
// components/riffo/, a física em riffoPhysics.js e a ajuda em riffoHelp.js.

const circle = (cx, cy, r) =>
  `M${cx - r} ${cy}A${r} ${r} 0 1 1 ${cx + r} ${cy}A${r} ${r} 0 1 1 ${cx - r} ${cy}Z`;
const box = (x, y, w, h, r) =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;

/**
 * parts: desenhadas em ordem, em viewBox 100×100.
 *   d      caminho          tone  'body' | 'shade' | 'light' | 'dark'
 *   line   espessura, se for traço em vez de área
 *   move   'spin' | 'swing' | 'pulse' | 'wave', em volta do ponto `at`
 * eyes: centro de cada olho (pode ter um só) | feet: onde cada pé pisa
 * says: o que fala ao levar cócegas
 */
export const RIFFOS = {
  chiado: {
    name: 'Chiado',
    kind: 'Vinil derretido',
    bio: 'Dormiu no painel do carro, no sol, e nunca mais tocou igual. Jura que agora soa melhor.',
    color: '#E5484D',
    parts: [
      {
        d: 'M50 7C75 7 91 25 91 47C91 60 88 68 90 79C91 88 81 90 79 81C77 74 72 76 71 84C70 94 59 94 58 85C57 78 50 79 48 85C45 93 35 91 35 83C35 76 29 75 26 80C21 87 12 83 13 75C14 66 9 58 9 47C9 25 25 7 50 7Z',
        tone: 'body',
      },
      { d: 'M20 44C20 29 32 17 47 17', tone: 'shade', line: 3 },
      { d: 'M80 48C80 62 71 73 57 75', tone: 'shade', line: 3 },
      { d: circle(50, 47, 22), tone: 'light' },
    ],
    eyes: [[42, 44], [58, 44]],
    says: ['tsssc!', 'crec, crec!', 'vai riscar!'],
  },
  gravao: {
    name: 'Gravão',
    kind: 'Caixa de som',
    bio: 'Só fala em grave. Quando ri, os vizinhos reclamam e os quadros entortam.',
    color: '#8B6CFF',
    parts: [
      { d: 'M22 16L14 4M78 16L86 4', tone: 'shade', line: 6, move: 'wave', at: [50, 16] },
      { d: box(13, 13, 74, 76, 15), tone: 'body' },
      { d: circle(50, 62, 22), tone: 'shade' },
      { d: circle(50, 62, 14), tone: 'dark', move: 'pulse', at: [50, 62] },
      { d: circle(50, 62, 5), tone: 'light', move: 'pulse', at: [50, 62] },
    ],
    eyes: [[36, 28], [64, 28]],
    mouth: null,
    feet: [[30, 97], [70, 97]],
    says: ['HU HU HU', 'BUM!', 'treme tudo!'],
  },
  agudinha: {
    name: 'Agudinha',
    kind: 'Nota altíssima',
    bio: 'Vive três oitavas acima de todo mundo. Cachorro adora, taça de cristal nem tanto.',
    color: '#F5B841',
    parts: [
      { d: 'M50 28L50 4M41 30L28 10M59 30L72 10M35 38L17 27M65 38L83 27', tone: 'shade', line: 6, move: 'wave', at: [50, 40] },
      { d: 'M50 22C63 22 70 32 70 45L70 76C70 87 62 91 50 91C38 91 30 87 30 76L30 45C30 32 37 22 50 22Z', tone: 'body' },
      { d: 'M31 76Q50 85 69 76', tone: 'light', line: 5 },
    ],
    eyes: [[41, 45], [59, 45]],
    feet: [[41, 98], [59, 98]],
    says: ['iiiiiih!', 'ui ui ui!', 'fiiiiu!'],
  },
  palhete: {
    name: 'Palhete',
    kind: 'Palheta ninja',
    bio: 'Some no meio do solo e aparece embaixo do sofá três meses depois. É treino.',
    color: '#4CC38A',
    parts: [
      { d: 'M84 33C92 24 95 38 103 28M84 35C92 34 92 46 100 44', tone: 'shade', line: 6, move: 'wave', at: [84, 34] },
      { d: 'M50 92C43 92 13 54 11 33C9 16 27 9 50 9C73 9 91 16 89 33C87 54 57 92 50 92Z', tone: 'body' },
      { d: 'M14 24Q50 34 86 24L88 35Q50 46 12 35Z', tone: 'shade' },
    ],
    eyes: [[40, 53], [60, 53]],
    feet: [[50, 99]],
    says: ['iááá!', 'golpe baixo!', 'você não me viu'],
  },
  colo: {
    name: 'Coló',
    kind: 'Colcheia topetuda',
    bio: 'Vale meio tempo e vive atrasada. Gasta a outra metade arrumando o topete.',
    color: '#3E7BFA',
    parts: [
      { d: 'M63 13C66 30 92 26 88 55C82 42 74 41 63 42Z', tone: 'shade', move: 'wave', at: [63, 26] },
      { d: 'M62 68L62 14', tone: 'body', line: 9 },
      { d: 'M40 42C58 42 67 53 67 67C67 82 56 91 39 91C22 91 11 82 11 68C11 53 22 42 40 42Z', tone: 'body' },
      { d: 'M20 60Q24 51 33 50', tone: 'light', line: 4 },
    ],
    eyes: [[31, 65], [49, 65]],
    feet: [[28, 98], [50, 98]],
    says: ['meu topete!', 'ih, atrasei', 'lá lá lá!'],
  },
  bemolho: {
    name: 'Bemolho',
    kind: 'Bemol caracol',
    bio: 'Meio tom mais baixo e dez vezes mais devagar. Chega sempre na hora do refrão.',
    color: '#F76B15',
    parts: [
      { d: 'M21 86L21 30', tone: 'light', line: 13 },
      { d: 'M21 86L86 86', tone: 'light', line: 13 },
      { d: 'M15 18L9 5M27 18L33 5', tone: 'light', line: 4, move: 'wave', at: [21, 20] },
      { d: circle(21, 27, 14), tone: 'light' },
      { d: circle(58, 58, 29), tone: 'body' },
      { d: 'M58 59C58 52 68 52 69 61C70 72 53 76 47 65C40 51 56 39 69 45', tone: 'shade', line: 5 },
    ],
    eyes: [[16, 26], [27, 26]],
    eyeScale: 0.7,
    mouth: [21, 35],
    says: ['caaalma…', 'he… he… he…', 'devagar aí'],
  },
  susto: {
    name: 'Susto',
    kind: 'Sustenido assustado',
    bio: 'Um sustenido que vive meio tom acima do normal. Se assusta com a própria sombra.',
    color: '#E5559F',
    parts: [
      { d: 'M38 14L33 88M67 12L62 86', tone: 'body', line: 13 },
      { d: 'M13 38L89 32M11 69L87 63', tone: 'shade', line: 11, move: 'wave', at: [50, 50] },
      { d: box(26, 28, 48, 45, 14), tone: 'body' },
    ],
    eyes: [[41, 47], [59, 47]],
    eyeScale: 1.15,
    feet: [[33, 97], [62, 97]],
    says: ['AAAI!', 'que susto!', 'avisa antes!'],
  },
  perai: {
    name: 'Peraí',
    kind: 'Fermata de um olho só',
    bio: 'Pede pra todo mundo segurar só mais um pouquinho. Está nisso desde 1987.',
    color: '#3DBFB0',
    parts: [
      { d: 'M6 74C6 37 24 15 50 15C76 15 94 37 94 74C94 84 80 84 78 74C75 54 66 43 50 43C34 43 25 54 22 74C20 84 6 84 6 74Z', tone: 'body' },
      { d: 'M19 43C25 31 34 25 45 24', tone: 'light', line: 5 },
      { d: circle(50, 68, 23), tone: 'shade', move: 'pulse', at: [50, 68] },
      { d: circle(50, 68, 17), tone: 'light' },
    ],
    eyes: [[50, 67]],
    eyeScale: 1.25,
    mouth: null,
    says: ['seguuura…', 'peraí, peraí!', 'só mais um pouco'],
  },
  embolada: {
    name: 'Embolada',
    kind: 'Fita enrolada',
    bio: 'A fita escapou em 1994 e ela nunca mais se desenrolou. Anda sempre com uma caneta.',
    color: '#C9894E',
    parts: [
      { d: 'M28 70C10 84 30 100 40 88C48 78 34 70 50 72C68 74 52 96 66 96C82 96 88 82 72 70', tone: 'shade', line: 5, move: 'wave', at: [50, 70] },
      { d: box(5, 16, 90, 60, 13), tone: 'body' },
      { d: box(15, 25, 70, 32, 16), tone: 'light' },
      { d: 'M31 28V33M31 49V54M18 41H23M39 41H44', tone: 'shade', line: 4, move: 'spin', at: [31, 41] },
      { d: 'M69 28V33M69 49V54M56 41H61M77 41H82', tone: 'shade', line: 4, move: 'spin', at: [69, 41] },
    ],
    eyes: [[31, 41], [69, 41]],
    eyeScale: 0.85,
    mouth: [50, 64],
    says: ['desenrola!', 'me rebobina!', 'nó de novo não'],
  },
  fole: {
    name: 'Fole',
    kind: 'Sanfona centopeia',
    bio: 'Respira fundo antes de cada frase. Em junho, some: tem festa todo dia.',
    color: '#B8F25A',
    parts: [
      { d: box(80, 33, 15, 50, 6), tone: 'shade' },
      { d: box(70, 37, 12, 46, 6), tone: 'body' },
      { d: box(61, 40, 12, 43, 6), tone: 'shade' },
      { d: box(52, 40, 12, 43, 6), tone: 'body' },
      { d: box(43, 37, 12, 46, 6), tone: 'shade' },
      { d: 'M16 24L10 10M32 24L38 10', tone: 'shade', line: 5, move: 'wave', at: [24, 26] },
      { d: box(4, 22, 42, 61, 15), tone: 'body' },
      { d: 'M86 44H90M86 54H90M86 64H90', tone: 'light', line: 4 },
    ],
    eyes: [[16, 46], [34, 46]],
    feet: [[16, 92], [34, 92], [58, 92], [76, 92], [90, 92]],
    says: ['fuóóóm!', 'sem ar, sem ar!', 'olha o São João!'],
  },
  tique: {
    name: 'Tique',
    kind: 'Metrônomo pontual',
    bio: 'Nunca perdeu um compasso nem uma chance de avisar que você perdeu.',
    color: '#8A8A93',
    parts: [
      { d: 'M50 74L50 3', tone: 'shade', line: 5, move: 'swing', at: [50, 74] },
      { d: circle(50, 11, 8), tone: 'light', move: 'swing', at: [50, 74] },
      { d: 'M40 25L60 25C65 25 67 27 68 31L83 81C84 87 81 90 75 90L25 90C19 90 16 87 17 81L32 31C33 27 35 25 40 25Z', tone: 'body' },
      { d: 'M28 78H72', tone: 'shade', line: 5 },
    ],
    eyes: [[41, 51], [59, 51]],
    feet: [[32, 98], [68, 98]],
    says: ['tic tac tic!', 'fora do tempo!', 'um, dois, três…'],
  },
  plugo: {
    name: 'Plugo',
    kind: 'Cabo temperamental',
    bio: 'Dá mau contato quando sente ciúme. Se embola sozinho, ninguém sabe como.',
    color: '#F2F2EE',
    parts: [
      { d: 'M14 78C30 98 92 96 86 74C80 54 30 74 24 52C20 36 32 30 42 30', tone: 'shade', line: 12 },
      { d: 'M14 78L7 70', tone: 'body', line: 14 },
      { d: 'M76 26H92', tone: 'light', line: 9, move: 'wave', at: [70, 26] },
      { d: 'M85 26H86', tone: 'shade', line: 10, move: 'wave', at: [70, 26] },
      { d: box(34, 7, 43, 39, 13), tone: 'body' },
    ],
    eyes: [[47, 24], [64, 24]],
    eyeScale: 0.9,
    says: ['bzzzt!', 'deu curto!', 'mau contato!'],
  },
};

export const RIFFO_COLORS = [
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

const rgb = (hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
const mix = (hex, other, amount) => {
  const [a, b] = [rgb(hex), rgb(other)];
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, '0')).join('')}`;
};

/** As quatro tintas de um Riffo a partir de uma cor só. */
export function riffoTones(hex) {
  const [r, g, b] = rgb(hex);
  const isDark = 0.299 * r + 0.587 * g + 0.114 * b < 70;
  // Numa cor muito escura, sombra e olho pretos sumiriam: clareia os dois.
  return {
    body: hex,
    shade: isDark ? mix(hex, '#ffffff', 0.28) : mix(hex, '#141016', 0.36),
    light: mix(hex, '#ffffff', isDark ? 0.16 : 0.42),
    dark: isDark ? '#F4F4F0' : '#141016',
    glint: isDark ? '#141016' : '#ffffff',
  };
}

// ---------------- escolha da pessoa (só neste navegador) ----------------

const KEY = 'rn_riffo';
// x e y são frações do espaço livre da tela: o lugar vale em qualquer tamanho.
const DEFAULTS = { shape: 'chiado', visible: true, follow: false, voice: true, x: 1, y: 1 };

const fraction = (n, fallback) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : fallback);

/** O que está salvo pode ser antigo ou ter sido mexido: só passa o que é válido. */
export function sanitizeRiffo(raw) {
  const v = raw && typeof raw === 'object' ? raw : {};
  const shape = Object.hasOwn(RIFFOS, v.shape) ? v.shape : DEFAULTS.shape;
  return {
    shape,
    color: /^#[0-9a-f]{6}$/i.test(v.color) ? v.color : RIFFOS[shape].color,
    visible: v.visible !== false,
    follow: v.follow === true,
    voice: v.voice !== false,
    x: fraction(v.x, DEFAULTS.x),
    y: fraction(v.y, DEFAULTS.y),
  };
}

let current = null;
const listeners = new Set();

export function getRiffo() {
  if (!current) {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(KEY));
    } catch {}
    current = sanitizeRiffo(saved);
  }
  return current;
}

export function setRiffo(patch) {
  current = sanitizeRiffo({ ...getRiffo(), ...patch });
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {}
  for (const listener of listeners) listener();
}

export function subscribeRiffo(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// ---------------- reações a coisas do site ----------------

const reactionListeners = new Set();

/** Ex.: reactRiffo('done') quando a pessoa salva uma avaliação. */
export function reactRiffo(name) {
  for (const listener of reactionListeners) listener(name);
}

export function onRiffoReaction(listener) {
  reactionListeners.add(listener);
  return () => reactionListeners.delete(listener);
}
