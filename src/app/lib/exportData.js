// src/app/lib/exportData.js
//
// "Baixar meus dados" (LGPD, art. 18 II e V): tudo que o Riffnote guarda sobre
// a pessoa, num arquivo JSON. Vale pra qualquer conta, não é recurso PRO.
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { OWN_SUBCOLLECTIONS, ownedBy } from './account';
import { downloadFile } from './exportRatings';
import { db } from './firebase';

/** Datas do Firestore viram texto ISO, legível em qualquer programa. */
function toPlain(value) {
  if (typeof value?.toDate === 'function') return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(toPlain);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, toPlain(v)]));
  }
  return value;
}

async function rows(source) {
  const snap = await getDocs(source);
  return snap.docs.map((d) => ({ id: d.id, ...toPlain(d.data()) }));
}

async function single(...path) {
  const snap = await getDoc(doc(db, ...path));
  return snap.exists() ? toPlain(snap.data()) : null;
}

async function myAnswers(uid) {
  const questions = await getDocs(collection(db, 'communityQuestions'));
  const perQuestion = await Promise.all(
    questions.docs.map(async (q) => {
      const mine = query(collection(db, 'communityQuestions', q.id, 'answers'), where('authorId', '==', uid));
      return (await rows(mine)).map((answer) => ({ perguntaId: q.id, ...answer }));
    })
  );
  return perQuestion.flat();
}

/** Junta os dados. O que não deu pra ler aparece em `naoIncluido`, nunca some calado. */
export async function collectMyData(user) {
  const { uid } = user;
  const sources = {
    perfil: () => single('users', uid),
    cargosESelos: () => single('roles', uid),
    comentarios: () => rows(ownedBy('communityComments', 'authorId', uid)),
    perguntas: () => rows(ownedBy('communityQuestions', 'authorId', uid)),
    respostas: () => myAnswers(uid),
    listas: () => rows(ownedBy('lists', 'ownerId', uid)),
    tierLists: () => rows(ownedBy('tierLists', 'ownerId', uid)),
  };
  for (const name of [...OWN_SUBCOLLECTIONS, 'following', 'followers']) {
    sources[name] = () => rows(collection(db, 'users', uid, name));
  }

  const data = {
    geradoEm: new Date().toISOString(),
    conta: {
      uid,
      nome: user.displayName || null,
      email: user.email || null,
      emailVerificado: !!user.emailVerified,
      foto: user.photoURL || null,
      criadaEm: user.metadata?.creationTime || null,
      ultimoLogin: user.metadata?.lastSignInTime || null,
      formasDeLogin: (user.providerData || []).map((p) => p.providerId),
    },
  };
  const missing = [];
  await Promise.all(
    Object.entries(sources).map(async ([name, read]) => {
      try {
        data[name] = await read();
      } catch (err) {
        console.error(`Exportação: falhou em "${name}"`, err);
        missing.push(name);
      }
    })
  );
  data.naoIncluido = missing;
  return data;
}

/** Baixa o arquivo. Devolve o que ficou de fora (vazio = completo). */
export async function downloadMyData(user) {
  const data = await collectMyData(user);
  downloadFile('riffnote-meus-dados.json', JSON.stringify(data, null, 2), 'application/json');
  return data.naoIncluido;
}
