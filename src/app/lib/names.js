// src/app/lib/names.js
//
// Nome que aparece pra OUTRAS pessoas. O e-mail é dado pessoal (LGPD): nunca
// pode servir de substituto quando alguém não tem nome.
const LOOKS_LIKE_EMAIL = /\S+@\S+\.\S+/;

/** Nome já salvo -> nome seguro pra exibir. */
export function safeName(name, fallback = 'Sem nome') {
  const clean = (name || '').trim();
  return clean && !LOOKS_LIKE_EMAIL.test(clean) ? clean : fallback;
}

/** Usuário logado ou perfil -> nome seguro pra gravar em conteúdo público. */
export function publicName(person, fallback) {
  return safeName(person?.displayName, fallback);
}
