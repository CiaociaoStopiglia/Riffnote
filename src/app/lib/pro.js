// src/app/lib/pro.js
//
// PRO liberado à mão, enquanto não existe assinatura de verdade (sem
// Stripe/Mercado Pago ainda): vale pra quem tem `proSince` ('AAAA-MM-DD') em
// roles/{uid}, definido pelo admin em /admin. Ver lib/roles.js.
import { roleOf } from './roles';

export function isProUser(person) {
  return !!roleOf(person).proSince;
}

/** Dias desde que a conta virou PRO (0 se não for PRO). */
export function proDaysSince(person) {
  const since = roleOf(person).proSince;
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
