// src/app/components/profile/PublicProfileView.jsx
//
// Conteúdo do perfil público de alguém (banner, abas, listas...). Recebe o
// `uid` já resolvido — tanto /profile/[uid] (uid na URL) quanto /[username]
// (resolve @ -> uid primeiro) renderizam isso aqui, pra não duplicar a
// página inteira em dois arquivos.
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import BackLink from '../BackLink';
import { Spin } from 'antd';
import toast from 'react-hot-toast';
import { ArrowLeft, Clock, Star, ListMusic, User, Disc3, Activity, Bookmark, MessageSquareQuote } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { followUser, unfollowUser, isFollowing } from '../../lib/social';
import { listUserRatings } from '../../lib/ratings';
import { listActivity } from '../../lib/activity';
import { listUserLists } from '../../lib/lists';
import { listListenlist } from '../../lib/listenlist';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { profileBgStyle, profileThemeProps } from '../../lib/profileBg';
import { getProfileBadge, isAdminUser, isVerifiedUser, loadRoles } from '../../lib/roles';
import { isProUser } from '../../lib/pro';
import StarRating from '../StarRating';
import FavoriteAlbumsRow from '../FavoriteAlbumsRow';
import FollowListModal from '../FollowListModal';
import AffinityBadge from '../AffinityBadge';
import ProfileCard from './ProfileCard';
import ProfileNav from './ProfileNav';
import ProfileReviews, { onlyReviews } from './ProfileReviews';
import shell from './ProfileShell.module.css';
import styles from '../../profile/page.module.css';

