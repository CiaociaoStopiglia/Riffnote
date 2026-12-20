// src/app/profile/page.jsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import BackLink from '../components/BackLink';
import { Spin } from 'antd';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  X,
  Plus,
  Clock,
  Star,
  Bookmark,
  ListMusic,
  User,
  Disc3,
  ScanLine,
  Activity,
  Compass,
  MessageSquareQuote,
  Lock,
  Sparkles,
} from 'lucide-react';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { updateProfile as updateAuthProfile } from 'firebase/auth';
import { db, auth } from '../lib/firebase';
import { uploadImage, optimizeCloudinaryUrl, checkImageAspectRatio } from '../lib/cloudinary';
import { listUserRatings, removeRating } from '../lib/ratings';
import { listActivity } from '../lib/activity';
import { listListenlist, removeFromListenlist } from '../lib/listenlist';
import { listUserLists, createList, reorderListItems } from '../lib/lists';
import { buildTastePlaylist } from '../lib/tastePlaylist';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { profileThemeProps } from '../lib/profileBg';
import { getProfileBadge, isAdminUser, isVerifiedUser } from '../lib/roles';
import { isProUser } from '../lib/pro';
import StarRating from '../components/StarRating';
import FavoriteAlbumsRow from '../components/FavoriteAlbumsRow';
import { listDiscoverDecisions } from '../lib/discover';
import AvatarFrame from '../components/AvatarFrame';
import FollowListModal from '../components/FollowListModal';
import TasteXray from '../components/TasteXray';
import ProfileCard from '../components/profile/ProfileCard';
import ProfileNav from '../components/profile/ProfileNav';
import EditProfileModal from '../components/profile/EditProfileModal';
import ProfileReviews, { onlyReviews } from '../components/profile/ProfileReviews';
import shell from '../components/profile/ProfileShell.module.css';
import styles from './page.module.css';

const MAX_IMAGE_MB = 6;

