// src/app/configuracoes/page.jsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import BackLink from '../components/BackLink';
import { Input, Select, Spin, Modal } from 'antd';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  User,
  ShieldCheck,
  Lock,
  Save,
  Mail,
  KeyRound,
  Music,
  Radio,
  Disc3,
  Download,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { updateProfile as updateAuthProfile } from 'firebase/auth';
import { db, auth } from '../lib/firebase';
import { changeEmail, changePassword, deleteAccount } from '../lib/account';
import { downloadMyData } from '../lib/exportData';
import { hasPassword, socialLoginName } from '../lib/socialLogin';
import StatsToggle from '../components/StatsToggle';
import RiffoSettings from '../components/riffo/RiffoSettings';
import { useAuth } from '../context/AuthContext';
import AvatarFrame, { AVATAR_FRAMES } from '../components/AvatarFrame';
import { isProUser } from '../lib/pro';
import { generateGithubCardPreviewUrl, downloadGithubCard } from '../lib/githubCard';
import { useTheme } from '../context/ThemeContext';
import styles from './page.module.css';

// Prévia de cada tema (cores fixas: representam o próprio tema).
const THEME_OPTIONS = [
  { id: 'dark', label: 'Escuro', bg: '#0b0a0d', card: '#1f1c21', ink: '#ede6d6' },
  { id: 'light', label: 'Claro', bg: '#e9e3d7', card: '#f3eee5', ink: '#24201b' },
];

const PRONOUN_OPTIONS = [
  { value: '', label: 'Prefiro não dizer' },
  { value: 'ele/dele', label: 'Ele/dele' },
  { value: 'ela/dela', label: 'Ela/dela' },
  { value: 'elu/delu', label: 'Elu/delu' },
  { value: 'outro', label: 'Outro (escreve na bio)' },
];

const REPLY_OPTIONS = [
  {
    value: 'anyone',
    label: 'Qualquer pessoa',
    desc: 'Qualquer usuário do Riffnote pode responder suas resenhas e listas.',
  },
  {
    value: 'friends',
    label: 'Amigos (pessoas que você segue)',
    desc: 'Só quem você segue pode responder seu conteúdo.',
  },
  {
    value: 'you',
    label: 'Só você',
    desc: 'Ninguém além de você pode responder.',
  },
];