function timeAgo(timestamp) {
  if (!timestamp?.seconds) return '';
  const diffMs = Date.now() - timestamp.seconds * 1000;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'agora';
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function formatDay(timestamp) {
  if (!timestamp?.seconds) return '--';
  return String(new Date(timestamp.seconds * 1000).getDate()).padStart(2, '0');
}

function groupByMonth(items) {
  const groups = new Map();
  for (const item of items) {
    const seconds = item.updatedAt?.seconds || item.createdAt?.seconds;
    if (!seconds) continue;
    const date = new Date(seconds * 1000);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return Array.from(groups.entries())
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([key, entries]) => {
      const [year, month] = key.split('-').map(Number);
      return [`${MONTH_NAMES[month]} ${year}`, entries];
    });
}

export default function PublicProfileView({ uid }) {
  const router = useRouter();
  const { user: currentUser, loadingUser } = useAuth();
  const { theme } = useTheme();

  const [profile, setProfile] = useState(null);
  const profileBadge = getProfileBadge(profile);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);

  const [activeTab, setActiveTab] = useState('Perfil');
  const [followModal, setFollowModal] = useState(null);
  const [ratedAlbums, setRatedAlbums] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [lists, setLists] = useState([]);
  const [loadingLists, setLoadingLists] = useState(false);
  const [listenlist, setListenlist] = useState([]);
  const [loadingListenlist, setLoadingListenlist] = useState(false);

  useEffect(() => {
    if (!loadingUser && currentUser && currentUser.uid === uid) {
      router.replace('/profile');
    }
  }, [loadingUser, currentUser, uid, router]);

  useEffect(() => {
    async function load() {
      try {
        const [snap] = await Promise.all([getDoc(doc(db, 'users', uid)), loadRoles([uid])]);
        if (!snap.exists()) {
          toast.error('Esse perfil não existe.');
          setLoadingProfile(false);
          return;
        }
        setProfile({ uid, ...snap.data() });
        listUserRatings(uid).then(setRatedAlbums).catch(() => {});

        setLoadingLists(true);
        listUserLists(uid)
          .then((all) => setLists(currentUser?.uid === uid ? all : all.filter((l) => !l.private)))
          .catch(() => {})
          .finally(() => setLoadingLists(false));

        if (currentUser) {
          const alreadyFollowing = await isFollowing(currentUser.uid, uid);
          setFollowing(alreadyFollowing);
        }
      } catch (err) {
        toast.error('Não consegui carregar esse perfil.');
      } finally {
        setLoadingProfile(false);
      }
    }

    if (uid) load();
  }, [uid, currentUser]);

  useEffect(() => {
    if (!uid) return;

    if (activeTab === 'Atividade' && activity.length === 0) {
      setLoadingActivity(true);
      listActivity(uid).then(setActivity).finally(() => setLoadingActivity(false));
    }
    if (activeTab === 'Listenlist' && listenlist.length === 0) {
      setLoadingListenlist(true);
      listListenlist(uid).then(setListenlist).finally(() => setLoadingListenlist(false));
    }
  }, [activeTab, uid]);

  async function handleToggleFollow() {
    if (!currentUser) {
      router.push('/login');
      return;
    }

    setFollowBusy(true);
    try {
      if (following) {
        await unfollowUser(currentUser.uid, uid);
        setFollowing(false);
        setProfile((p) => ({ ...p, followersCount: Math.max(0, (p.followersCount || 1) - 1) }));
      } else {
        await followUser(currentUser.uid, uid, {
          displayName: currentUser.displayName,
          photoURL: currentUser.photoURL,
        });
        setFollowing(true);
        setProfile((p) => ({ ...p, followersCount: (p.followersCount || 0) + 1 }));
        toast.success(`Você começou a seguir ${profile.displayName || 'esse usuário'}.`);
      }
    } catch (err) {
      toast.error('Não consegui completar essa ação.');
    } finally {
      setFollowBusy(false);
    }
  }

  if (loadingProfile) {
    return (
      <div className={styles.loadingPage}>
        <Spin size="large" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className={styles.page} style={profileBgStyle(profile?.bgTheme, theme) || undefined}>
        <BackLink fallback="/" className={styles.backLink}>
          <ArrowLeft size={16} /> voltar
        </BackLink>
        <div className={styles.content} style={{ paddingTop: 60 }}>
          <div className={styles.emptyState}>Esse perfil não existe ou foi removido.</div>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'Perfil', label: 'Perfil', icon: User },
    { key: 'Sulco', label: 'Sulco', icon: Disc3 },
    {
      key: 'Reviews',
      label: isProUser(profile) ? 'Crítico' : 'Reviews',
      icon: MessageSquareQuote,
      count: onlyReviews(ratedAlbums).length,
    },
    { key: 'Atividade', label: 'Atividade', icon: Activity },
    { key: 'Listas', label: 'Listas', icon: ListMusic },
    { key: 'Listenlist', label: 'Listenlist', icon: Bookmark },
  ];

  return (
    <div
      className={`${styles.page} ${isAdminUser(profile) ? styles.adminBg : ''}`}
      {...profileThemeProps(profile.cardTheme, profile.bgTheme, theme)}
    >
      <div className={shell.shell}>
        <BackLink fallback="/" className={shell.backLink}>
          <ArrowLeft size={16} /> voltar
        </BackLink>
        <div className={shell.left}>
          <ProfileCard
            profile={profile}
            badge={profileBadge}
            verified={isVerifiedUser(profile)}
            following={following}
            followBusy={followBusy}
            onToggleFollow={handleToggleFollow}
            onOpenFollowList={setFollowModal}
            extraInfo={
              currentUser ? <AffinityBadge currentUid={currentUser.uid} theirRatings={ratedAlbums} /> : null
            }
          />
          <ProfileNav tabs={tabs} active={activeTab} onChange={setActiveTab} />
        </div>

        <FollowListModal
          open={!!followModal}
          mode={followModal}
          uid={uid}
          onClose={() => setFollowModal(null)}
        />

        <main className={shell.main}>
          <div className={activeTab === 'Perfil' ? '' : shell.panel}>
        {activeTab === 'Perfil' && (
          <>
            {profile.favoriteAlbums?.length > 0 && (
              <div className={shell.panel}>
                <FavoriteAlbumsRow albums={profile.favoriteAlbums} editable={false} />
              </div>
            )}

            <div className={shell.panel}>
              <div className={styles.sectionRow}>
                <span className={styles.bioLabel}>Álbuns avaliados</span>
                {ratedAlbums.length > 0 && (
                  <Link href={`/profile/${uid}/albuns`} prefetch={false} className={styles.toggleLink}>
                    ver todos ({ratedAlbums.length})
                  </Link>
                )}
              </div>
              {ratedAlbums.length === 0 ? (
                <div className={styles.emptyState} style={{ marginTop: 12 }}>
                  {profile.displayName || 'Esse usuário'} ainda não avaliou nenhum álbum.
                </div>
              ) : (
                <div className={styles.ratedGridPreviewWrap}>
                  <div className={`${styles.ratedGrid} ${styles.ratedGridFour}`} style={{ marginTop: 14 }}>
                    {ratedAlbums.slice(0, 4).map((item) => (
                      <Link key={item.albumId} href={`/album/${item.albumId}`} prefetch={false} className={styles.ratedCard}>
                        {item.artwork ? (
                          <img src={item.artwork} alt={item.albumTitle} className={styles.ratedCover} />
                        ) : (
                          <div className={styles.ratedCover} />
                        )}
                        <div className={styles.ratedTitle}>{item.albumTitle}</div>
                        <div className={styles.ratedArtist}>{item.albumArtist}</div>
                        <div className={styles.ratedStars}>
                          <StarRating value={item.rating} readOnly size={13} />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Resenhas com texto completo agora vivem na aba Sulco —
                sem duplicar aqui. */}

            {/* Preview das listas */}
            <div className={shell.panel}>
              <div className={styles.sectionRow}>
                <span className={styles.bioLabel}>Listas</span>
                {lists.length > 0 && (
                  <button type="button" className={styles.toggleLink} onClick={() => setActiveTab('Listas')}>
                    ver todas
                  </button>
                )}
              </div>
              {loadingLists ? (
                <div className={styles.loadingRow}>
                  <Spin size="small" /> carregando…
                </div>
              ) : lists.length === 0 ? (
                <div className={styles.emptyState} style={{ marginTop: 12 }}>
                  {profile.displayName || 'Esse usuário'} ainda não criou nenhuma lista.
                </div>
              ) : (
                <div className={styles.listsGrid} style={{ marginTop: 14 }}>
                  {lists.slice(0, 4).map((list) => (
                    <Link key={list.id} href={`/lista/${list.id}`} prefetch={false} className={styles.listCard}>
                      <div className={styles.listCardCovers}>
                        {list.items.slice(0, 4).map((item, i) =>
                          item.artwork ? (
                            <img key={i} src={item.artwork} alt="" />
                          ) : (
                            <div key={i} className={styles.listCardCoverEmpty} />
                          )
                        )}
                        {list.items.length === 0 && <div className={styles.listCardCoverEmpty} />}
                      </div>
                      <div className={styles.listCardTitle}>{list.title}</div>
                      <div className={styles.listCardCount}>{list.items.length} álbuns</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'Sulco' && (
          <>
            {ratedAlbums.length === 0 ? (
              <div className={styles.emptyState}>
                {profile.displayName || 'Esse usuário'} ainda não tem nada no sulco.
              </div>
            ) : (
              <div className={styles.sulcoWrap}>
                {groupByMonth(ratedAlbums).map(([monthLabel, entries]) => (
                  <div key={monthLabel}>
                    <div className={styles.sulcoMonth}>{monthLabel}</div>
                    {entries.map((item) => (
                      <div key={item.albumId} className={styles.sulcoEntry}>
                        <span className={styles.sulcoDay}>{formatDay(item.updatedAt)}</span>
                        <span className={styles.sulcoDot} />
                        <Link href={`/album/${item.albumId}`} prefetch={false} className={styles.sulcoCover}>
                          {item.artwork ? (
                            <img src={item.artwork} alt={item.albumTitle} />
                          ) : (
                            <div className={styles.sulcoCoverFallback} />
                          )}
                        </Link>
                        <div className={styles.sulcoBody}>
                          <Link href={`/album/${item.albumId}`} prefetch={false} className={styles.sulcoTitle}>
                            {item.albumTitle}
                          </Link>
                          <div className={styles.sulcoArtist}>{item.albumArtist}</div>
                          <StarRating value={item.rating} readOnly size={12} />
                          {item.review && <p className={styles.sulcoReview}>"{item.review}"</p>}
                          {item.tags?.length > 0 && (
                            <div className={styles.sulcoTags}>
                              {item.tags.map((tag) => (
                                <span key={tag} className={styles.sulcoTagChip}>{tag}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'Reviews' && (
          <ProfileReviews authorUid={uid} ratings={ratedAlbums} emptyText="Essa pessoa ainda não escreveu nenhuma review." />
        )}

        {activeTab === 'Atividade' && (
          <>
            {loadingActivity ? (
              <div className={styles.loadingRow}>
                <Spin size="small" /> carregando…
              </div>
            ) : activity.length === 0 ? (
              <div className={styles.emptyState}>Nenhuma atividade ainda.</div>
            ) : (
              <div className={styles.activityFeed}>
                {activity.map((item) => (
                  <div key={item.id} className={styles.activityRow}>
                    {item.artwork ? (
                      <img src={item.artwork} alt="" className={styles.activityCover} />
                    ) : (
                      <div className={styles.activityIcon}>
                        {item.type === 'list_created' ? <ListMusic size={16} /> : <Star size={16} />}
                      </div>
                    )}
                    <div className={styles.activityBody}>
                      {item.type === 'rated' && (
                        <>
                          <div className={styles.activityText}>
                            Avaliou <Link href={`/album/${item.albumId}`} prefetch={false}>{item.albumTitle}</Link> com{' '}
                            {item.rating} estrela{item.rating > 1 ? 's' : ''}
                          </div>
                          {item.review && <p className={styles.activityReview}>"{item.review}"</p>}
                        </>
                      )}
                      {item.type === 'list_created' && (
                        <div className={styles.activityText}>
                          Criou a lista <Link href={`/lista/${item.listId}`} prefetch={false}>{item.title}</Link>
                        </div>
                      )}
                      {item.type === 'listenlist_added' && (
                        <div className={styles.activityText}>
                          Adicionou <Link href={`/album/${item.albumId}`} prefetch={false}>{item.albumTitle}</Link> à Listenlist
                        </div>
                      )}
                      {item.type === 'rated_track' && (
                        <div className={styles.activityText}>
                          Avaliou a faixa "{item.trackTitle}" de{' '}
                          <Link href={`/album/${item.albumId}`} prefetch={false}>{item.albumTitle}</Link> com {item.rating} estrela
                          {item.rating > 1 ? 's' : ''}
                        </div>
                      )}
                      <span className={styles.activityTime}>
                        <Clock size={10} /> {timeAgo(item.createdAt)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'Listas' && (
          <>
            {loadingLists ? (
              <div className={styles.loadingRow}>
                <Spin size="small" /> carregando…
              </div>
            ) : lists.length === 0 ? (
              <div className={styles.emptyState}>
                {profile.displayName || 'Esse usuário'} ainda não criou nenhuma lista.
              </div>
            ) : (
              <div className={styles.listsGrid}>
                {lists.map((list) => (
                  <Link key={list.id} href={`/lista/${list.id}`} prefetch={false} className={styles.listCard}>
                    <div className={styles.listCardCovers}>
                      {list.items.slice(0, 4).map((item, i) =>
                        item.artwork ? (
                          <img key={i} src={item.artwork} alt="" />
                        ) : (
                          <div key={i} className={styles.listCardCoverEmpty} />
                        )
                      )}
                      {list.items.length === 0 && <div className={styles.listCardCoverEmpty} />}
                    </div>
                    <div className={styles.listCardTitle}>{list.title}</div>
                    <div className={styles.listCardCount}>{list.items.length} álbuns</div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'Listenlist' && (
          <>
            {loadingListenlist ? (
              <div className={styles.loadingRow}>
                <Spin size="small" /> carregando…
              </div>
            ) : listenlist.length === 0 ? (
              <div className={styles.emptyState}>
                {profile.displayName || 'Esse usuário'} não tem nada na Listenlist.
              </div>
            ) : (
              <div className={styles.ratedGrid}>
                {listenlist.map((item) => (
                  <Link key={item.albumId} href={`/album/${item.albumId}`} prefetch={false} className={styles.ratedCard}>
                    {item.artwork ? (
                      <img src={item.artwork} alt={item.albumTitle} className={styles.ratedCover} />
                    ) : (
                      <div className={styles.ratedCover} />
                    )}
                    <div className={styles.ratedTitle}>{item.albumTitle}</div>
                    <div className={styles.ratedArtist}>{item.albumArtist}</div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
          </div>
        </main>
      </div>
    </div>
  );
}
