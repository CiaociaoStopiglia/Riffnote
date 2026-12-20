// src/app/lib/profileBg.js
//
// Fundo do perfil (users/{uid}.bgTheme guarda o id) — independente do tema
// do card (ver cardThemes.js): a pessoa pode misturar qualquer fundo com
// qualquer card, um não depende do outro. Cada opção tem uma cor pro modo
// escuro e outra pro modo claro, pensadas pra combinar com os tons dos
// temas de card sem precisar ser a mesma paleta.
// null/'padrao' = sem override (usa o --bg-void padrão do site).
import { getCardTheme } from './cardThemes';

export const DEFAULT_PROFILE_BG = 'padrao';

export const PROFILE_BG_THEMES = [
  { id: 'padrao', name: 'Padrão' },
  { id: 'vinho', name: 'Vinho', dark: '#1c0d12', light: '#f3e2e6', pro: true },
  { id: 'cafe', name: 'Café', dark: '#19110a', light: '#f1e6d8', pro: true },
  { id: 'musgo', name: 'Musgo', dark: '#10140c', light: '#e9edda', pro: true },
  { id: 'petroleo', name: 'Petróleo', dark: '#061617', light: '#dcf0ef', pro: true },
  { id: 'meianoite', name: 'Meia-noite', dark: '#0a0e1c', light: '#e3e8f8', pro: true },
  { id: 'ametista', name: 'Ametista', dark: '#150c1f', light: '#ece2f7', pro: true },
  { id: 'esmeralda', name: 'Esmeralda', dark: '#06160f', light: '#dcf2e7', pro: true },
  { id: 'ferrugem', name: 'Ferrugem', dark: '#1c0e06', light: '#f5e2d6', pro: true },
  { id: 'grafite', name: 'Grafite', dark: '#121215', light: '#e6e6ea', pro: true },
  { id: 'amarelo', name: 'Amarelo', dark: '#1c1604', light: '#f7efcf', pro: true },

  // -- fundos em gradiente (3 cores se misturando, não uma cor só) --
  {
    id: 'aurora',
    name: 'Aurora',
    pro: true,
    gradient: true,
    dark: '#061a18',
    light: '#dff5ef',
    darkGradient: 'linear-gradient(135deg, #061a18 0%, #0a2f3f 55%, #1a2f4a 100%)',
    lightGradient: 'linear-gradient(135deg, #dff5ef 0%, #d8ecf5 55%, #e3e8f8 100%)',
  },
  {
    id: 'pordosol',
    name: 'Pôr do sol',
    pro: true,
    gradient: true,
    dark: '#1c0e06',
    light: '#f7e9d8',
    darkGradient: 'linear-gradient(135deg, #2a1206 0%, #3a1a14 50%, #1c0e24 100%)',
    lightGradient: 'linear-gradient(135deg, #f7e2c8 0%, #f3d8d4 50%, #ece0f0 100%)',
  },
  {
    id: 'nebulosa',
    name: 'Nebulosa',
    pro: true,
    gradient: true,
    dark: '#120a1f',
    light: '#ece4f7',
    darkGradient: 'linear-gradient(135deg, #1a0a24 0%, #120a3a 55%, #0a1430 100%)',
    lightGradient: 'linear-gradient(135deg, #ece0f5 0%, #e0e2f7 55%, #dce8f5 100%)',
  },
  {
    id: 'crepusculo',
    name: 'Crepúsculo',
    pro: true,
    gradient: true,
    dark: '#1f0e1a',
    light: '#f7e3ec',
    darkGradient: 'linear-gradient(135deg, #2a1420 0%, #3a1430 50%, #1a1038 100%)',
    lightGradient: 'linear-gradient(135deg, #f7dce6 0%, #f3d8ec 50%, #e4def5 100%)',
  },
  {
    id: 'girassol',
    name: 'Girassol',
    pro: true,
    gradient: true,
    dark: '#1c1604',
    light: '#f7efcf',
    darkGradient: 'linear-gradient(135deg, #2a1f04 0%, #1c1604 50%, #2a1206 100%)',
    lightGradient: 'linear-gradient(135deg, #fbf1c8 0%, #f7efcf 50%, #f7e2c8 100%)',
  },
  {
    id: 'glacial',
    name: 'Glacial',
    pro: true,
    gradient: true,
    dark: '#061a1e',
    light: '#e3f4f5',
    darkGradient: 'linear-gradient(135deg, #04161c 0%, #0a2a30 50%, #142a3a 100%)',
    lightGradient: 'linear-gradient(135deg, #dcf0f0 0%, #d8ecf5 50%, #e0eaf7 100%)',
  },

  // -- prêmios (lib/rewards.js): só aparecem pra quem pegou --
  {
    id: 'noitefeliz',
    name: 'Noite Feliz',
    reward: 'natal26-tema',
    gradient: true,
    dark: '#0d1a13',
    light: '#f1e6e2',
    darkGradient: 'linear-gradient(160deg, #2a0d17 0%, #160f14 45%, #0b1f15 100%)',
    lightGradient: 'linear-gradient(160deg, #f4dfe2 0%, #f2ece4 45%, #dfeadf 100%)',
  },
];

export const PROFILE_BG_IDS = PROFILE_BG_THEMES.map((t) => t.id);

export function getProfileBg(id) {
  return PROFILE_BG_THEMES.find((t) => t.id === id) || PROFILE_BG_THEMES[0];
}

/** Cor/gradiente pro `style` da página (null = sem override, usa o --bg-void padrão). */
export function profileBgStyle(id, theme) {
  const t = getProfileBg(id);
  const color = theme === 'light' ? t.light : t.dark;
  if (!color) return null;
  const style = { '--bg-void': color };
  if (t.gradient) {
    style.background = theme === 'light' ? t.lightGradient : t.darkGradient;
  }
  return style;
}

/**
 * Estilo da página do perfil inteira: o fundo vem do "Fundo do perfil"
 * (acima) e os blocos (álbuns, reviews, números) vêm só do "Tema do card".
 * Sem tema de card, os blocos ficam com as cores do site. As cores vão em --pt-*, que o globals.css aplica por cima
 * do tema do site (inclusive o de Natal) em tudo dentro de [data-profile-theme].
 */
export function profileThemeStyle(cardId, bgId, theme) {
  const style = { ...profileBgStyle(bgId, theme) };
  const card = getCardTheme(cardId);
  const light = theme === 'light';

  if (card.from) {
    Object.assign(
      style,
      light
        ? {
            '--pt-surface': `color-mix(in srgb, ${card.ring} 10%, #f7f2ea)`,
            '--pt-raised': `color-mix(in srgb, ${card.ring} 18%, #eee7dc)`,
            '--pt-line': `color-mix(in srgb, ${card.ring} 32%, #d8ccbb)`,
          }
        : {
            '--pt-surface': `color-mix(in srgb, ${card.to} 82%, ${card.from})`,
            '--pt-raised': `color-mix(in srgb, ${card.to} 55%, ${card.from})`,
            '--pt-line': `color-mix(in srgb, ${card.ring} 22%, ${card.to})`,
            '--pt-accent': card.accent,
          }
    );
  }
  return Object.keys(style).length ? style : undefined;
}

/** Props da página do perfil: o estilo e os atributos que ligam as cores do tema. */
export function profileThemeProps(cardId, bgId, theme) {
  const style = profileThemeStyle(cardId, bgId, theme);
  return {
    style,
    'data-profile-theme': style?.['--pt-surface'] ? '' : undefined,
    'data-profile-accent': style?.['--pt-accent'] ? '' : undefined,
  };
}
