// src/app/lib/riffos.js
//
// Os Riffos: criaturas feitas de coisas da música que ajudam quem é PRO.
// Aqui ficam só os dados e a escolha da pessoa. A "vida" está em
// components/riffo/, a física em riffoPhysics.js e a ajuda em riffoHelp.js.

import { sanitizeOutfit } from './riffoOutfits';

const oval = (cx, cy, rx, ry = rx) =>
  `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z`;
const box = (x, y, w, h, r) =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
// Corpo gordinho: uma elipse um pouco mais cheia nas bochechas.
const blob = (cx, cy, rx, ry) => {
  const [kx, ky] = [rx * 0.62, ry * 0.62];
  return `M${cx} ${cy - ry}C${cx + kx} ${cy - ry} ${cx + rx} ${cy - ky} ${cx + rx} ${cy}C${cx + rx} ${cy + ky} ${cx + kx} ${cy + ry} ${cx} ${cy + ry}C${cx - kx} ${cy + ry} ${cx - rx} ${cy + ky} ${cx - rx} ${cy}C${cx - rx} ${cy - ky} ${cx - kx} ${cy - ry} ${cx} ${cy - ry}Z`;
};
// Cores fixas dos acessórios: não mudam com a cor do corpo e aparecem em fundo escuro.
const CREAM = '#F6F0E4';
const CHALK = 'var(--riffo-chalk)'; // traço solto na página: creme no tema escuro, escuro no claro
const STEEL = '#C3CAD8';
const INK = '#17131C';
const SLATE = '#5A5468';
const GOLD = '#FFC21A';
const RED = '#F0402F';
const CYAN = '#2FD3F5';
const NAVY = '#3A2BD0';

/**
 * Tudo em viewBox 100×100. A luz e a sombra do corpo saem sozinhas.
 *   body    contorno do corpo
 *   back    atrás do corpo (topete, antena, casco)
 *   skin    pintado no corpo, sem vazar do contorno
 *   front   por cima de tudo (chapéu, fone)
 *   hands   mãos soltas: [x, y] e, se segura algo, `hold` (desenhado em volta de 0,0)
 *   eyes    meio dos dois olhos | eyeScale, pupil: tamanhos | single: um olho só
 *   mouth   [x, y, jeito]: 'sorriso', 'torto', 'reto' ou 'medo'
 *   lid     pálpebra parada: 'bravo' ou 'tedio' | lashes: cílios | ring: contorno
 * Cada parte: { d, tone, line, move, at }
 *   tone    'body' | 'shade' | 'light' | 'dark' ou uma cor fixa
 *   line    espessura, se for traço em vez de área
 *   move    'swing' | 'pulse' | 'wave' | 'breath', em volta do ponto `at`
 * says: o que fala ao levar cócegas
 */
