// src/app/usuarios/page.jsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import BackLink from '../components/BackLink';
import { Input, Spin } from 'antd';
import toast from 'react-hot-toast';
import { ArrowLeft, Search, UserPlus, UserCheck, Sparkles, Headphones } from 'lucide-react';
import { searchUsers, listRecentUsers } from '../lib/users';
import { followUser, unfollowUser, isFollowing } from '../lib/social';
import { profileHref } from '../lib/profileFields';
import { useAuth } from '../context/AuthContext';
import { safeName } from '../lib/names';
import styles from './page.module.css';

function UserCard({ person, currentUser, following, onToggleFollow }) {
  const isSelf = currentUser && currentUser.uid === person.uid;
  const initial = safeName(person.displayName, '?').charAt(0).toUpperCase();

  return (
    <article className={styles.card}>
      <Link href={profileHref(person)} prefetch={false} className={styles.cardMain}>
        <div className={styles.avatarRing}>
          <div className={styles.avatar}>
            {person.photoURL ? (
              <img src={person.photoURL} alt={person.displayName || ''} />
            ) : (
              initial
            )}
          </div>
        </div>
        <div className={styles.userName}>{safeName(person.displayName)}</div>
        {person.bio ? (
          <p className={styles.userBio}>{person.bio}</p>
        ) : (
          <p className={styles.userBioEmpty}>
            <Headphones size={12} /> ainda sem bio
          </p>
        )}
      </Link>

      {!isSelf && currentUser && (
        <button
          type="button"
          className={`${styles.followBtn} ${following ? styles.followBtnFollowing : styles.followBtnFollow}`}
          onClick={() => onToggleFollow(person)}
        >
          {following ? <UserCheck size={14} /> : <UserPlus size={14} />}
          {following ? 'Seguindo' : 'Seguir'}
        </button>
      )}
    </article>
  );
}

export default function UsuariosPage() {
  const { user: currentUser } = useAuth();

  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const [recent, setRecent] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  const [followingMap, setFollowingMap] = useState({});

  useEffect(() => {
    listRecentUsers(30)
      .then((users) => setRecent(users.filter((u) => u.uid !== currentUser?.uid)))
      .catch(() => toast.error('Não consegui carregar sugestões de pessoas.'))
      .finally(() => setLoadingRecent(false));
  }, [currentUser]);

  // Checa, pra cada pessoa exibida, se o usuário logado já a segue.
  useEffect(() => {
    if (!currentUser) return;
    const list = searchResults ?? recent;
    Promise.all(
      list.map((p) => isFollowing(currentUser.uid, p.uid).then((f) => [p.uid, f]))
    ).then((pairs) => setFollowingMap((prev) => ({ ...prev, ...Object.fromEntries(pairs) })));
  }, [currentUser, recent, searchResults]);

  async function handleSearch() {
    const term = query.trim();
    if (!term) {
      setSearchResults(null);
      return;
    }

    setSearching(true);
    try {
      const results = await searchUsers(term, 30);
      const filtered = results.filter((u) => u.uid !== currentUser?.uid);
      if (filtered.length === 0) {
        toast(`Ninguém encontrado com o nome "${term}".`);
      }
      setSearchResults(filtered);
    } catch (err) {
      toast.error('Não consegui buscar. Tenta de novo.');
    } finally {
      setSearching(false);
    }
  }

  async function handleToggleFollow(person) {
    if (!currentUser) return;
    const alreadyFollowing = followingMap[person.uid];
    setFollowingMap((prev) => ({ ...prev, [person.uid]: !alreadyFollowing })); // otimista
    try {
      if (alreadyFollowing) {
        await unfollowUser(currentUser.uid, person.uid);
      } else {
        await followUser(currentUser.uid, person.uid, {
          displayName: currentUser.displayName,
          photoURL: currentUser.photoURL,
        });
        toast.success(`Você começou a seguir ${person.displayName || 'essa pessoa'}.`);
      }
    } catch (err) {
      setFollowingMap((prev) => ({ ...prev, [person.uid]: alreadyFollowing }));
      toast.error('Não consegui completar essa ação.');
    }
  }

  const showingSearch = searchResults !== null;
  const list = showingSearch ? searchResults : recent;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <BackLink fallback="/" className={styles.backLink}>
          <ArrowLeft size={16} /> voltar
        </BackLink>

        <header className={styles.hero}>
          <div className={styles.heroBadge}>
            <Sparkles size={13} /> comunidade
          </div>
          <h1 className={styles.pageTitle}>Pessoas</h1>
          <p className={styles.pageSub}>Encontre quem também vive de fone no ouvido.</p>
          {currentUser && (
            <Link href="/afinidade" className={styles.affinityLink}>
              Ver quem tem gosto parecido com o seu →
            </Link>
          )}
        </header>

        <div className={styles.searchWrap}>
          <Input
            size="large"
            placeholder="Buscar pelo nome…"
            prefix={<Search size={16} color="#6f6860" />}
            suffix={searching ? <Spin size="small" /> : null}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onPressEnter={handleSearch}
          />
        </div>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitle}>
              {showingSearch ? `Resultados para "${query}"` : 'Gente nova por aqui'}
            </div>
            {!loadingRecent && list.length > 0 && (
              <span className={styles.count}>{list.length}</span>
            )}
          </div>

          {!showingSearch && loadingRecent ? (
            <div className={styles.loadingRow}>
              <Spin /> <span>carregando…</span>
            </div>
          ) : list.length === 0 ? (
            <div className={styles.emptyState}>Ninguém encontrado.</div>
          ) : (
            <div className={styles.grid}>
              {list.map((person) => (
                <UserCard
                  key={person.uid}
                  person={person}
                  currentUser={currentUser}
                  following={followingMap[person.uid]}
                  onToggleFollow={handleToggleFollow}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
