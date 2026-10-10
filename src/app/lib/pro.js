// src/app/lib/pro.js
//
// Liberação PRO só para testes internos, enquanto não existe assinatura de
// verdade (sem Stripe/Mercado Pago ainda). A lista é por e-mail porque é o
// jeito mais simples de reconhecer as duas contas de teste sem precisar de
// um campo novo no Firestore. Quando a assinatura existir, troca isProUser
// por uma checagem em users/{uid}.pro (ou claim do Firebase Auth) e essa
// lista pode sumir.
const PRO_TEST_EMAILS = ['joao.stopiglia4@gmail.com', 'gustavo.v.ferreira12@aluno.senai.br', 'rebeca.g.alves@aluno.senai.br', 'stopiglia.design@gmail.com'];

// Data em que cada conta de teste "assinou" (pro selo evolutivo, ver proTier).
const PRO_SINCE = {
  'joao.stopiglia4@gmail.com': '2025-01-01', // nível máximo (lenda) pra testes
  'gustavo.v.ferreira12@aluno.senai.br': '2026-10-08',
  'rebeca.g.alves@aluno.senai.br': '2026-10-09',
  'stopiglia.design@gmail.com': '2025-01-01'
};

export function isProUser(user) {
  if (!user?.email) return false;
  return PRO_TEST_EMAILS.includes(user.email.toLowerCase());
}

/** Dias desde que a conta virou PRO (0 se não for PRO ou não tiver data). */
export function proDaysSince(user) {
  const since = user?.email && PRO_SINCE[user.email.toLowerCase()];
  if (!since) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(since).getTime()) / 86400000));
}

/**
 * Selo PRO evolutivo: a cor/nome mudam com o tempo de assinatura.
 * Limiares pensados pra mostrar evolução mesmo em testes rápidos
 * (dias reais; ajuste quando a assinatura for de verdade).
 */
export const PRO_TIERS = [
  { id: 'bronze', name: 'PRO', minDays: 0, from: '#8a5a33', to: '#5c3a1f', text: '#f3e6d3' },
  { id: 'prata', name: 'PRO', minDays: 7, from: '#8a93a3', to: '#5b6372', text: '#f5f7fa' },
  { id: 'ouro', name: 'PRO', minDays: 30, from: '#e0ab3c', to: '#b8842a', text: '#2a1c05' },
  { id: 'platina', name: 'PRO', minDays: 90, from: '#9fe3e0', to: '#4fb8c4', text: '#0a2426' },
  { id: 'lenda', name: 'PRO', minDays: 365, from: '#c060e0', to: '#5f6ff5', text: '#f5edff' },
];

export function getProTier(user) {
  const days = proDaysSince(user);
  let tier = PRO_TIERS[0];
  for (const t of PRO_TIERS) {
    if (days >= t.minDays) tier = t;
  }
  return tier;
}
