// src/app/lib/socialLogin.js
import { FacebookAuthProvider, GoogleAuthProvider } from 'firebase/auth';

// O login com Facebook só funciona depois de configurado na Meta e no Firebase.
// Até lá o botão não aparece. Pra ligar: NEXT_PUBLIC_FACEBOOK_LOGIN=1 no
// .env.local e na Vercel.
export const FACEBOOK_ENABLED = process.env.NEXT_PUBLIC_FACEBOOK_LOGIN === '1';

export function googleProvider() {
  const provider = new GoogleAuthProvider();
  // Sempre deixa escolher a conta, em vez de entrar direto na última usada.
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

export function facebookProvider() {
  const provider = new FacebookAuthProvider();
  provider.addScope('email');
  provider.setCustomParameters({ locale: 'pt_BR' });
  return provider;
}

/**
 * A foto que vem do Facebook não serve: sem um token ela vira a silhueta cinza,
 * e quem visse o perfil mandaria o próprio IP pra Meta.
 */
export const isFacebookPhoto = (url) => /^https:\/\/([\w-]+\.)*(facebook\.com|fbcdn\.net|fbsbx\.com)\//.test(url || '');

const hasProvider = (user, id) => !!user?.providerData.some((p) => p.providerId === id);

/** Login externo da conta: 'Google', 'Facebook' ou null (só e-mail e senha). */
export function socialLoginName(user) {
  if (hasProvider(user, 'google.com')) return 'Google';
  if (hasProvider(user, 'facebook.com')) return 'Facebook';
  return null;
}

/** Quem só entra com Google/Facebook não tem senha no Riffnote. */
export const hasPassword = (user) => hasProvider(user, 'password');
