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
  collectionGroup,
  deleteDoc,
  doc,
  getDocs,
  increment,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from './firebase';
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

const BATCH = 400; // o Firestore aceita até 500 escritas por lote

async function deleteRefs(refs) {
  for (let i = 0; i < refs.length; i += BATCH) {
    const batch = writeBatch(db);
    for (const ref of refs.slice(i, i + BATCH)) batch.delete(ref);
    await batch.commit();
  }
}

async function deleteMatching(source) {
  const snap = await getDocs(source);
  await deleteRefs(snap.docs.map((d) => d.ref));
}

const ownedBy = (name, field, uid) => query(collection(db, name), where(field, '==', uid));

// Apaga os dois lados da relação. Os contadores da outra pessoa são "melhor
// esforço": ela pode nem existir mais, e isso não pode segurar a exclusão.
async function deleteFollows(uid) {
  for (const [mine, theirs, counter] of [
    ['following', 'followers', 'followersCount'],
    ['followers', 'following', 'followingCount'],
  ]) {
    const snap = await getDocs(collection(db, 'users', uid, mine));
    for (const d of snap.docs) {
      await deleteRefs([d.ref, doc(db, 'users', d.id, theirs, uid)]);
      await updateDoc(doc(db, 'users', d.id), { [counter]: increment(-1) }).catch(() => {});
    }
  }
}

// Passa pergunta por pergunta em vez de usar collectionGroup, que exigiria
// criar mais um índice à mão no Firebase.
async function deleteQuestionsAndAnswers(uid) {
  const questions = await getDocs(collection(db, 'communityQuestions'));
  for (const q of questions.docs) {
    const answers = collection(db, 'communityQuestions', q.id, 'answers');
    const isMine = q.data().authorId === uid;
    // Pergunta apagada leva as respostas junto: sem ela ninguém as acharia.
    await deleteMatching(isMine ? answers : query(answers, where('authorId', '==', uid)));
    if (isMine) await deleteRefs([q.ref]);
  }
}

async function deletePhotos() {
  const res = await fetch('/api/account/photos', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${await auth.currentUser.getIdToken()}` },
  });
  if (!res.ok) throw new Error(`fotos: ${res.status}`);
}

// Desliga este navegador da pessoa. Grava null em vez de apagar o doc porque
// a regra de analyticsVisitors já permite isso.
async function anonymizeVisitor() {
  await setDoc(doc(db, 'analyticsVisitors', getVisitorId()), { uid: null, name: null }, { merge: true });
}

const OWN_SUBCOLLECTIONS = [
  'ratings',
  'trackRatings',
  'activity',
  'listenlist',
  'notifications',
  'reviewVotes',
  'discoverDecisions',
  'visits',
];

/**
 * Apaga os dados ligados à conta (mas NÃO a conta em si). Uma etapa que falha
 * não impede as outras. Devolve os nomes das que falharam; rodar de novo
 * repete só o que sobrou.
 *
 * Ficam de fora os contadores somados com os de outras pessoas (albumStats,
 * trackStats, reviewVotes): têm só números, sem nome nem e-mail.
 *
 * Regras e índice necessários: firestore-privacidade.rules.
 */
export async function deleteAccountData(uid) {
  const steps = [
    ['fotos', deletePhotos],
    ['comentários', () => deleteMatching(ownedBy('communityComments', 'authorId', uid))],
    ['perguntas e respostas', () => deleteQuestionsAndAnswers(uid)],
    ['tier lists', () => deleteMatching(ownedBy('tierLists', 'ownerId', uid))],
    ['listas', () => deleteMatching(ownedBy('lists', 'ownerId', uid))],
    [
      'notificações enviadas',
      () => deleteMatching(query(collectionGroup(db, 'notifications'), where('fromUid', '==', uid))),
    ],
    ['seguidores', () => deleteFollows(uid)],
    [
      'avaliações e histórico',
      async () => {
        for (const name of OWN_SUBCOLLECTIONS) await deleteMatching(collection(db, 'users', uid, name));
      },
    ],
    ['dados de visita', anonymizeVisitor],
    ['selos', () => deleteDoc(doc(db, 'roles', uid))],
  ];

  const failed = [];
  for (const [label, run] of steps) {
    try {
      await run();
    } catch (err) {
      console.error(`Exclusão de conta: falhou em "${label}"`, err);
      failed.push(label);
    }
  }
  return failed;
}

/**
 * Apaga os dados e, só se TUDO saiu, o perfil e a conta. Se algo falhar, a
 * conta continua existindo: sem ela a pessoa não teria mais como apagar o que
 * sobrou. O erro leva `failed` com o que faltou, pra tela avisar.
 */
export async function deleteAccount(currentPassword) {
  const user = auth.currentUser;
  await reauthenticateForDeletion(currentPassword);

  const failed = await deleteAccountData(user.uid);
  if (failed.length) {
    throw Object.assign(new Error('Exclusão incompleta'), { code: 'account/partial', failed });
  }
  await deleteDoc(doc(db, 'users', user.uid));
  await deleteUser(user);
}
