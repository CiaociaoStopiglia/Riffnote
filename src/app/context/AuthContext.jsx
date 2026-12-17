// src/app/context/AuthContext.jsx
'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  signInWithEmailAndPassword,
  signInWithPopup,
  getAdditionalUserInfo,
  onAuthStateChanged,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { deleteDoc, deleteField, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { rememberAge } from '../lib/age';
import { auth, db } from '../lib/firebase';
import { loadOwnRole } from '../lib/roles';
import { facebookProvider, googleProvider, isFacebookPhoto } from '../lib/socialLogin';

const AuthContext = createContext(null);
const NEW_ACCOUNT_MS = 10 * 60_000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // O cargo (PRO, admin…) precisa chegar antes do usuário: as telas
      // perguntam isProUser(user) já no primeiro render.
      if (firebaseUser) await loadOwnRole(firebaseUser.uid);
      // Saiu ou trocou de conta enquanto carregava: o próximo evento resolve.
      if (auth.currentUser?.uid !== firebaseUser?.uid) return;
      setUser(firebaseUser);
      setLoadingUser(false);
    });
    return unsubscribe;
  }, []);

  // Cria/atualiza o documento do usuário em Firestore: users/{uid}
  async function upsertUserDoc(firebaseUser, extra = {}) {
    await setDoc(
      doc(db, 'users', firebaseUser.uid),
      {
        displayName: firebaseUser.displayName ?? extra.displayName ?? '',
        // O perfil é lido por outras pessoas, então o e-mail não mora aqui (só
        // no Firebase Auth). Isto também apaga o que versões antigas gravaram.
        email: deleteField(),
        photoURL: firebaseUser.photoURL ?? null,
        updatedAt: serverTimestamp(),
        ...extra,
      },
      { merge: true }
    );
  }

  // A tela de cadastro já conferiu a idade antes de chamar isto.
  async function signUp(email, password, displayName) {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    rememberAge(credential.user.uid);
    await updateProfile(credential.user, { displayName });
    await upsertUserDoc(credential.user, {
      displayName,
      createdAt: serverTimestamp(),
      ageConfirmedAt: serverTimestamp(),
    });
    return credential.user;
  }

  async function signIn(email, password) {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return credential.user;
  }

  async function signInWithProvider(provider) {
    const credential = await signInWithPopup(auth, provider);
    const isNewUser = !!getAdditionalUserInfo(credential)?.isNewUser;
    if (isFacebookPhoto(credential.user.photoURL)) {
      await updateProfile(credential.user, { photoURL: '' });
    }
    // Data real de criação da conta: isto roda a cada login, então "agora"
    // trocaria a data de cadastro toda vez.
    await upsertUserDoc(credential.user, {
      createdAt: new Date(credential.user.metadata.creationTime),
    });
    return { user: credential.user, isNewUser };
  }

  const signInWithGoogle = () => signInWithProvider(googleProvider());
  const signInWithFacebook = () => signInWithProvider(facebookProvider());

  async function logOut() {
    await signOut(auth);
  }

  /** Esta conta ainda não confirmou a idade? Na dúvida (offline), não trava ninguém. */
  const needsAgeCheck = useCallback(async (firebaseUser) => {
    try {
      const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (!snap.data()?.ageConfirmedAt) return true;
      rememberAge(firebaseUser.uid);
      return false;
    } catch {
      return false;
    }
  }, []);

  async function confirmAge(firebaseUser) {
    rememberAge(firebaseUser.uid);
    await setDoc(
      doc(db, 'users', firebaseUser.uid),
      { ageConfirmedAt: serverTimestamp() },
      { merge: true }
    ).catch((err) => console.error('Não consegui registrar a confirmação de idade', err));
  }

  /**
   * Abaixo da idade mínima. Conta recém-criada ainda está vazia: apaga na hora
   * ('deleted'). Conta antiga pode ser erro de digitação, então só sai
   * ('blocked') e a pergunta volta no próximo login.
   */
  async function rejectUnderage(firebaseUser) {
    const isNew = Date.now() - new Date(firebaseUser.metadata.creationTime).getTime() < NEW_ACCOUNT_MS;
    if (isNew) {
      try {
        await deleteDoc(doc(db, 'users', firebaseUser.uid));
        await deleteUser(firebaseUser);
        return 'deleted';
      } catch (err) {
        console.error('Não consegui apagar a conta de menor de idade', err);
      }
    }
    await signOut(auth);
    return 'blocked';
  }

  const value = {
    user,
    loadingUser,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithFacebook,
    logOut,
    needsAgeCheck,
    confirmAge,
    rejectUnderage,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth precisa ser usado dentro de <AuthProvider>.');
  }
  return ctx;
}