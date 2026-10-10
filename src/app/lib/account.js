// src/app/lib/account.js
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  verifyBeforeUpdateEmail,
  updatePassword,
  deleteUser,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { listFollowing, listFollowers, unfollowUser } from './social';
import { getVisitorId } from './analytics';

/**
 * O Firebase exige que a pessoa tenha logado "recentemente" pra fazer
 * qualquer alteração sensível (trocar e-mail ou senha). Se a sessão for
 * antiga, essas chamadas falham com auth/requires-recent-login — por isso
 * sempre reautenticamos com a senha atual antes.
 */
async function reauthenticate(currentPassword) {
  const user = auth.currentUser;
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
}

/**
 * Troca de e-mail: por segurança, o Firebase não troca na hora — ele manda
 * um link de confirmação pro NOVO e-mail, e só troca depois que a pessoa
 * clica nesse link.
 */
export async function changeEmail(newEmail, currentPassword) {
  await reauthenticate(currentPassword);
  await verifyBeforeUpdateEmail(auth.currentUser, newEmail);
}

export async function changePassword(currentPassword, newPassword) {
  await reauthenticate(currentPassword);
  await updatePassword(auth.currentUser, newPassword);
}

// ---------------- excluir conta (LGPD, art. 18 IX) ----------------

function isGoogleAccount(user) {
  return user.providerData.some((p) => p.providerId === 'google.com');
}

/**
 * Mesma exigência de "login recente" das outras alterações sensíveis.
 * Conta Google reautentica com popup; conta e-mail/senha pede a senha.
 */
export async function reauthenticateForDeletion(currentPassword) {
  const user = auth.currentUser;
  if (isGoogleAccount(user)) {
    await reauthenticateWithPopup(user, new GoogleAuthProvider());
  } else {
    await reauthenticate(currentPassword);
  }
}

// Apaga todos os docs de uma subcoleção users/{uid}/{name}, em lotes de
// 400 (limite do Firestore é 500 por batch).
async function deleteOwnSubcollection(uid, name) {
  try {
    const snap = await getDocs(collection(db, 'users', uid, name));
    for (let i = 0; i < snap.docs.length; i += 400) {
      const batch = writeBatch(db);
      for (const d of snap.docs.slice(i, i + 400)) batch.delete(d.ref);
      await batch.commit();
    }
  } catch {
    // Alguma subcoleção pode não existir ou a regra pode não liberar —
    // segue apagando o resto em vez de travar a exclusão inteira.
  }
}

/**
 * Apaga os dados do Firestore ligados à conta (mas NÃO a conta em si).
 * Separado de deleteAccount() pra dar pra chamar de novo se a exclusão
 * do usuário do Auth falhar (ex.: requires-recent-login) sem duplicar
 * trabalho.
 *
 * O que fica de fora, por limitação conhecida:
 *   - albumStats/{albumId} e reviewVotes/{reviewId}: contadores agregados
 *     compartilhados com outras pessoas. Apagar só a nota desta pessoa sem
 *     recalcular doc por doc ficaria caro demais pra fazer no cliente;
 *     o viés que isso deixa é pequeno (alguns pontos numa média).
 *   - analyticsVisitors/{visitorId}: hoje a regra de referência bloqueia
 *     delete nessa coleção (allow delete: if false) — ver
 *     firestore-account.rules pra liberar a própria pessoa apagar o
 *     próprio doc, se quiser cobrir esse caso também.
 */
export async function deleteAccountData(uid) {
  // Desfaz os dois lados de cada relação de seguir (apaga o doc espelhado
  // na outra conta e decrementa os contadores dos dois).
  const [following, followers] = await Promise.all([listFollowing(uid), listFollowers(uid)]);
  for (const person of following) await unfollowUser(uid, person.uid).catch(() => {});
  for (const person of followers) await unfollowUser(person.uid, uid).catch(() => {});

  // Listas criadas por essa pessoa.
  try {
    const listsSnap = await getDocs(query(collection(db, 'lists'), where('ownerId', '==', uid)));
    for (const d of listsSnap.docs) await deleteDoc(d.ref).catch(() => {});
  } catch {
    // sem permissão de listar/apagar — segue o resto
  }

  for (const name of [
    'ratings',
    'trackRatings',
    'activity',
    'listenlist',
    'notifications',
    'reviewVotes',
    'discoverDecisions',
    'visits',
  ]) {
    await deleteOwnSubcollection(uid, name);
  }

  // Melhor esforço: só funciona depois que a regra de firestore-account.rules
  // (que libera a própria pessoa apagar o próprio doc) for publicada.
  await deleteDoc(doc(db, 'analyticsVisitors', getVisitorId())).catch(() => {});

  await deleteDoc(doc(db, 'users', uid)).catch(() => {});
}

/** Apaga os dados e, por último, a conta no Firebase Auth. */
export async function deleteAccount(currentPassword) {
  const user = auth.currentUser;
  await reauthenticateForDeletion(currentPassword);
  await deleteAccountData(user.uid);
  await deleteUser(user);
}
