// src/app/lib/badges.js
//
// Selos (estilo emblemas do Discord) mostrados no card do perfil.
// Por enquanto são concedidos à mão, por e-mail, igual ao PRO de testes
// (ver lib/pro.js). Quando houver regra automática (sequência, horário da
// resenha etc.), dá pra gravar em users/{uid}.badges e ler daqui.

export const BADGES = [
  // Difíceis
  {
    id: 'primeira-prensagem',
    name: 'Primeira Prensagem',
    description: 'Criou a conta antes do lançamento do PRO. Nunca mais será dado.',
    secret: false,
  },
  {
    id: 'edicao-numerada',
    name: 'Edição Numerada',
    description: 'Um dos 100 primeiros assinantes PRO.',
    secret: false,
  },
  {
    id: 'caca-bugs-ouro',
    name: 'Caça-bugs Ouro',
    description: 'Reportou uma falha séria, não um errinho de texto.',
    secret: false,
  },
  {
    id: 'colaborador',
    name: 'Colaborador',
    description: 'Ajudou a construir o site: catálogo, tradução ou moderação.',
    secret: false,
  },
  // Secretos
  {
    id: 'insonia',
    name: 'Insônia',
    description: 'Publicou uma resenha entre 3h e 5h da manhã.',
    secret: true,
  },
  {
    id: 'do-contra',
    name: 'Do Contra',
    description: 'Deu a nota mínima para o álbum nº 1 do chart.',
    secret: true,
  },
  {
    id: 'disco-riscado',
    name: 'Disco Riscado',
    description: 'Registrou o mesmo álbum 50 vezes no diário.',
    secret: true,
  },
];

const ALL_BADGE_IDS = BADGES.map((b) => b.id);

const PRIMEIRA_PRENSAGEM_EMAILS = [
  'rebeca.g.alves@aluno.senai.br',
  'gustavo.v.ferreira12@aluno.senai.br',
  'ana.sluiza08@gmail.com',
  'wushu.edu@gmail.com',
  'lurodasilva66@gmail.com',
  'j17duarte@hotmail.com',
  'dudoca684@gmail.com',
  'felipesayagin13@gmail.com',
  'g_eugeniodvoranen@hotmail.com',
  'jesusfreakworship@gmail.com',
  'arthur3008mn@gmail.com',
  'israel23102009@gmail.com',
  'victorhugo.hugo63@gmail.com',
  'ruan.hue2019@gmail.com',
  'dudadeandrade13@gmail.com',
  'julia.e.miranda@aluno.senai.br',
];

// Número gravado no selo Edição Numerada (ordem em que assinaram o PRO).
const EDICAO_NUMERADA = {
  'joao.stopiglia4@gmail.com': 1,
  'gustavo.v.ferreira12@aluno.senai.br': 2,
  'rebeca.g.alves@aluno.senai.br': 3,
};

const BADGE_GRANTS = {
  'joao.stopiglia4@gmail.com': ALL_BADGE_IDS,
  ...Object.fromEntries(PRIMEIRA_PRENSAGEM_EMAILS.map((e) => [e, ['primeira-prensagem']])),
  'gustavo.v.ferreira12@aluno.senai.br': ['primeira-prensagem', 'edicao-numerada', 'caca-bugs-ouro', 'colaborador'],
  'rebeca.g.alves@aluno.senai.br': ['primeira-prensagem', 'edicao-numerada'],
};

export function formatEditionNumber(n) {
  return `#${String(n).padStart(3, '0')}`;
}

/** Selos do dono do e-mail, na ordem de BADGES, com o número da edição quando houver. */
export function getUserBadges(email) {
  const key = email?.toLowerCase();
  const ids = (key && BADGE_GRANTS[key]) || [];
  return BADGES.filter((b) => ids.includes(b.id)).map((b) =>
    b.id === 'edicao-numerada' ? { ...b, number: EDICAO_NUMERADA[key] || null } : b,
  );
}
