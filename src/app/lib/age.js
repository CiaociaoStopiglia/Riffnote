// src/app/lib/age.js
//
// Idade mínima. Mudar MIN_AGE muda junto o cadastro, as Regras e a Política.
// A data de nascimento NUNCA é enviada nem salva: serve só pra fazer a conta
// no navegador. Guardamos apenas que a idade foi confirmada (ageConfirmedAt).
export const MIN_AGE = 13;

/** 'AAAA-MM-DD' -> idade em anos completos, ou null se a data não faz sentido. */
export function ageFrom(birthDate, today = new Date()) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate || '');
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getMonth() !== month - 1 || date > today) return null;

  const hadBirthday =
    today.getMonth() > month - 1 || (today.getMonth() === month - 1 && today.getDate() >= day);
  const age = today.getFullYear() - year - (hadBirthday ? 0 : 1);
  return age <= 120 ? age : null;
}

// Lembra neste navegador que a conta já confirmou, pra não ler o perfil toda vez.
const keyFor = (uid) => `rn_age_${uid}`;

export function isAgeRemembered(uid) {
  try {
    return localStorage.getItem(keyFor(uid)) === '1';
  } catch {
    return false;
  }
}

export function rememberAge(uid) {
  try {
    localStorage.setItem(keyFor(uid), '1');
  } catch {}
}
