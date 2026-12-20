// src/app/rewards/RewardsHome.jsx
'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import BackLink from '../components/BackLink';
import { ArrowLeft, Check, Gift, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import Riffo from '../components/riffo/Riffo';
import { useAuth } from '../context/AuthContext';
import { cardThemeStyle } from '../lib/cardThemes';
import { getProfileBg } from '../lib/profileBg';
import { isProUser } from '../lib/pro';
import {
  claimReward,
  DROPS,
  daysLeft,
  equipProfileReward,
  getReward,
  isDropOpen,
  KIND_LABEL,
  loadRewards,
  REWARDS,
  rewardsOf,
  TEASERS,
} from '../lib/rewards';
import { getRiffo, RIFFOS, setRiffo, subscribeRiffo } from '../lib/riffos';
import styles from './page.module.css';

const DEFAULT_RIFFO = { shape: 'chiado', color: RIFFOS.chiado.color, outfit: {} };

function formatDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
}

/** O desenho de cada prêmio no card. */
function Preview({ reward, riffo }) {
  if (reward.kind === 'outfit') {
    return (
      <span className={styles.riffoPreview}>
        <Riffo shape={riffo.shape} color={riffo.color} outfit={{ [reward.slot]: reward.outfit }} />
      </span>
    );
  }
  if (reward.kind === 'title') return <span className={styles.titlePreview}>{reward.text}</span>;
  if (reward.kind === 'tag') {
    return (
      <span className={styles.tagPreview}>
        <span className={styles.tagPill}>
          {reward.text}
        </span>
      </span>
    );
  }
  const bg = getProfileBg(reward.bg);
  return (
    <span className={styles.themePreview} style={{ background: bg.darkGradient }}>
      <span className={styles.themeCard} style={cardThemeStyle(reward.card)}>
        <span />
        <span />
      </span>
    </span>
  );
}