function NavItem({ icon: Icon, label, active, onClick }) {
  return (
    <button
      type="button"
      className={`${styles.navItem} ${active ? styles.navItemActive : ''}`}
      onClick={onClick}
    >
      <Icon size={16} />
      {label}
    </button>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, loadingUser } = useAuth();
  const { theme, setTheme } = useTheme();

  const [section, setSection] = useState('perfil');
  const [loadingData, setLoadingData] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  const [form, setForm] = useState({
    username: '',
    givenName: '',
    familyName: '',
    location: '',
    website: '',
    bio: '',
    pronoun: '',
    avatarFrame: 'none',
    bannerStyle: 'bottom',
  });
  const [repliesPermission, setRepliesPermission] = useState('anyone');

  // --- cartão pro README do GitHub ---
  const [cardStats, setCardStats] = useState({ ratingsCount: 0, followersCount: 0, createdAt: null });
  const [cardPreviewUrl, setCardPreviewUrl] = useState('');
  const [downloadingCard, setDownloadingCard] = useState(false);

  // --- troca de e-mail ---
  const [emailFormOpen, setEmailFormOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);
  const [emailError, setEmailError] = useState('');

  // --- troca de senha ---
  const [passwordFormOpen, setPasswordFormOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const [downloadingData, setDownloadingData] = useState(false);

  // --- excluir conta ---
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (!loadingUser && !user) {
      router.push('/login');
    }
  }, [loadingUser, user, router]);

  useEffect(() => {
    if (!user) return;

    async function load() {
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          const data = snap.data();
          setForm({
            username: data.username || '',
            givenName: data.givenName || '',
            familyName: data.familyName || '',
            location: data.location || '',
            website: data.website || '',
            bio: data.bio || '',
            pronoun: data.pronoun || '',
            avatarFrame: data.avatarFrame || 'none',
            bannerStyle: data.bannerStyle || 'bottom',
          });
          setRepliesPermission(data.repliesPermission || 'anyone');
          setCardStats({
            ratingsCount: data.ratingsCount || 0,
            followersCount: data.followersCount || 0,
            createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : null,
          });
        }
      } catch (err) {
        toast.error('Não consegui carregar suas configurações.');
      } finally {
        setLoadingData(false);
      }
    }

    load();
  }, [user]);

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  useEffect(() => {
    if (section !== 'cartao' || !user || cardPreviewUrl) return;

    let cancelled = false;
    const displayName = [form.givenName, form.familyName].filter(Boolean).join(' ') || user.displayName || '';
    generateGithubCardPreviewUrl({
      username: form.username || user.displayName || 'usuario',
      displayName,
      photoURL: user.photoURL || '',
      ratingsCount: cardStats.ratingsCount,
      followersCount: cardStats.followersCount,
      createdAt: cardStats.createdAt,
    })
      .then((url) => {
        if (!cancelled) setCardPreviewUrl(url);
      })
      .catch(() => {
        if (!cancelled) toast.error('Não consegui gerar o cartão. Tenta de novo.');
      });

    return () => {
      cancelled = true;
    };
  }, [section, user, cardPreviewUrl, cardStats, form.username, form.givenName, form.familyName]);

  async function handleSaveProfile() {
    setSavingProfile(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        ...form,
        updatedAt: serverTimestamp(),
      });

      // Se a pessoa preencheu nome + sobrenome, atualiza o nome exibido
      // no app (navbar, perfil) pra refletir o nome completo.
      const fullName = [form.givenName, form.familyName].filter(Boolean).join(' ');
      if (fullName && fullName !== user.displayName) {
        await updateAuthProfile(auth.currentUser, { displayName: fullName });
      }

      toast.success('Perfil atualizado.');
    } catch (err) {
      toast.error('Não consegui salvar seu perfil.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSavePrivacy() {
    setSavingPrivacy(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        repliesPermission,
        updatedAt: serverTimestamp(),
      });
      toast.success('Preferências de privacidade salvas.');
    } catch (err) {
      toast.error('Não consegui salvar suas preferências.');
    } finally {
      setSavingPrivacy(false);
    }
  }

  async function handleChangeEmail() {
    setEmailError('');
    if (!newEmail || !emailPassword) {
      setEmailError('Preenche o novo e-mail e sua senha atual.');
      return;
    }
    setSavingEmail(true);
    try {
      await changeEmail(newEmail, emailPassword);
      toast.success(`Enviamos um link de confirmação pra ${newEmail}. Confirma por lá pra concluir a troca.`);
      setEmailFormOpen(false);
      setNewEmail('');
      setEmailPassword('');
    } catch (err) {
      const map = {
        'auth/wrong-password': 'Senha atual incorreta.',
        'auth/invalid-credential': 'Senha atual incorreta.',
        'auth/email-already-in-use': 'Esse e-mail já está em uso por outra conta.',
        'auth/invalid-email': 'E-mail inválido.',
        'auth/requires-recent-login': 'Por segurança, faz login de novo e tenta outra vez.',
      };
      setEmailError(map[err.code] || 'Não consegui trocar o e-mail. Tenta de novo.');
    } finally {
      setSavingEmail(false);
    }
  }

  async function handleChangePassword() {
    setPasswordError('');
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Preenche todos os campos.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('A nova senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('As senhas não coincidem.');
      return;
    }

    setSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      toast.success('Senha alterada com sucesso.');
      setPasswordFormOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const map = {
        'auth/wrong-password': 'Senha atual incorreta.',
        'auth/invalid-credential': 'Senha atual incorreta.',
        'auth/weak-password': 'A nova senha é fraca demais.',
        'auth/requires-recent-login': 'Por segurança, faz login de novo e tenta outra vez.',
      };
      setPasswordError(map[err.code] || 'Não consegui trocar a senha. Tenta de novo.');
    } finally {
      setSavingPassword(false);
    }
  }

  const socialLogin = socialLoginName(user); // 'Google', 'Facebook' ou null
  const canUsePassword = hasPassword(user);
  const isPro = isProUser(user);

  async function handleDownloadData() {
    setDownloadingData(true);
    try {
      const missing = await downloadMyData(user);
      if (missing.length) toast.error(`O arquivo saiu incompleto. Faltou: ${missing.join(', ')}.`);
      else toast.success('Seus dados foram baixados.');
    } catch (err) {
      toast.error('Não consegui juntar seus dados. Tenta de novo.');
    } finally {
      setDownloadingData(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleteError('');
    if (deleteConfirmText.trim().toUpperCase() !== 'EXCLUIR') {
      setDeleteError('Digite EXCLUIR pra confirmar.');
      return;
    }
    if (!socialLogin && !deletePassword) {
      setDeleteError('Confirma sua senha atual.');
      return;
    }

    setDeletingAccount(true);
    try {
      await deleteAccount(deletePassword);
      toast.success('Sua conta e seus dados foram apagados.');
      router.push('/');
    } catch (err) {
      const map = {
        'auth/wrong-password': 'Senha atual incorreta.',
        'auth/invalid-credential': 'Senha atual incorreta.',
        'auth/requires-recent-login': 'Por segurança, saia e entre de novo antes de excluir a conta.',
        'auth/popup-closed-by-user': 'Você fechou a janela de confirmação antes de terminar.',
        'auth/popup-blocked': 'O navegador bloqueou a janela de confirmação. Libera os pop-ups e tenta de novo.',
        'auth/user-mismatch': `Essa não é a conta ${socialLogin} que você usa no Riffnote. Escolhe a mesma do login.`,
      };
      if (err.code === 'account/partial') {
        setDeleteError(
          `Parte dos seus dados foi apagada, mas faltou: ${err.failed.join(', ')}. Sua conta ainda existe. ` +
            'Tenta de novo; se continuar, fala com a gente pelo contato da Política de Privacidade.'
        );
        return;
      }
      setDeleteError(map[err.code] || 'Não consegui excluir sua conta. Tenta de novo.');
    } finally {
      setDeletingAccount(false);
    }
  }

  const cardProfile = {
    username: form.username || user?.displayName || 'usuario',
    displayName: [form.givenName, form.familyName].filter(Boolean).join(' ') || user?.displayName || '',
    photoURL: user?.photoURL || '',
    ratingsCount: cardStats.ratingsCount,
    followersCount: cardStats.followersCount,
    createdAt: cardStats.createdAt,
  };

  async function handleDownloadCard() {
    setDownloadingCard(true);
    try {
      await downloadGithubCard(cardProfile);
    } catch (err) {
      toast.error('Não consegui baixar o cartão. Tenta de novo.');
    } finally {
      setDownloadingCard(false);
    }
  }

  if (loadingUser || !user || loadingData) {
    return (
      <div className={styles.loadingPage}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <BackLink fallback="/profile" className={styles.backLink}>
        <ArrowLeft size={16} /> voltar pro perfil
      </BackLink>

      <h1 className={styles.pageTitle}>Configurações</h1>

      <div className={styles.layout}>
        <nav className={styles.nav}>
          <NavItem icon={User} label="Perfil" active={section === 'perfil'} onClick={() => setSection('perfil')} />
          <NavItem icon={ShieldCheck} label="Conta" active={section === 'conta'} onClick={() => setSection('conta')} />
          <Link href="/spotify" className={styles.navItem} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Music size={16} /> Spotify
          </Link>
          <Link href="/lastfm" className={styles.navItem} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Radio size={16} /> Last.fm
          </Link>
          <NavItem
            icon={Lock}
            label="Privacidade"
            active={section === 'privacidade'}
            onClick={() => setSection('privacidade')}
          />
          <NavItem
            icon={Disc3}
            label="Cartão GitHub"
            active={section === 'cartao'}
            onClick={() => setSection('cartao')}
          />
        </nav>

        <div>
          {/* ---------------- PERFIL ---------------- */}
          {section === 'perfil' && (
            <>
              <div className={styles.card}>
                <div className={styles.cardTitle}>Aparência</div>
                <div className={styles.cardSub}>
                  Escolha entre o modo escuro e o modo claro. Fica salvo neste navegador.
                </div>

                <div className={styles.bannerStyleGrid}>
                  {THEME_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`${styles.bannerStyleOption} ${theme === opt.id ? styles.bannerStyleOptionActive : ''}`}
                      onClick={() => setTheme(opt.id)}
                    >
                      <div className={styles.bannerStylePreview} style={{ background: opt.bg }}>
                        <div className={styles.themeSwatch} style={{ background: opt.card, color: opt.ink }}>
                          Aa
                        </div>
                      </div>
                      <span className={styles.frameLabel}>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.card}>
                <div className={styles.cardTitle}>Riffo</div>
                <div className={styles.cardSub}>
                  {isPro
                    ? 'A criatura que anda com você pelo site. Pra trocar de Riffo, de cor ou de comportamento, '
                    : 'Uma criatura que anda com você pelo site e ajuda com os álbuns. Exclusivo PRO: '}
                  <Link href="/riffos" style={{ color: 'var(--accent)' }}>
                    {isPro ? 'abra a tela dos Riffos' : 'conheça os Riffos'}
                  </Link>
                  .
                </div>
                {isPro && <RiffoSettings only="visible" />}
              </div>

              <div className={styles.card}>
                <div className={styles.cardTitle}>Moldura do avatar</div>
                <div className={styles.cardSub}>
                  Um efeito animado ao redor da sua foto de perfil. Aparece em todo lugar
                  que sua foto aparece no Riffnote.
                </div>

                <div className={styles.frameGrid}>
                  {AVATAR_FRAMES.map((f) => {
                    const locked = f.pro && !isPro;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        className={`${styles.frameOption} ${
                          form.avatarFrame === f.id ? styles.frameOptionActive : ''
                        } ${locked ? styles.frameOptionLocked : ''}`}
                        onClick={() => {
                          if (locked) {
                            toast('Essa moldura é exclusiva para assinantes PRO.');
                            return;
                          }
                          updateField('avatarFrame', f.id);
                        }}
                      >
                        <div className={styles.framePreview}>
                          <AvatarFrame frame={f.id}>
                            <div className={styles.framePreviewAvatar}>
                              {user.photoURL ? (
                                <img src={user.photoURL} alt="" />
                              ) : (
                                (user.displayName || user.email || '?').charAt(0).toUpperCase()
                              )}
                            </div>
                          </AvatarFrame>
                          {locked && (
                            <span className={styles.frameLock}>
                              <Lock size={14} />
                            </span>
                          )}
                        </div>
                        <div className={styles.frameLabelRow}>
                          <span className={styles.frameLabel}>{f.label}</span>
                          {f.pro && <span className={`${styles.frameBadge} ${styles.frameBadgePro}`}>PRO</span>}
                          {!f.pro && f.isNew && <span className={styles.frameBadge}>novo</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button type="button" className={styles.saveBtn} onClick={handleSaveProfile} disabled={savingProfile} style={{ marginTop: 20 }}>
                  <Save size={15} />
                  {savingProfile ? 'Salvando…' : 'Salvar moldura'}
                </button>
              </div>

              <div className={styles.card}>
                <div className={styles.cardTitle}>Estilo do banner</div>
                <div className={styles.cardSub}>
                  Como o degradê do seu banner de perfil aparece por cima da foto.
                </div>

                <div className={styles.bannerStyleGrid}>
                  {[
                    { id: 'bottom', label: 'Degradê de baixo' },
                    { id: 'side', label: 'Degradê de lado' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`${styles.bannerStyleOption} ${
                        form.bannerStyle === opt.id ? styles.bannerStyleOptionActive : ''
                      }`}
                      onClick={() => updateField('bannerStyle', opt.id)}
                    >
                      <div className={styles.bannerStylePreview}>
                        <div
                          className={
                            opt.id === 'side' ? styles.bannerStylePreviewSide : styles.bannerStylePreviewBottom
                          }
                        />
                      </div>
                      <span className={styles.frameLabel}>{opt.label}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className={styles.saveBtn}
                  onClick={handleSaveProfile}
                  disabled={savingProfile}
                  style={{ marginTop: 20 }}
                >
                  <Save size={15} />
                  {savingProfile ? 'Salvando…' : 'Salvar estilo do banner'}
                </button>
              </div>

              <div className={styles.card}>
              <div className={styles.cardTitle}>Informações do perfil</div>
              <div className={styles.cardSub}>
                Como seu perfil aparece pra outras pessoas no Riffnote.
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Username</label>
                <Input
                  value={form.username}
                  onChange={(e) => updateField('username', e.target.value.replace(/\s/g, ''))}
                  placeholder="seunome"
                />
              </div>

              <div className={styles.grid2}>
                <div className={styles.field}>
                  <label className={styles.label}>Nome</label>
                  <Input
                    value={form.givenName}
                    onChange={(e) => updateField('givenName', e.target.value)}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Sobrenome</label>
                  <Input
                    value={form.familyName}
                    onChange={(e) => updateField('familyName', e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.grid2}>
                <div className={styles.field}>
                  <label className={styles.label}>Localização</label>
                  <Input
                    value={form.location}
                    onChange={(e) => updateField('location', e.target.value)}
                    placeholder="Cidade, país"
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Website</label>
                  <Input
                    value={form.website}
                    onChange={(e) => updateField('website', e.target.value)}
                    placeholder="https://…"
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>
                  Pronome
                  <span className={styles.labelHelp}>usado nas frases de atividade</span>
                </label>
                <Select
                  value={form.pronoun}
                  onChange={(value) => updateField('pronoun', value)}
                  options={PRONOUN_OPTIONS}
                  style={{ width: '100%' }}
                />
                <span className={styles.helpText}>
                  Exemplo de uso: "CiaoCiao adicionou Pride à watchlist {form.pronoun ? `(${form.pronoun})` : 'dele(a)'}."
                </span>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Bio</label>
                <Input.TextArea
                  value={form.bio}
                  onChange={(e) => updateField('bio', e.target.value.slice(0, 280))}
                  autoSize={{ minRows: 3, maxRows: 6 }}
                  maxLength={280}
                  placeholder="Conta um pouco sobre seus gostos musicais…"
                />
              </div>

              <button type="button" className={styles.saveBtn} onClick={handleSaveProfile} disabled={savingProfile}>
                <Save size={15} />
                {savingProfile ? 'Salvando…' : 'Salvar alterações'}
              </button>
              </div>
            </>
          )}

          {/* ---------------- CONTA ---------------- */}
          {section === 'conta' && (
            <>
              <div className={styles.card}>
                <div className={styles.cardTitle}>
                  <Mail size={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
                  Endereço de e-mail
                </div>
                <div className={styles.cardSub}>Usado pra login e recuperação de conta.</div>

                <div className={styles.currentValue}>
                  {user.email || 'Nenhum e-mail cadastrado'}
                  {user.emailVerified && <span className={styles.verifiedBadge}>verificado</span>}
                </div>

                {canUsePassword ? (
                  <button
                    type="button"
                    className={styles.toggleLink}
                    onClick={() => setEmailFormOpen((v) => !v)}
                  >
                    {emailFormOpen ? 'Cancelar' : 'Trocar e-mail'}
                  </button>
                ) : (
                  <p className={styles.helpText}>Você entra com {socialLogin}, então o e-mail vem de lá.</p>
                )}

                {emailFormOpen && (
                  <div className={styles.subForm}>
                    <div className={styles.field}>
                      <label className={styles.label}>Novo e-mail</label>
                      <Input
                        type="email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="novo@email.com"
                      />
                    </div>
                    <div className={styles.field}>
                      <label className={styles.label}>Confirma sua senha atual</label>
                      <Input.Password
                        value={emailPassword}
                        onChange={(e) => setEmailPassword(e.target.value)}
                      />
                    </div>
                    {emailError && <div className={styles.errorText}>{emailError}</div>}
                    <button
                      type="button"
                      className={styles.saveBtn}
                      onClick={handleChangeEmail}
                      disabled={savingEmail}
                    >
                      <Mail size={15} />
                      {savingEmail ? 'Enviando…' : 'Enviar confirmação'}
                    </button>
                    <p className={styles.helpText} style={{ marginTop: 10 }}>
                      Por segurança, você vai receber um link no novo e-mail — a troca só se
                      completa depois que você clicar nele.
                    </p>
                  </div>
                )}
              </div>

              {canUsePassword && (
                <div className={styles.card}>
                  <div className={styles.cardTitle}>
                    <KeyRound size={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
                    Senha
                  </div>
                  <div className={styles.cardSub}>Recomendado trocar periodicamente.</div>

                  <button
                    type="button"
                    className={styles.toggleLink}
                    onClick={() => setPasswordFormOpen((v) => !v)}
                  >
                    {passwordFormOpen ? 'Cancelar' : 'Trocar senha'}
                  </button>

                  {passwordFormOpen && (
                    <div className={styles.subForm}>
                      <div className={styles.field}>
                        <label className={styles.label}>Senha atual</label>
                        <Input.Password
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                        />
                      </div>
                      <div className={styles.field}>
                        <label className={styles.label}>Nova senha</label>
                        <Input.Password
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="mínimo 6 caracteres"
                        />
                      </div>
                      <div className={styles.field}>
                        <label className={styles.label}>Confirma a nova senha</label>
                        <Input.Password
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                      </div>
                      {passwordError && <div className={styles.errorText}>{passwordError}</div>}
                      <button
                        type="button"
                        className={styles.saveBtn}
                        onClick={handleChangePassword}
                        disabled={savingPassword}
                      >
                        <KeyRound size={15} />
                        {savingPassword ? 'Salvando…' : 'Trocar senha'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className={styles.card}>
                <div className={styles.cardTitle}>Baixar meus dados</div>
                <div className={styles.cardSub}>
                  Um arquivo JSON com tudo que o Riffnote guarda sobre você: conta, perfil, avaliações,
                  resenhas, listas, comentários, seguidores e histórico. É grátis pra todo mundo.
                </div>
                <button
                  type="button"
                  className={styles.saveBtn}
                  onClick={handleDownloadData}
                  disabled={downloadingData}
                >
                  <Download size={15} />
                  {downloadingData ? 'Juntando seus dados…' : 'Baixar meus dados'}
                </button>
              </div>

              <div className={`${styles.card} ${styles.dangerCard}`}>
                <div className={styles.cardTitle}>
                  <AlertTriangle size={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
                  Excluir conta
                </div>
                <div className={styles.cardSub}>
                  Apaga seu perfil, fotos, avaliações, resenhas, listas, tier lists, comentários, perguntas,
                  respostas, curtidas, seguidores e seguindo.
                  Não tem como desfazer. Veja a{' '}
                  <Link href="/privacidade" style={{ color: 'var(--accent)' }}>Política de Privacidade</Link> pra
                  mais detalhes sobre o que guardamos.
                </div>

                <button
                  type="button"
                  className={styles.dangerBtn}
                  onClick={() => {
                    setDeleteError('');
                    setDeletePassword('');
                    setDeleteConfirmText('');
                    setDeleteModalOpen(true);
                  }}
                >
                  <Trash2 size={15} />
                  Excluir minha conta
                </button>
              </div>
            </>
          )}

          {/* ---------------- PRIVACIDADE ---------------- */}
          {section === 'privacidade' && (
            <>
            <div className={styles.card}>
              <div className={styles.cardTitle}>Estatísticas de uso</div>
              <div className={styles.cardSub}>
                Contamos páginas visitadas e tipo de aparelho pra melhorar o site, sem ligar isso ao seu nome.
              </div>
              <StatsToggle />
            </div>
            <div className={styles.card}>
              <div className={styles.cardTitle}>Quem pode responder seu conteúdo</div>
              <div className={styles.cardSub}>
                Controla quem pode comentar nas suas resenhas, listas e atividades.
              </div>

              <div className={styles.radioGroup}>
                {REPLY_OPTIONS.map((opt) => (
                  <div
                    key={opt.value}
                    className={`${styles.radioOption} ${
                      repliesPermission === opt.value ? styles.radioOptionActive : ''
                    }`}
                    onClick={() => setRepliesPermission(opt.value)}
                  >
                    <span
                      className={`${styles.radioDot} ${
                        repliesPermission === opt.value ? styles.radioDotActive : ''
                      }`}
                    />
                    <div>
                      <div className={styles.radioLabel}>{opt.label}</div>
                      <div className={styles.radioDesc}>{opt.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className={styles.saveBtn}
                onClick={handleSavePrivacy}
                disabled={savingPrivacy}
                style={{ marginTop: 20 }}
              >
                <Save size={15} />
                {savingPrivacy ? 'Salvando…' : 'Salvar preferências'}
              </button>
            </div>
            </>
          )}

          {/* ---------------- CARTÃO GITHUB ---------------- */}
          {section === 'cartao' && (
            <div className={styles.card}>
              <div className={styles.cardTitle}>Cartão pro README do GitHub</div>
              <div className={styles.cardSub}>
                Gera uma imagem com seu perfil do Riffnote (avaliações, seguidores e tempo de
                casa) pra colar no seu README do GitHub.
              </div>

              <div className={styles.githubCardPreview}>
                {cardPreviewUrl ? (
                  <img src={cardPreviewUrl} alt="Pré-visualização do cartão do Riffnote" />
                ) : (
                  <Spin size="large" />
                )}
              </div>

              <button
                type="button"
                className={styles.saveBtn}
                onClick={handleDownloadCard}
                disabled={downloadingCard}
                style={{ marginTop: 20 }}
              >
                <Download size={15} />
                {downloadingCard ? 'Baixando…' : 'Baixar imagem'}
              </button>

              <p className={styles.helpText} style={{ marginTop: 10 }}>
                Cole a imagem baixada no seu README, ou suba num serviço de imagens e use{' '}
                <code>{'<img src="URL_DA_IMAGEM" alt="Meu Riffnote" />'}</code>.
              </p>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={deleteModalOpen}
        onCancel={() => setDeleteModalOpen(false)}
        footer={null}
        title="Excluir sua conta"
      >
        <p className={styles.cardSub} style={{ marginTop: 0 }}>
          Isso apaga seu perfil, fotos, avaliações, resenhas, listas, tier lists, comentários, perguntas,
          respostas, curtidas e relações de seguir — permanentemente. Não dá pra desfazer.
        </p>

        {!socialLogin && (
          <div className={styles.field}>
            <label className={styles.label}>Confirma sua senha atual</label>
            <Input.Password value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} />
          </div>
        )}

        <div className={styles.field}>
          <label className={styles.label}>
            Digite <strong>EXCLUIR</strong> pra confirmar
          </label>
          <Input value={deleteConfirmText} onChange={(e) => setDeleteConfirmText(e.target.value)} />
        </div>

        {deleteError && <div className={styles.errorText}>{deleteError}</div>}

        <button
          type="button"
          className={styles.dangerBtn}
          onClick={handleDeleteAccount}
          disabled={deletingAccount}
          style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}
        >
          <Trash2 size={15} />
          {deletingAccount
            ? 'Excluindo…'
            : socialLogin
              ? `Confirmar com ${socialLogin} e excluir`
              : 'Excluir minha conta pra sempre'}
        </button>
      </Modal>
    </div>
  );
}