function timeAgo(timestamp) {
  if (!timestamp?.seconds) return '';
  const diffMs = Date.now() - timestamp.seconds * 1000;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'agora';
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function formatDay(timestamp) {
  if (!timestamp?.seconds) return '--';
  return String(new Date(timestamp.seconds * 1000).getDate()).padStart(2, '0');
}

// Agrupa os álbuns avaliados por mês/ano, do mais recente pro mais antigo —
// é o coração visual do Sulco (o diário cronológico).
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

export default function ProfilePage() {
  const router = useRouter();
  const { user, loadingUser } = useAuth();
  const { theme } = useTheme();

  const [profile, setProfile] = useState({
    uid: '',
    displayName: '',
    bio: '',
    photoURL: '',
    bannerURL: '',
    bannerStyle: 'bottom',
    followersCount: 0,
    followingCount: 0,
    ratingsCount: 0,
    avatarFrame: 'none',
    favoriteAlbums: [],
  });
  const profileBadge = getProfileBadge(user);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const [activeTab, setActiveTab] = useState('Perfil');
  const [discoverLiked, setDiscoverLiked] = useState([]);
  const [discoverSkipped, setDiscoverSkipped] = useState([]);
  const [loadingDiscover, setLoadingDiscover] = useState(false);
  const [discoverSubTab, setDiscoverSubTab] = useState('liked'); // 'liked' | 'skipped'
  const [followModal, setFollowModal] = useState(null); // null | 'following' | 'followers'
  const [ratedAlbums, setRatedAlbums] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [lists, setLists] = useState([]);
  const [loadingLists, setLoadingLists] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [newListPrivate, setNewListPrivate] = useState(false);
  const [creatingList, setCreatingList] = useState(false);
  const [generatingTaste, setGeneratingTaste] = useState(false);
  const [listenlist, setListenlist] = useState([]);
  const [loadingListenlist, setLoadingListenlist] = useState(false);

  useEffect(() => {
    if (!loadingUser && !user) {
      router.push('/login');
    }
  }, [loadingUser, user, router]);

  useEffect(() => {
    if (!user) return;

    async function loadProfile() {
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          const data = snap.data();
          setProfile((p) => ({
            ...p,
            ...data,
            uid: user.uid,
            displayName: data.displayName || user.displayName || '',
            photoURL: data.photoURL || user.photoURL || '',
            avatarFrame: data.avatarFrame || 'none',
            favoriteAlbums: data.favoriteAlbums || [],
          }));
        }
      } catch (err) {
        toast.error('Não consegui carregar seu perfil.');
      } finally {
        setLoadingProfile(false);
      }
    }

    loadProfile();
    listUserRatings(user.uid).then(setRatedAlbums).catch(() => {});

    setLoadingLists(true);
    listUserLists(user.uid)
      .then(setLists)
      .catch(() => {})
      .finally(() => setLoadingLists(false));
  }, [user]);

  // Carrega o conteúdo de cada aba só quando ela é aberta pela primeira vez.
  useEffect(() => {
    if (!user) return;

    if (activeTab === 'Atividade' && activity.length === 0) {
      setLoadingActivity(true);
      listActivity(user.uid)
        .then(setActivity)
        .finally(() => setLoadingActivity(false));
    }

    if (activeTab === 'Listenlist' && listenlist.length === 0) {
      setLoadingListenlist(true);
      listListenlist(user.uid)
        .then(setListenlist)
        .finally(() => setLoadingListenlist(false));
    }

    if (activeTab === 'Descobertas' && discoverLiked.length === 0 && discoverSkipped.length === 0) {
      setLoadingDiscover(true);
      listDiscoverDecisions(user.uid)
        .then(({ liked, skipped }) => {
          setDiscoverLiked(liked);
          setDiscoverSkipped(skipped);
        })
        .finally(() => setLoadingDiscover(false));
    }
  }, [activeTab, user]);

  function validateFile(file) {
    if (!file.type.startsWith('image/')) {
      toast.error('Escolhe um arquivo de imagem.');
      return false;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      toast.error(`Imagem muito grande. Máximo ${MAX_IMAGE_MB}MB.`);
      return false;
    }
    return true;
  }

  async function handleAvatarFile(file) {
    if (!validateFile(file)) return;

    setUploadingAvatar(true);
    try {
      const url = await uploadImage(file, `riffnote/avatars/${user.uid}`);
      await updateDoc(doc(db, 'users', user.uid), { photoURL: url, updatedAt: serverTimestamp() });
      await updateAuthProfile(auth.currentUser, { photoURL: url });
      setProfile((p) => ({ ...p, photoURL: url }));
      toast.success('Foto de perfil atualizada.');
    } catch (err) {
      toast.error('Não consegui enviar a foto de perfil.');
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleBannerFile(file) {
    if (!validateFile(file)) return;

    const { wide } = await checkImageAspectRatio(file);
    if (!wide) {
      toast(
        'Essa foto é meio estreita pro formato do banner — pode ficar borrada esticada. Fotos bem largas (tipo paisagem) ficam melhores aqui.',
        { icon: '⚠️', duration: 6000 }
      );
    }

    setUploadingBanner(true);
    try {
      const url = await uploadImage(file, `riffnote/banners/${user.uid}`);
      await updateDoc(doc(db, 'users', user.uid), { bannerURL: url, updatedAt: serverTimestamp() });
      setProfile((p) => ({ ...p, bannerURL: url }));
      toast.success('Banner atualizado.');
    } catch (err) {
      toast.error('Não consegui enviar o banner.');
    } finally {
      setUploadingBanner(false);
    }
  }

  async function handleRemoveRating(albumId) {
    const previous = ratedAlbums;
    setRatedAlbums((prev) => prev.filter((r) => r.albumId !== albumId));
    try {
      await removeRating(user.uid, albumId);
      setProfile((p) => ({ ...p, ratingsCount: Math.max(0, p.ratingsCount - 1) }));
      toast.success('Avaliação removida.');
    } catch (err) {
      setRatedAlbums(previous);
      toast.error('Não consegui remover a avaliação.');
    }
  }

  async function handleRemoveFromListenlist(albumId) {
    const previous = listenlist;
    setListenlist((prev) => prev.filter((i) => i.albumId !== albumId));
    try {
      await removeFromListenlist(user.uid, albumId);
    } catch (err) {
      setListenlist(previous);
      toast.error('Não consegui remover da Listenlist.');
    }
  }

  async function handleCreateList() {
    const title = newListTitle.trim();
    if (!title) return;
    const isPrivate = newListPrivate && isProUser(user);
    setCreatingList(true);
    try {
      const listId = await createList(user.uid, title, '', { private: isPrivate });
      setLists((prev) => [{ id: listId, title, items: [], ownerId: user.uid, private: isPrivate }, ...prev]);
      setNewListTitle('');
      setNewListPrivate(false);
      toast.success(`Lista "${title}" criada.`);
    } catch (err) {
      toast.error('Não consegui criar a lista.');
    } finally {
      setCreatingList(false);
    }
  }

  async function handleGenerateTastePlaylist() {
    if (!isProUser(user)) {
      toast('Playlist a partir do seu gosto é exclusiva PRO.');
      return;
    }
    setGeneratingTaste(true);
    try {
      const { albums, sourceCount } = await buildTastePlaylist(ratedAlbums);
      if (sourceCount < 3) {
        toast(`Dê 5 estrelas pra pelo menos 3 álbuns pra eu montar sua playlist (hoje: ${sourceCount}).`);
        return;
      }
      if (albums.length === 0) {
        toast('Não achei nada novo parecido com seus 5 estrelas agora. Tenta de novo mais tarde.');
        return;
      }
      const listId = await createList(
        user.uid,
        'Baseado no seu gosto',
        'Gerada automaticamente a partir dos álbuns que você deu 5 estrelas.'
      );
      await reorderListItems(listId, albums);
      setLists((prev) => [
        { id: listId, title: 'Baseado no seu gosto', items: albums, ownerId: user.uid },
        ...prev,
      ]);
      toast.success(`Playlist criada com ${albums.length} álbuns!`);
      router.push(`/lista/${listId}`);
    } catch (err) {
      toast.error('Não consegui montar a playlist agora.');
    } finally {
      setGeneratingTaste(false);
    }
  }

  if (loadingUser || !user || loadingProfile) {
    return (
      <div className={styles.loadingPage}>
        <Spin size="large" />
      </div>
    );
  }

  const tabs = [
    { key: 'Perfil', label: 'Perfil', icon: User },
    { key: 'Sulco', label: 'Sulco', icon: Disc3 },
    {
      key: 'Reviews',
      label: isProUser(user) ? 'Crítico' : 'Reviews',
      icon: MessageSquareQuote,
      count: onlyReviews(ratedAlbums).length,
    },
    { key: 'Raio-X', label: 'Raio-X', icon: ScanLine },
    { key: 'Atividade', label: 'Atividade', icon: Activity },
    { key: 'Listas', label: 'Listas', icon: ListMusic },
    { key: 'Listenlist', label: 'Listenlist', icon: Bookmark },
    { key: 'Descobertas', label: 'Descobertas', icon: Compass },
  ];

  return (
    <div
      className={`${styles.page} ${isAdminUser(user) ? styles.adminBg : ''}`}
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
            verified={isVerifiedUser(user)}
            isOwner
            onEdit={() => setEditOpen(true)}
            onOpenFollowList={setFollowModal}
            onAvatarFile={handleAvatarFile}
            onBannerFile={handleBannerFile}
            uploadingAvatar={uploadingAvatar}
            uploadingBanner={uploadingBanner}
            menuItems={[
              { label: 'Configurações', href: '/configuracoes' },
              ...(isAdminUser(user) ? [{ label: 'Painel administrativo', href: '/admin' }] : []),
            ]}
          />
          <ProfileNav tabs={tabs} active={activeTab} onChange={setActiveTab} />
        </div>

        <FollowListModal
          open={!!followModal}
          mode={followModal}
          uid={user.uid}
          onClose={() => setFollowModal(null)}
        />
        <EditProfileModal
          open={editOpen}
          uid={user.uid}
          profile={profile}
          onClose={() => setEditOpen(false)}
          onSaved={(saved) => setProfile((p) => ({ ...p, ...saved }))}
        />

        <main className={shell.main}>
          <div className={activeTab === 'Perfil' ? '' : shell.panel}>
        {activeTab === 'Perfil' && (
          <>
            <div className={shell.panel}>
              <FavoriteAlbumsRow
                uid={user.uid}
                albums={profile.favoriteAlbums}
                editable
                onChange={(favoriteAlbums) => setProfile((p) => ({ ...p, favoriteAlbums }))}
              />
            </div>

            <div className={shell.panel}>
              <div className={styles.sectionRow}>
                <span className={styles.bioLabel}>Álbuns avaliados</span>
                {ratedAlbums.length > 0 && (
                  <Link href="/profile/albuns" className={styles.toggleLink}>
                    ver todos ({ratedAlbums.length})
                  </Link>
                )}
              </div>
              {ratedAlbums.length === 0 ? (
                <div className={styles.emptyState} style={{ marginTop: 12 }}>
                  Você ainda não avaliou nenhum álbum. Procura um na home e dá sua nota!
                </div>
              ) : (
                <div className={styles.ratedGridPreviewWrap}>
                  <div className={`${styles.ratedGrid} ${styles.ratedGridFour}`} style={{ marginTop: 14 }}>
                    {ratedAlbums.slice(0, 4).map((item) => (
                      <div key={item.albumId} className={styles.ratedCardWrap}>
                        <button
                          type="button"
                          className={styles.ratedRemoveBtn}
                          onClick={() => handleRemoveRating(item.albumId)}
                          title="Remover avaliação"
                        >
                          <X size={13} />
                        </button>
                        <Link href={`/album/${item.albumId}`} prefetch={false} className={styles.ratedCard}>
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
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Resenhas com o texto completo agora vivem na aba Sulco,
                junto com a linha do tempo — sem duplicar aqui. */}

            {/* Preview das listas — a gestão completa fica na aba Listas */}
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
                  Você ainda não criou nenhuma lista.{' '}
                  <button type="button" className={styles.toggleLink} onClick={() => setActiveTab('Listas')}>
                    Criar uma
                  </button>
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
                      {list.private && (
                        <div className={styles.listCardPrivate}>
                          <Lock size={10} /> privada
                        </div>
                      )}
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
                Seu sulco começa na primeira avaliação. Vai lá e ouve algo!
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
          <ProfileReviews authorUid={user.uid} ratings={ratedAlbums} emptyText="Você ainda não escreveu nenhuma review. Avalie um álbum e conta o que achou!" />
        )}

        {activeTab === 'Raio-X' && <TasteXray albums={ratedAlbums} isPro={isProUser(user)} />}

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
            <button
              type="button"
              className={styles.tastePlaylistBtn}
              onClick={handleGenerateTastePlaylist}
              disabled={generatingTaste}
            >
              <Sparkles size={14} />
              {generatingTaste ? 'Montando sua playlist…' : 'Gerar playlist a partir do seu gosto'}
              {!isProUser(user) && <span className={styles.tastePlaylistProTag}>PRO</span>}
            </button>

            <div className={styles.newListRow}>
              <input
                className={styles.newListInput}
                placeholder="Nome da nova lista…"
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateList()}
              />
              <button
                type="button"
                className={styles.newListPrivateToggle}
                aria-pressed={newListPrivate}
                onClick={() => {
                  if (!isProUser(user)) {
                    toast('Listas privadas são exclusivas PRO.');
                    return;
                  }
                  setNewListPrivate((v) => !v);
                }}
                title={isProUser(user) ? 'Só você vê essa lista' : 'Exclusivo PRO'}
              >
                <Lock size={13} />
                {newListPrivate ? 'Privada' : 'Pública'}
              </button>
              <button type="button" className={styles.newListBtn} onClick={handleCreateList} disabled={creatingList}>
                <Plus size={14} /> Criar
              </button>
            </div>

            {loadingLists ? (
              <div className={styles.loadingRow}>
                <Spin size="small" /> carregando…
              </div>
            ) : lists.length === 0 ? (
              <div className={styles.emptyState} style={{ marginTop: 16 }}>
                Você ainda não criou nenhuma lista.
              </div>
            ) : (
              <div className={styles.listsGrid} style={{ marginTop: 16 }}>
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
                    {list.private && (
                      <div className={styles.listCardPrivate}>
                        <Lock size={10} /> privada
                      </div>
                    )}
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
                Sua Listenlist está vazia. Adiciona álbuns que você quer ouvir depois.
              </div>
            ) : (
              <div className={styles.ratedGrid}>
                {listenlist.map((item) => (
                  <div key={item.albumId} className={styles.ratedCardWrap}>
                    <button
                      type="button"
                      className={styles.ratedRemoveBtn}
                      onClick={() => handleRemoveFromListenlist(item.albumId)}
                      title="Remover da Listenlist"
                    >
                      <X size={13} />
                    </button>
                    <Link href={`/album/${item.albumId}`} prefetch={false} className={styles.ratedCard}>
                      {item.artwork ? (
                        <img src={item.artwork} alt={item.albumTitle} className={styles.ratedCover} />
                      ) : (
                        <div className={styles.ratedCover} />
                      )}
                      <div className={styles.ratedTitle}>{item.albumTitle}</div>
                      <div className={styles.ratedArtist}>{item.albumArtist}</div>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'Descobertas' && (
          <>
            <div className={styles.discoverSubTabs}>
              <button
                type="button"
                className={`${styles.discoverSubTab} ${discoverSubTab === 'liked' ? styles.discoverSubTabActive : ''}`}
                onClick={() => setDiscoverSubTab('liked')}
              >
                Curtidos ({discoverLiked.length})
              </button>
              <button
                type="button"
                className={`${styles.discoverSubTab} ${discoverSubTab === 'skipped' ? styles.discoverSubTabActive : ''}`}
                onClick={() => setDiscoverSubTab('skipped')}
              >
                Não curtidos ({discoverSkipped.length})
              </button>
              <Link href="/descobrir" className={styles.toggleLink} style={{ marginLeft: 'auto' }}>
                ir pro Modo Descobrir
              </Link>
            </div>

            {loadingDiscover ? (
              <div className={styles.loadingRow}>
                <Spin size="small" /> carregando…
              </div>
            ) : discoverSubTab === 'liked' ? (
              discoverLiked.length === 0 ? (
                <div className={styles.emptyState}>
                  Você ainda não curtiu nada no Modo Descobrir.
                </div>
              ) : (
                <div className={styles.ratedGrid}>
                  {discoverLiked.map((item) => (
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
              )
            ) : discoverSkipped.length === 0 ? (
              <div className={styles.emptyState}>
                Você ainda não pulou nada no Modo Descobrir.
              </div>
            ) : (
              <div className={styles.ratedGrid}>
                {discoverSkipped.map((item) => (
                  <Link
                    key={item.albumId}
                    href={`/album/${item.albumId}`} prefetch={false}
                    className={styles.ratedCard}
                    style={{ opacity: 0.55 }}
                  >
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