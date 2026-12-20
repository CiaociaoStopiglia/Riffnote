// src/app/login/page.jsx
'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import BackLink from '../components/BackLink';
import { Input, Spin } from 'antd';
import toast from 'react-hot-toast';
import { Disc3, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ageFrom, MIN_AGE } from '../lib/age';
import { FACEBOOK_ENABLED } from '../lib/socialLogin';
import styles from './page.module.css';

function translateAuthError(code) {
  const map = {
    'auth/email-already-in-use': 'Esse e-mail já está cadastrado.',
    'auth/invalid-email': 'E-mail inválido.',
    'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
    'auth/user-not-found': 'Não existe conta com esse e-mail.',
    'auth/wrong-password': 'Senha incorreta.',
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
    'auth/too-many-requests': 'Muitas tentativas. Espera um pouco e tenta de novo.',
    'auth/popup-closed-by-user': 'Login cancelado.',
    'auth/cancelled-popup-request': 'Login cancelado.',
    'auth/user-cancelled': 'Login cancelado.',
    'auth/popup-blocked': 'O navegador bloqueou a janela de login. Libera os pop-ups e tenta de novo.',
    'auth/network-request-failed': 'Sem conexão. Confere sua internet e tenta de novo.',
    'auth/user-disabled': 'Essa conta foi desativada.',
    'auth/unauthorized-domain': 'Esse endereço do site ainda não foi autorizado no Firebase.',
    'auth/account-exists-with-different-credential':
      'Esse e-mail já tem conta. Entra do mesmo jeito que você usou da primeira vez.',
    'auth/operation-not-allowed':
      'Esse login ainda não foi ativado no Firebase. Confere o Console.',
  };
  return map[code] || 'Algo deu errado. Tenta de novo.';
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#1877F2" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.26h3.32l-.53 3.49h-2.79V24C19.61 23.1 24 18.1 24 12.07z" />
    </svg>
  );
}

// O Next.js exige que useSearchParams() fique dentro de um <Suspense>
// quando a página pode ser prerenderizada no build — por isso a página
// de verdade agora é um componente separado, envolvido lá embaixo.
function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, signUp, signInWithGoogle, signInWithFacebook } = useAuth();

  const [tab, setTab] = useState(searchParams.get('tab') === 'signup' ? 'signup' : 'login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [birthDate, setBirthDate] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (tab === 'signup') {
        if (!displayName.trim()) {
          setError('Digite seu nome.');
          setLoading(false);
          return;
        }
        // Confere antes de criar a conta: de quem não tem idade, não guardamos nada.
        const age = ageFrom(birthDate);
        if (age === null || age < MIN_AGE) {
          setError(
            age === null
              ? 'Confere a data de nascimento.'
              : `Pra criar uma conta é preciso ter ${MIN_AGE} anos ou mais.`
          );
          setLoading(false);
          return;
        }
        await signUp(email, password, displayName.trim());
        toast.success(`Bem-vindo(a), ${displayName}!`);
        router.push('/onboarding');
      } else {
        await signIn(email, password);
        toast.success('Login feito com sucesso.');
        router.push('/');
      }
    } catch (err) {
      setError(translateAuthError(err.code));
    } finally {
      setLoading(false);
    }
  }

  async function handleSocial(signInWith, name) {
    setError('');
    setLoading(true);
    try {
      const { isNewUser } = await signInWith();
      toast.success(`Login com ${name} feito com sucesso.`);
      router.push(isNewUser ? '/onboarding' : '/');
    } catch (err) {
      setError(translateAuthError(err.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <BackLink fallback="/" className={styles.backLink}>
        <ArrowLeft size={16} /> voltar
      </BackLink>

      <div className={styles.card}>
        <div className={styles.logo}>
          <Disc3 size={22} className={styles.logoIcon} />
          Riffnote
        </div>
        <p className={styles.subtitle}>
          {tab === 'signup'
            ? 'Cria sua conta e comece a registrar o que você ouve.'
            : 'Entra na sua conta pra continuar de onde parou.'}
        </p>

        <div className={styles.tabs}>
          <button
            type="button"
            className={`${styles.tab} ${tab === 'login' ? styles.tabActive : ''}`}
            onClick={() => {
              setTab('login');
              setError('');
            }}
          >
            Entrar
          </button>
          <button
            type="button"
            className={`${styles.tab} ${tab === 'signup' ? styles.tabActive : ''}`}
            onClick={() => {
              setTab('signup');
              setError('');
            }}
          >
            Criar conta
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          {tab === 'signup' && (
            <div className={styles.field}>
              <label className={styles.label}>Nome</label>
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Como te chamam"
              />
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.label}>E-mail</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@email.com"
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Senha</label>
            <Input.Password
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="mínimo 6 caracteres"
              required
            />
          </div>

          {tab === 'signup' && (
            <div className={styles.field}>
              <label className={styles.label} htmlFor="signup-birth">
                Data de nascimento
              </label>
              <Input
                id="signup-birth"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                required
              />
              <span className={styles.label}>Só pra conferir a idade mínima. Não é enviada nem guardada.</span>
            </div>
          )}

          {error && <span className={styles.errorText}>{error}</span>}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? 'Aguarda…' : tab === 'signup' ? 'Criar conta' : 'Entrar'}
          </button>
        </form>

        <div className={styles.divider}>ou</div>

        <div className={styles.socialButtons}>
          <button
            type="button"
            className={styles.socialBtn}
            onClick={() => handleSocial(signInWithGoogle, 'Google')}
            disabled={loading}
          >
            <GoogleIcon /> Continuar com Google
          </button>
          {FACEBOOK_ENABLED && (
            <button
              type="button"
              className={styles.socialBtn}
              onClick={() => handleSocial(signInWithFacebook, 'Facebook')}
              disabled={loading}
            >
              <FacebookIcon /> Continuar com Facebook
            </button>
          )}
        </div>

        <p className={styles.footNote}>
          Ao continuar, você aceita as <Link href="/regras">Regras da Comunidade</Link> e a{' '}
          <Link href="/privacidade">Política de Privacidade</Link>.
        </p>

        <p className={styles.footNote}>
          {tab === 'signup' ? (
            <>
              Já tem conta?{' '}
              <button type="button" onClick={() => setTab('login')}>
                Entrar
              </button>
            </>
          ) : (
            <>
              Ainda não tem conta?{' '}
              <button type="button" onClick={() => setTab('signup')}>
                Criar uma
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

// Fallback simples enquanto o Next resolve os parâmetros da URL — some
// quase instantaneamente, é só pra satisfazer a exigência do build.
function LoginFallback() {
  return (
    <div className={styles.page}>
      <Spin size="large" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginPageContent />
    </Suspense>
  );
}