export const RIFFOS = {
  chiado: {
    name: 'Chiado',
    kind: 'Vinil derretido',
    bio: 'Dormiu no painel do carro, no sol, e nunca mais tocou igual. Jura que agora soa melhor.',
    color: '#EF3E36',
    body: 'M50 25C72 25 86 38 86 56C86 66 84 71 84 79C84 87 75 88 74 81C73 77 69 78 68 84C67 92 57 92 56 85C55 81 50 81 48 84C45 89 36 89 35 82C34 78 30 78 28 81C25 87 16 85 16 77C17 70 14 64 14 56C14 38 28 25 50 25Z',
    back: [
      { d: 'M42 30C36 16 46 5 57 4C55 10 66 8 66 17C66 25 60 30 52 31Z', tone: 'body', move: 'wave', at: [50, 28] },
    ],
    skin: [{ d: 'M24 64C28 73 37 78 48 78M76 64C73 72 66 76 58 78M30 36C35 32 41 30 47 30', tone: 'shade', line: 2.4 }],
    front: [
      { d: 'M14 54C11 29 29 14 50 14C71 14 89 29 86 54', tone: SLATE, line: 4 },
      { d: 'M35 17C44 13 56 13 65 17', tone: STEEL, line: 7 },
      { d: oval(13, 57, 8, 12), tone: STEEL },
      { d: oval(87, 57, 8, 12), tone: STEEL },
      { d: oval(13, 57, 4, 7.5), tone: INK },
      { d: oval(87, 57, 4, 7.5), tone: INK },
    ],
    eyes: [50, 54],
    mouth: [50, 73, 'torto'],
    says: ['tsssc!', 'crec, crec!', 'vai riscar!'],
  },
  gravao: {
    name: 'Gravão',
    kind: 'Caixa de som',
    bio: 'Só fala em grave. Quando ri, os vizinhos reclamam e os quadros entortam.',
    color: '#8B5CF6',
    body: box(16, 24, 68, 64, 21),
    back: [
      { d: 'M38 32C26 24 25 14 33 13C38 13 42 16 44 20C43 9 47 3 53 4C60 5 61 14 58 21C62 16 70 14 73 19C76 25 68 31 60 33Z', tone: 'body', move: 'wave', at: [50, 30] },
      { d: 'M4 43C1 38 1 32 4 27M96 43C99 38 99 32 96 27', tone: CHALK, line: 3.6, move: 'pulse', at: [50, 36] },
    ],
    skin: [
      { d: oval(50, 81, 20), tone: 'shade' },
      { d: oval(50, 81, 15.5), tone: INK, move: 'pulse', at: [50, 81] },
      { d: oval(50, 81, 6), tone: 'light', move: 'pulse', at: [50, 81] },
    ],
    eyes: [50, 46],
    lid: 'bravo',
    hands: [{ at: [7, 67] }, { at: [93, 67] }],
    says: ['HU HU HU', 'BUM!', 'treme tudo!'],
  },
  agudinha: {
    name: 'Agudinha',
    kind: 'Nota altíssima',
    bio: 'Vive três oitavas acima de todo mundo. Cachorro adora, taça de cristal nem tanto.',
    color: '#FDB913',
    body: blob(50, 58, 35, 30),
    back: [
      {
        d: 'M22 48L15 25Q15 19 21 21L34 28L34 10Q37 4 41 9L50 22L59 9Q63 4 66 10L66 28L79 21Q85 19 85 25L78 48Z',
        tone: 'body',
        move: 'pulse',
        at: [50, 46],
      },
      { d: 'M6 49C3 44 3 39 6 34M-1 53C-6 45 -6 37 -1 30', tone: CHALK, line: 3, move: 'pulse', at: [4, 41] },
    ],
    eyes: [50, 56],
    lashes: true,
    hands: [
      { at: [9, 70] },
      {
        at: [93, 76],
        hold: [
          { d: 'M-1 9L2 -13', tone: '#E6157F', line: 6 },
          { d: oval(3, -19, 7.5), tone: STEEL },
          { d: 'M-4 -18L10 -20M2 -26L4 -12', tone: SLATE, line: 1.4 },
        ],
      },
    ],
    mouth: [50, 75, 'sorriso'],
    says: ['iiiiiih!', 'ui ui ui!', 'fiiiiu!'],
  },
  palhete: {
    name: 'Palhete',
    kind: 'Palheta ninja',
    bio: 'Some no meio do solo e aparece embaixo do sofá três meses depois. É treino.',
    color: '#22BF73',
    body: 'M50 90C37 90 13 62 13 44C13 29 30 24 50 24C70 24 87 29 87 44C87 62 63 90 50 90Z',
    back: [
      { d: 'M84 37C91 28 95 38 102 29M84 38C92 39 92 47 100 46', tone: NAVY, line: 6, move: 'wave', at: [84, 37] },
      { d: 'M44 30C36 18 40 8 49 8C52 4 63 5 62 13C62 21 57 24 56 30Z', tone: 'body' },
    ],
    skin: [{ d: 'M8 31Q50 41 92 31V42Q50 52 8 42Z', tone: NAVY }],
    eyes: [50, 57],
    eyeScale: 0.95,
    lid: 'bravo',
    hands: [
      {
        at: [9, 70],
        hold: [
          { d: 'M1 10L-1 -12', tone: CYAN, line: 4.5 },
          { d: 'M-8 -37L-8 -20Q-7 -12 -1 -12Q6 -12 5 -20L4 -38', tone: CYAN, line: 4.5 },
        ],
      },
      { at: [89, 73] },
    ],
    mouth: [50, 75, 'torto'],
    says: ['iááá!', 'golpe baixo!', 'você não me viu'],
  },
  colo: {
    name: 'Coló',
    kind: 'Colcheia topetuda',
    bio: 'Vale meio tempo e vive atrasada. Gasta a outra metade arrumando o topete.',
    color: '#3D82F7',
    body: blob(50, 60, 35, 28),
    back: [
      { d: 'M18 54C8 34 20 20 34 24C36 6 66 -2 84 8C97 16 91 31 79 28C87 36 86 46 82 54Z', tone: 'body' },
      { d: oval(7, 27, 4.5, 3.6), tone: GOLD, move: 'wave', at: [10, 20] },
      { d: 'M10.5 27V10C12 15 18 14 17 21', tone: GOLD, line: 2.6, move: 'wave', at: [10, 20] },
    ],
    front: [
      { d: 'M39 27C45 15 62 8 76 14', tone: 'light', line: 3.6 },
      { d: 'M50 31C58 24 66 23 75 27', tone: 'shade', line: 3.2 },
    ],
    eyes: [50, 58],
    hands: [
      { at: [9, 73] },
      {
        at: [92, 64],
        hold: [
          { d: 'M0 8L4 -26', tone: CHALK, line: 4 },
          { d: 'M4 -25L-5 -26M3.5 -20L-5 -21M3 -15L-6 -16M2 -10L-6 -11', tone: CHALK, line: 2 },
        ],
      },
    ],
    mouth: [50, 77, 'sorriso'],
    says: ['meu topete!', 'ih, atrasei', 'lá lá lá!'],
  },
  bemolho: {
    name: 'Bemolho',
    kind: 'Bemol caracol',
    bio: 'Meio tom mais baixo e dez vezes mais devagar. Chega sempre na hora do refrão.',
    color: '#FF7A1A',
    body: 'M42 37C60 37 70 49 71 62C73 72 84 75 94 74C100 75 98 84 90 86C80 89 60 89 44 89C24 89 11 79 11 63C11 47 24 37 42 37Z',
    back: [
      { d: oval(72, 49, 25), tone: '#8B5CF6' },
      { d: 'M73 51C73 45 81 45 82 52C83 61 69 64 63 55C57 42 70 33 82 37', tone: '#5B34C4', line: 4.5 },
      { d: 'M31 44L24 22M50 42L54 20', tone: 'body', line: 5, move: 'wave', at: [40, 44] },
      { d: `${oval(23, 18, 5.5)}${oval(55, 16, 5.5)}`, tone: 'body', move: 'wave', at: [40, 44] },
    ],
    eyes: [40, 60],
    lid: 'tedio',
    hands: [{ at: [4, 76] }],
    mouth: [40, 78, 'reto'],
    says: ['caaalma…', 'he… he… he…', 'devagar aí'],
  },
  susto: {
    name: 'Susto',
    kind: 'Sustenido assustado',
    bio: 'Um sustenido que vive meio tom acima do normal. Se assusta com a própria sombra.',
    color: '#EC1E8C',
    body: box(19, 26, 62, 60, 22),
    back: [
      { d: 'M6 46L94 40M6 74L94 68', tone: 'shade', line: 10, move: 'wave', at: [50, 57] },
      { d: 'M37 11L35 34M67 9L65 34', tone: 'body', line: 11 },
      { d: 'M35 78L34.5 87M64 78L63.5 87', tone: 'shade', line: 11 },
    ],
    front: [{ d: 'M88 12C92 18 94 20 92 23C90 26 85 25 85 21C85 18 87 16 88 12Z', tone: CYAN, move: 'pulse', at: [89, 20] }],
    eyes: [50, 55],
    eyeScale: 1.14,
    pupil: 0.62,
    hands: [{ at: [8, 25] }, { at: [94, 57] }],
    mouth: [50, 76, 'medo'],
    says: ['AAAI!', 'que susto!', 'avisa antes!'],
  },
  perai: {
    name: 'Peraí',
    kind: 'Fermata de um olho só',
    bio: 'Pede pra todo mundo segurar só mais um pouquinho. Está nisso desde 1987.',
    color: '#12BDB2',
    body: 'M50 28C71 28 86 42 86 64C86 81 73 88 50 88C27 88 14 81 14 64C14 42 29 28 50 28Z',
    back: [{ d: 'M20 25C25 3 75 3 80 25', tone: 'body', line: 8, move: 'wave', at: [50, 40] }],
    eyes: [50, 57],
    single: true,
    eyeScale: 1.5,
    hands: [
      {
        at: [8, 74],
        hold: [
          { d: 'M0 -22V-27M-4 -28H4', tone: RED, line: 4 },
          { d: oval(0, -11, 12), tone: RED },
          { d: oval(0, -11, 8.5), tone: CREAM },
          { d: 'M0 -11V-16M0 -11L4 -9', tone: INK, line: 2 },
        ],
      },
      { at: [95, 45] },
    ],
    mouth: [50, 81, 'reto'],
    says: ['seguuura…', 'peraí, peraí!', 'só mais um pouco'],
  },
  embolada: {
    name: 'Embolada',
    kind: 'Fita enrolada',
    bio: 'A fita escapou em 1994 e ela nunca mais se desenrolou. Anda sempre com uma caneta.',
    color: '#C4773B',
    body: box(11, 31, 78, 55, 17),
    back: [
      {
        d: 'M27 36C11 18 34 5 41 20C46 33 27 33 35 16C43 2 64 4 60 20C56 34 43 23 55 12C69 1 90 16 73 36',
        tone: 'shade',
        line: 4.5,
        move: 'wave',
        at: [50, 34],
      },
    ],
    skin: [
      { d: 'M27 92L32 76H68L73 92Z', tone: 'shade' },
      { d: box(18, 37, 64, 33, 12), tone: CREAM },
      { d: 'M18 44H82', tone: RED, line: 4 },
    ],
    eyes: [50, 54],
    eyeScale: 0.98,
    ring: true,
    hands: [
      { at: [5, 74] },
      {
        at: [94, 72],
        hold: [
          { d: 'M0 9L3 -22', tone: CYAN, line: 6 },
          { d: 'M3 -22L4 -29', tone: CREAM, line: 3.6 },
          { d: 'M0 9V10', tone: NAVY, line: 6 },
        ],
      },
    ],
    mouth: [50, 80, 'sorriso'],
    says: ['desenrola!', 'me rebobina!', 'nó de novo não'],
  },
  fole: {
    name: 'Fole',
    kind: 'Sanfona festeira',
    bio: 'Respira fundo antes de cada frase. Em junho, some: tem festa todo dia.',
    color: '#9BD61C',
    body: blob(50, 59, 30, 29),
    back: [
      { d: `${box(5, 40, 10, 38, 5)}${box(85, 40, 10, 38, 5)}`, tone: 'shade', move: 'breath', at: [50, 59] },
      { d: `${box(11, 36, 10, 46, 5)}${box(79, 36, 10, 46, 5)}`, tone: 'body', move: 'breath', at: [50, 59] },
      { d: `${box(17, 38, 10, 42, 5)}${box(73, 38, 10, 42, 5)}`, tone: 'shade' },
    ],
    skin: [
      { d: 'M10 77H90V95H10Z', tone: CREAM },
      { d: 'M36 77V83M43 77V83M50 77V83M57 77V83M64 77V83', tone: INK, line: 3.4 },
    ],
    front: [
      { d: 'M31 32C29 10 71 10 69 32Z', tone: '#FFD257' },
      { d: 'M30.5 25H69.5V33H30.5Z', tone: RED },
      { d: oval(50, 34, 36, 5.6), tone: '#FFD257' },
      { d: 'M17 36C32 41 68 41 83 36', tone: '#E79A1E', line: 2.4 },
    ],
    eyes: [50, 57],
    hands: [{ at: [1, 62] }, { at: [99, 62] }],
    says: ['fuóóóm!', 'sem ar, sem ar!', 'olha o São João!'],
  },
  tique: {
    name: 'Tique',
    kind: 'Metrônomo pontual',
    bio: 'Nunca perdeu um compasso nem uma chance de avisar que você perdeu.',
    color: '#8FA0BF',
    body: 'M40 25H60C67 25 71 28 73 34L87 74C90 83 85 88 77 88H23C15 88 10 83 13 74L27 34C29 28 33 25 40 25Z',
    back: [
      { d: 'M50 70L50 4', tone: CHALK, line: 4.5, move: 'swing', at: [50, 70] },
      { d: box(42, 7, 16, 11, 4), tone: RED, move: 'swing', at: [50, 70] },
    ],
    skin: [
      { d: 'M50 77L38 71V83ZM50 77L62 71V83Z', tone: RED },
      { d: oval(50, 77, 3), tone: '#B3231A' },
    ],
    eyes: [50, 54],
    lid: 'tedio',
    hands: [{ at: [4, 72] }, { at: [95, 68], hold: [{ d: 'M2 8L-5 -27', tone: CHALK, line: 2.8 }] }],
    mouth: [50, 68.5, 'reto'],
    says: ['tic tac tic!', 'fora do tempo!', 'um, dois, três…'],
  },
  plugo: {
    name: 'Plugo',
    kind: 'Cabo temperamental',
    bio: 'Dá mau contato quando sente ciúme. Se embola sozinho, ninguém sabe como.',
    color: '#F4EFE4',
    body: blob(50, 59, 34, 29),
    back: [
      { d: 'M76 78C100 92 108 66 94 62', tone: SLATE, line: 6, move: 'wave', at: [78, 78] },
      { d: 'M45 16V8Q50 -2 55 8V16Z', tone: STEEL },
      { d: box(42, 14, 16, 17, 2), tone: STEEL },
      { d: 'M43 19H57', tone: INK, line: 2.6 },
      { d: box(34, 25, 32, 14, 5), tone: SLATE },
    ],
    front: [
      { d: 'M14 14L4 29H11L8 41L19 25H12Z', tone: GOLD, move: 'pulse', at: [11, 28] },
      { d: 'M84 10L77 22H82L80 31L89 19H84Z', tone: GOLD, move: 'pulse', at: [83, 20] },
    ],
    eyes: [50, 57],
    hands: [{ at: [8, 73] }],
    mouth: [50, 76, 'torto'],
    says: ['bzzzt!', 'deu curto!', 'mau contato!'],
  },
};

