// src/app/lib/roles.js
//
// Cargos e selos: roles/{uid} -> { admin, collaborator, firstMember, verified, proSince }
//
// Antes isso era uma lista de e-mails dentro do código, que ia junto no
// JavaScript do site e qualquer visitante conseguia ler. Agora fica no banco,
// pelo uid, e só o admin escreve (ver firestore-privacidade.rules). O admin
// define os cargos em /admin.
//
// As telas consultam o cargo de forma síncrona (isProUser(user) no meio do
// render), então cada uma chama loadRoles() ANTES de mostrar a pessoa; a do
// usuário logado é carregada pelo AuthContext.
import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

const EMPTY = Object.freeze({});
const LOAD_TIMEOUT_MS = 4_000;
const cache = new Map(); // uid -> Promise<role> | role

async function fetchRole(uid) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), LOAD_TIMEOUT_MS);
  });
  try {
    const snap = await Promise.race([getDoc(doc(db, 'roles', uid)), timeout]);
    const role = snap.exists() ? snap.data() : EMPTY;
    cache.set(uid, role);
  } catch (err) {
    console.warn('Não consegui ler o cargo da conta', err?.code || err);
    // Sem permissão/offline: a pessoa aparece sem selo e a próxima tela tenta
    // de novo. Selo nunca pode travar o login nem a página.
    cache.delete(uid);
  } finally {
    clearTimeout(timer);
  }
}

/** Carrega os cargos destas pessoas (uma leitura por pessoa, depois fica em memória). */
export async function loadRoles(uids) {
  const unique = [...new Set(uids.filter(Boolean))];
  await Promise.all(
    unique.map((uid) => {
      if (!cache.has(uid)) cache.set(uid, fetchRole(uid));
      return cache.get(uid);
    })
  );
}

/** Cargo da própria conta: tenta de novo uma vez, pra um tropeço de rede não tirar o PRO. */
export async function loadOwnRole(uid) {
  await loadRoles([uid]);
  if (!cache.has(uid)) await loadRoles([uid]);
}

/** Cargo já carregado, ou vazio. Aceita o usuário logado ou um perfil com uid. */
export function roleOf(person) {
  const role = person?.uid ? cache.get(person.uid) : null;
  return role && !(role instanceof Promise) ? role : EMPTY;
}

export function isAdminUser(person) {
  return roleOf(person).admin === true;
}

export function isVerifiedUser(person) {
  return roleOf(person).verified === true;
}

export function getProfileBadge(person) {
  const role = roleOf(person);
  if (role.admin) return 'ADM';
  if (role.collaborator) return 'Colaborador';
  if (role.firstMember) return 'First Member';
  return null;
}

/** Só funciona pro admin (regra do Firestore). Sem nenhum cargo, apaga o doc. */
export async function saveRole(uid, role) {
  const clean = Object.fromEntries(Object.entries(role).filter(([, v]) => v));
  if (Object.keys(clean).length) await setDoc(doc(db, 'roles', uid), clean);
  else await deleteDoc(doc(db, 'roles', uid));
  cache.set(uid, clean);
}