/** Prêmios grátis por data: pegar, usar e ver o que vem por aí. */
export default function RewardsHome() {
  const { user } = useAuth();
  const isPro = isProUser(user);
  const saved = useSyncExternalStore(subscribeRiffo, getRiffo, () => null);
  const [profile, setProfile] = useState(null);
  const [busy, setBusy] = useState(null); // id do prêmio sendo salvo
  const [now, setNow] = useState(null); // só no navegador: o drop vira na meia-noite de quem vê

  useEffect(() => setNow(new Date()), []);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    loadRewards(user.uid)
      .then((data) => alive && setProfile(data))
      .catch((err) => {
        console.error('Não consegui carregar os prêmios', err);
        if (alive) setProfile({});
      });
    return () => {
      alive = false;
    };
  }, [user]);

  const riffo = isPro && saved ? saved : DEFAULT_RIFFO;
  const { owned, title, tag } = rewardsOf(profile);
  const open = now ? DROPS.filter((d) => isDropOpen(d, now)) : [];
  const openIds = new Set(open.map((d) => d.id));
  const collection = owned.map(getReward).filter((r) => !openIds.has(r.drop));

  function isEquipped(reward) {
    if (reward.kind === 'outfit') return saved?.outfit?.[reward.slot] === reward.outfit;
    if (reward.kind === 'title') return title === reward.id;
    if (reward.kind === 'tag') return tag === reward.id;
    return profile?.cardTheme === reward.card;
  }

  async function claim(reward) {
    setBusy(reward.id);
    try {
      await claimReward(user.uid, reward.id);
      setProfile((p) => ({ ...p, rewards: [...(p?.rewards || []), reward.id] }));
      toast.success(`${reward.name} é seu!`);
    } catch (err) {
      console.error('Não consegui pegar o prêmio', err);
      toast.error(err.message?.startsWith('Esse prêmio') ? err.message : 'Não consegui pegar agora. Tenta de novo.');
    } finally {
      setBusy(null);
    }
  }

  async function claimAll(drop) {
    for (const reward of REWARDS.filter((r) => r.drop === drop.id && !owned.includes(r.id))) {
      // Um por vez: se um falhar, os que já foram ficam.
      await claim(reward);
    }
  }

  async function toggle(reward) {
    const on = !isEquipped(reward);
    if (reward.kind === 'outfit') {
      setRiffo({ outfit: { ...saved.outfit, [reward.slot]: on ? reward.outfit : undefined } });
      return;
    }
    setBusy(reward.id);
    try {
      await equipProfileReward(user.uid, reward.kind, on ? reward.id : '');
      setProfile((p) => {
        if (reward.kind === 'title') return { ...p, rewardTitle: on ? reward.id : '' };
        if (reward.kind === 'tag') return { ...p, rewardTag: on ? reward.id : '' };
        return { ...p, cardTheme: on ? reward.card : 'palco', bgTheme: on ? reward.bg : 'padrao' };
      });
      toast.success(on ? 'Já está no seu perfil.' : 'Tirei do seu perfil.');
    } catch (err) {
      console.error('Não consegui mudar o perfil', err);
      toast.error('Não consegui salvar. Tenta de novo.');
    } finally {
      setBusy(null);
    }
  }

  function action(reward) {
    if (!user) {
      return (
        <Link href="/login" className={styles.ghost}>
          Entrar pra pegar
        </Link>
      );
    }
    if (!profile) return <span className={styles.ghost}>…</span>;
    if (!owned.includes(reward.id)) {
      return (
        <button type="button" className={styles.claim} onClick={() => claim(reward)} disabled={busy === reward.id}>
          <Gift size={14} /> Pegar
        </button>
      );
    }
    if (reward.kind === 'outfit' && !isPro) {
      return (
        <span className={styles.ghost} title="Os Riffos são exclusivos PRO">
          <Lock size={13} /> Riffo é PRO
        </span>
      );
    }
    const on = isEquipped(reward);
    return (
      <button
        type="button"
        className={`${styles.use} ${on ? styles.useOn : ''}`}
        onClick={() => toggle(reward)}
        disabled={busy === reward.id}
        aria-pressed={on}
      >
        {on ? (
          <>
            <Check size={14} /> Usando
          </>
        ) : (
          'Usar'
        )}
      </button>
    );
  }

  function item(reward) {
    return (
      <li key={reward.id} className={styles.item}>
        <Preview reward={reward} riffo={riffo} />
        <span className={styles.itemKind}>{KIND_LABEL[reward.kind]}</span>
        <span className={styles.itemName}>{reward.name}</span>
        {action(reward)}
      </li>
    );
  }

  return (
    <div className={styles.page}>
      <BackLink fallback="/" className={styles.backLink}>
        <ArrowLeft size={16} /> voltar
      </BackLink>

      <header className={styles.header}>
        <h1 className={styles.title}>Rewards</h1>
        <p className={styles.sub}>Prêmios grátis que aparecem em datas especiais. Pegou, é seu pra sempre.</p>
      </header>

      {now && !open.length && (
        <p className={styles.empty}>Nenhum prêmio no ar agora. Fica de olho nas próximas datas aí embaixo.</p>
      )}

      {open.map((drop) => {
        const items = REWARDS.filter((r) => r.drop === drop.id);
        const missing = items.filter((r) => !owned.includes(r.id)).length;
        const left = daysLeft(drop, now);
        return (
          <section key={drop.id} className={styles.drop}>
            <div className={styles.dropHead}>
              <div>
                <p className={styles.dropWhen}>
                  {left === 0 ? 'Último dia!' : `Faltam ${left} ${left === 1 ? 'dia' : 'dias'}`} · até{' '}
                  {formatDay(drop.to)}
                </p>
                <h2 className={styles.dropName}>{drop.name}</h2>
                <p className={styles.dropBlurb}>{drop.blurb}</p>
              </div>
              {user && profile && missing > 0 && (
                <button type="button" className={styles.claimAll} onClick={() => claimAll(drop)} disabled={!!busy}>
                  <Gift size={16} /> Pegar tudo
                </button>
              )}
              {user && profile && missing === 0 && <span className={styles.allDone}>Você já pegou tudo</span>}
            </div>
            <ul className={styles.grid}>
              {items.map(item)}
            </ul>
          </section>
        );
      })}

      {collection.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Sua coleção</h2>
          <ul className={styles.grid}>
            {collection.map(item)}
          </ul>
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Próximas datas</h2>
        <ul className={styles.teasers}>
          {TEASERS.map((t) => (
            <li key={t.name}>
              <span className={styles.mystery} aria-hidden="true">
                ?
              </span>
              <span>
                <strong>{t.name}</strong>
                {t.when}
              </span>
            </li>
          ))}
        </ul>
        <p className={styles.note}>
          Roupas de Riffo funcionam pra quem é PRO; título, tag e tema aparecem no seu perfil pra todo mundo ver.
        </p>
      </section>
    </div>
  );
}