export const RIFFO_COLORS = [
  '#F4EFE4',
  '#C4773B',
  '#EF3E36',
  '#FF7A1A',
  '#FDB913',
  '#9BD61C',
  '#22BF73',
  '#12BDB2',
  '#3D82F7',
  '#8B5CF6',
  '#EC1E8C',
  '#8FA0BF',
];

const rgb = (hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
const mix = (hex, other, amount) => {
  const [a, b] = [rgb(hex), rgb(other)];
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, '0')).join('')}`;
};

/** As tintas de um Riffo a partir de uma cor só. */
export function riffoTones(hex) {
  const [r, g, b] = rgb(hex);
  const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
  const isDark = brightness < 70;
  // Cor quente e clara (amarelo, laranja) escurece pro laranja; as outras, pro roxo.
  const warm = r > 200 && g > 90 && b < 110;
  return {
    body: hex,
    // Numa cor muito escura a sombra sumiria: clareia.
    shade: isDark ? mix(hex, '#ffffff', 0.2) : mix(hex, warm ? '#e0501c' : '#2a1450', warm ? 0.42 : 0.28),
    light: mix(hex, '#ffffff', isDark ? 0.3 : 0.45),
    dark: INK,
    mouth: isDark ? CREAM : INK,
    pale: brightness > 205, // olho branco precisa de contorno
  };
}

// ---------------- escolha da pessoa (só neste navegador) ----------------

const KEY = 'rn_riffo';
// x e y são frações do espaço livre da tela: o lugar vale em qualquer tamanho.
const DEFAULTS = { shape: 'chiado', visible: true, follow: false, voice: true, x: 1, y: 1 };

/** Tamanhos do Riffo que anda pelo site, em px. */
export const RIFFO_SIZES = { p: { label: 'Pequeno', px: 64 }, m: { label: 'Médio', px: 84 }, g: { label: 'Grande', px: 108 } };
export const NICK_MAX = 18;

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
    daily: v.daily === true,
    size: Object.hasOwn(RIFFO_SIZES, v.size) ? v.size : 'p',
    nick: typeof v.nick === 'string' ? v.nick.replace(/\s+/g, ' ').trim().slice(0, NICK_MAX).trim() : '',
    saves: Number.isInteger(v.saves) && v.saves > 0 ? v.saves : 0,
    outfit: sanitizeOutfit(v.outfit),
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

/** O nome que aparece: o apelido, se a pessoa deu um. */
export function riffoName(riffo) {
  return riffo.nick || RIFFOS[riffo.shape].name;
}

/** Surpresa do dia: um Riffo e uma cor que mudam à meia-noite, iguais o dia todo. */
export function dailyRiffo(date = new Date()) {
  const ids = Object.keys(RIFFOS);
  const day = date.getFullYear() * 372 + date.getMonth() * 31 + date.getDate();
  const hash = Math.imul(day, 2654435761) >>> 0;
  return { shape: ids[hash % ids.length], color: RIFFO_COLORS[(hash >>> 8) % RIFFO_COLORS.length] };
}

/** O Riffo que de fato aparece: com a surpresa ligada, o do dia. */
export function activeRiffo(riffo) {
  return riffo.daily ? { ...riffo, ...dailyRiffo() } : riffo;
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
