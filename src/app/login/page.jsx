// src/app/login/page.jsx
'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Input, Spin } from 'antd';
import toast from 'react-hot-toast';
import { Disc3, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ageFrom, MIN_AGE } from '../lib/age';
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
    'auth/account-exists-with-different-credential':
      'Esse e-mail já está associado a outro jeito de login (ex: senha ou Google).',
    'auth/operation-not-allowed':
      'Esse login ainda não foi ativado no Firebase. Confere o Console.',
  };
  return map[code] || 'Algo deu errado. Tenta de novo.';
}

// O Next.js exige que useSearchParams() fique dentro de um <Suspense>
// quando a página pode ser prerenderizada no build — por isso a página
// de verdade agora é um componente separado, envolvido lá embaixo.
function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signIn, signUp, signInWithGoogle } = useAuth();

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

  async function handleGoogle() {
    setError('');
    setLoading(true);
    try {
      const { isNewUser } = await signInWithGoogle();
      toast.success('Login com Google feito com sucesso.');
      router.push(isNewUser ? '/onboarding' : '/');
    } catch (err) {
      setError(translateAuthError(err.code));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <Link href="/" className={styles.backLink}>
        <ArrowLeft size={16} /> voltar
      </Link>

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

        <button type="button" className={styles.googleBtn} onClick={handleGoogle} disabled={loading}>
          Continuar com Google
        </button>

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