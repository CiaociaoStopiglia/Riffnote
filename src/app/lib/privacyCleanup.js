// src/app/lib/privacyCleanup.js
//
// Faxina de dados pessoais antigos no Firestore, usada pelo painel /admin. O site
// parou de gravar e-mail no perfil e de usá-lo como nome; isto limpa o que já
// tinha sido gravado. Dá pra rodar quantas vezes quiser.
// Regras necessárias: firestore-privacidade.rules.
import { collection, collectionGroup, deleteField, getDocs, Timestamp, writeBatch } from 'firebase/firestore';
import { VISITOR_TTL_MS } from './analytics';
import { db } from './firebase';
import { safeName } from './names';

const BATCH = 400; // o Firestore aceita até 500 escritas por lote

const nameFix = (field, fallback) => (data) =>
  data[field] && safeName(data[field], null) === null ? { [field]: fallback } : null;

const SOURCES = [
  {
    label: 'Perfis com e-mail',
    ref: () => collection(db, 'users'),
    fix: (data) => ('email' in data ? { email: deleteField() } : null),
  },
  {
    // Estatística não pode dizer quem é a pessoa; e toda visita tem prazo.
    label: 'Visitas identificadas ou sem prazo',
    ref: () => collection(db, 'analyticsVisitors'),
    fix: (data) => {
      if (!('uid' in data || 'name' in data) && data.expireAt) return null;
      const lastSeen = data.lastSeen?.toMillis?.() ?? Date.now();
      return { uid: deleteField(), name: deleteField(), expireAt: Timestamp.fromMillis(lastSeen + VISITOR_TTL_MS) };
    },
  },
  { label: 'Comentários', ref: () => collection(db, 'communityComments'), fix: nameFix('authorName', 'Sem nome') },
  { label: 'Perguntas', ref: () => collection(db, 'communityQuestions'), fix: nameFix('authorName', 'Sem nome') },
  { label: 'Respostas', ref: () => collectionGroup(db, 'answers'), fix: nameFix('authorName', 'Sem nome') },
  { label: 'Tier lists', ref: () => collection(db, 'tierLists'), fix: nameFix('ownerName', 'Sem nome') },
  { label: 'Notificações', ref: () => collectionGroup(db, 'notifications'), fix: nameFix('fromName', 'alguém') },
];

/**
 * Procura e-mails expostos e, com `apply`, remove. Cada fonte é independente:
 * se uma falhar, as outras continuam e o erro aparece no resultado.
 * -> [{ label, found, error }]
 */
export async function cleanExposedEmails({ apply = false } = {}) {
  const results = [];
  for (const { label, ref, fix } of SOURCES) {
    try {
      const snap = await getDocs(ref());
      const pending = snap.docs.map((d) => [d.ref, fix(d.data())]).filter(([, patch]) => patch);
      if (apply) {
        for (let i = 0; i < pending.length; i += BATCH) {
          const batch = writeBatch(db);
          for (const [docRef, patch] of pending.slice(i, i + BATCH)) batch.update(docRef, patch);
          await batch.commit();
        }
      }
      results.push({ label, found: pending.length, error: null });
    } catch (err) {
      results.push({ label, found: 0, error: err?.code || 'erro' });
    }
  }
  return results;
}
