// src/app/page.jsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { Spin } from 'antd';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
  LogOut,
  Settings,
  RefreshCw,
  Menu,
} from 'lucide-react';
import styles from './page.module.css';
import {
  fetchTopAlbums,
  fetchNewReleases,
  searchAlbums,
  searchTracks,
  extractTopArtists,
  fillMissingArtwork,
} from './lib/musicApi';
import { useAuth } from './context/AuthContext';
import TrackResultRow from './components/TrackResultRow';
import AvatarFrame from './components/AvatarFrame';
import NotificationBell from './components/NotificationBell';
import RiffoIcon from './components/riffo/RiffoIcon';
import ThemeToggle from './components/ThemeToggle';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './lib/firebase';
import { useRouter } from 'next/navigation';
import { getLastfmUsername, fetchRecentTracks } from './lib/lastfm';
import { listFollowing } from './lib/social';
import { listActivity } from './lib/activity';
import { safeName } from './lib/names';
import { isProUser } from './lib/pro';
import { loadRoles } from './lib/roles';
import { profileHref } from './lib/profileFields';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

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

const ACTIVITY_HUES = ['#c9432b', '#8a9a5b', '#3fa796', '#5c564a'];

// Quantas capas entram na colagem do hero — cada uma tem posição, tamanho e
// inclinação próprios no CSS (.collageCover:nth-child).
const COLLAGE_SLOTS = 12;

const CHART_CACHE_KEY = 'riffnote:home-chart';

function readChartCache() {
  try {
    const albums = JSON.parse(localStorage.getItem(CHART_CACHE_KEY));
    return Array.isArray(albums) && albums.length > 0 ? albums : null;
  } catch (err) {
    return null;
  }
}

function writeChartCache(albums) {
  try {
    localStorage.setItem(CHART_CACHE_KEY, JSON.stringify(albums));
  } catch (err) {
    // navegação privada / armazenamento cheio — a home só perde o atalho
  }
}

const COLLECTIONS = [
  {
    key: 'releases',
    href: '/albuns',
    title: 'Descobertas da semana',
    desc: 'Os lançamentos mais recentes, pra explorar e avaliar enquanto ainda estão fresquinhos.',
  },
  {
    key: 'discover',
    href: '/descobrir',
    title: 'Modo Descobrir',
    desc: 'Um álbum por vez: arrasta pra direita pra curtir, pra esquerda pra pular.',
  },
  {
    key: 'community',
    href: '/comunidade',
    title: 'Comunidade',
    desc: 'Converse, tire dúvidas, jogue e monte tier lists com outras pessoas do Riffnote.',
  },
  {
    key: 'news',
    href: '/noticias',
    title: 'Notícias',
    desc: 'O que está rolando no mundo da música agora.',
  },
];

function RatingDots({ value, max = 5 }) {
  return (
    <div className={styles.rating}>
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className={`${styles.ratingDot} ${i < value ? styles.ratingDotFilled : ''}`} />
      ))}
    </div>
  );
}

function AlbumCard({ album }) {
  return (
    <Link href={`/album/${album.id}`} prefetch={false} className={styles.albumCard}>
      <motion.div
        className={styles.albumSleeve}
        whileHover={{ y: -6 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      >
        <div className={styles.albumDisc} />
        <div className={styles.albumCover}>
          {album.artwork ? (
            <img src={album.artwork} alt={`Capa de ${album.title}`} loading="lazy" />
          ) : (
            <div className={styles.albumCoverFallback}>{album.title}</div>
          )}
        </div>
      </motion.div>
      <div className={styles.albumInfo}>
        <div className={styles.albumTitle}>{album.title}</div>
        <div className={styles.albumArtist}>{album.artist}</div>
        <RatingDots value={album.rating} />
      </div>
    </Link>
  );
}

function AlbumCarousel({ albums }) {
  const rowRef = useRef(null);

  function scrollByPage(direction) {
    const row = rowRef.current;
    if (!row) return;
    row.scrollBy({ left: direction * row.clientWidth * 0.8, behavior: 'smooth' });
  }

  return (
    <div className={styles.carousel}>
      <button
        type="button"
        className={`${styles.carouselArrow} ${styles.carouselArrowLeft}`}
        onClick={() => scrollByPage(-1)}
        aria-label="Álbuns anteriores"
      >
        <ChevronLeft size={26} />
      </button>
      <div className={styles.carouselRow} ref={rowRef}>
        {albums.map((album) => (
          <Link href={`/album/${album.id}`} prefetch={false} key={album.id} className={styles.carouselCard}>
            <div className={styles.carouselCover}>
              {album.artwork ? (
                <img src={album.artwork} alt={`Capa de ${album.title}`} loading="lazy" />
              ) : (
                <div className={styles.albumCoverFallback}>{album.title}</div>
              )}
            </div>
            <div className={styles.carouselTitle}>{album.title}</div>
            <div className={styles.carouselArtist}>por {album.artist}</div>
          </Link>
        ))}
      </div>
      <button
        type="button"
        className={`${styles.carouselArrow} ${styles.carouselArrowRight}`}
        onClick={() => scrollByPage(1)}
        aria-label="Próximos álbuns"
      >
        <ChevronRight size={26} />
      </button>
    </div>
  );
}

function CollectionCard({ collection, covers }) {
  return (
    <Link href={collection.href} prefetch={false} className={styles.collectionCard}>
      <div className={styles.collectionFan}>
        {Array.from({ length: 4 }).map((_, i) =>
          covers[i]?.artwork ? (
            <img key={covers[i].id} src={covers[i].artwork} alt="" loading="lazy" className={styles.collectionCover} />
          ) : (
            <div key={`empty-${i}`} className={styles.collectionCover} />
          )
        )}
      </div>
      <div className={styles.collectionBody}>
        <div className={styles.collectionTitle}>{collection.title}</div>
        <p className={styles.collectionDesc}>{collection.desc}</p>
      </div>
    </Link>
  );
}

export default function Home() {
  const { user, logOut } = useAuth();
  const router = useRouter();

  const [lastfmUsername, setLastfmUsername] = useState(null);
  const [lastfmTracks, setLastfmTracks] = useState([]);
  const [loadingLastfm, setLoadingLastfm] = useState(false);
  const [refreshingLastfm, setRefreshingLastfm] = useState(false);
  const [matchingTrackId, setMatchingTrackId] = useState(null);

  const [friendsActivity, setFriendsActivity] = useState([]);
  const [activityRotation, setActivityRotation] = useState(0);
  const [loadingFriendsActivity, setLoadingFriendsActivity] = useState(false);
  const [followingCount, setFollowingCount] = useState(null);
  const pageRef = useRef(null);
  const titleRef = useRef(null);
  const resultsRef = useRef(null);

  const [avatarFrame, setAvatarFrame] = useState('none');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      setAvatarFrame('none');
      return;
    }
    getDoc(doc(db, 'users', user.uid))
      .then((snap) => setAvatarFrame(snap.exists() ? snap.data().avatarFrame || 'none' : 'none'))
      .catch(() => {});
  }, [user]);

  const [query, setQuery] = useState('');
  const [trendingAlbums, setTrendingAlbums] = useState([]);
  const [newReleases, setNewReleases] = useState([]);
  const [topArtists, setTopArtists] = useState([]);
  const [featuredId, setFeaturedId] = useState(null);
  const [loadingTrending, setLoadingTrending] = useState(true);

  const [searchResults, setSearchResults] = useState(null);
  const [trackResults, setTrackResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    let cancelled = false;

    function showAlbums(albums) {
      setTrendingAlbums(albums);
      const artists = extractTopArtists(albums, 6);
      fillMissingArtwork(artists).then((filled) => {
        if (!cancelled) setTopArtists(filled);
      });
    }

    async function loadTrending() {
      // Pinta na hora o último chart visto neste navegador e atualiza por
      // trás — o chart da Apple pode levar segundos pra responder.
      const cached = readChartCache();
      if (cached) {
        showAlbums(cached);
        setLoadingTrending(false);
      } else {
        setLoadingTrending(true);
      }

      try {
        const albums = await fetchTopAlbums({ limit: 24 });
        if (cancelled) return;
        if (albums.length === 0) throw new Error('chart vazio');
        writeChartCache(albums);
        const unchanged =
          cached?.length === albums.length && cached.every((album, i) => album.id === albums[i].id);
        if (!unchanged) showAlbums(albums);
      } catch (err) {
        if (cancelled) return;
        if (!cached) toast.error('Não consegui carregar os álbuns em alta agora.');
      } finally {
        if (!cancelled) setLoadingTrending(false);
      }
    }

    loadTrending();
    fetchNewReleases({ limit: 8 })
      .then((albums) => {
        if (!cancelled) setNewReleases(albums);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearch = async () => {
    const term = query.trim();
    if (!term) {
      toast.error('Digite o nome de um álbum, artista ou música.');
      return;
    }

    setSearching(true);
    try {
      const [albums, tracks] = await Promise.all([
        searchAlbums(term, { limit: 12 }),
        searchTracks(term, { limit: 6 }),
      ]);
      if (albums.length === 0 && tracks.length === 0) {
        toast(`Nada encontrado para "${term}".`);
      }
      setSearchResults(albums);
      setTrackResults(tracks);
    } catch (err) {
      toast.error('Não consegui completar a busca. Tenta de novo.');
    } finally {
      setSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchResults(null);
    setTrackResults([]);
    setQuery('');
  };

  const showingSearch = searchResults !== null;

  // O hero ficou alto (colagem + busca), então os resultados nascem fora da
  // tela — rola até eles assim que a busca volta.
  useEffect(() => {
    if (searchResults === null) return;
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [searchResults]);

  const collageAlbums = trendingAlbums.slice(0, COLLAGE_SLOTS);
  const featured = collageAlbums.find((album) => album.id === featuredId) || collageAlbums[0] || null;
  const featuredRank = featured ? collageAlbums.indexOf(featured) + 1 : null;

  const collectionCovers = {
    releases: newReleases.length >= 4 ? newReleases.slice(0, 4) : trendingAlbums.slice(4, 8),
    discover: trendingAlbums.slice(12, 16),
    community: trendingAlbums.slice(16, 20),
    news: trendingAlbums.slice(20, 24),
  };

  useEffect(() => {
    function handleMouseMove(e) {
      if (!pageRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      pageRef.current.style.setProperty('--mx', x.toFixed(3));
      pageRef.current.style.setProperty('--my', y.toFixed(3));
    }

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  async function loadLastfmTracks(uid) {
    const username = await getLastfmUsername(uid);
    if (!username) {
      setLastfmUsername(null);
      setLastfmTracks([]);
      return;
    }
    setLastfmUsername(username);
    const recent = await fetchRecentTracks(username, 10);
    setLastfmTracks(recent);
  }

  useEffect(() => {
    if (!user) {
      setLastfmUsername(null);
      setLastfmTracks([]);
      return;
    }

    setLoadingLastfm(true);
    loadLastfmTracks(user.uid)
      .catch((err) => {
        console.error('Erro ao buscar Last.fm:', err);
        const message = err.response?.data?.error || 'Não consegui buscar seu histórico do Last.fm.';
        toast.error(message);
      })
      .finally(() => setLoadingLastfm(false));

    const interval = setInterval(() => {
      loadLastfmTracks(user.uid).catch((err) => console.error('Erro ao atualizar Last.fm:', err));
    }, 60_000);

    return () => clearInterval(interval);
  }, [user]);

  async function handleRefreshLastfm() {
    if (!user || refreshingLastfm) return;
    setRefreshingLastfm(true);
    try {
      await loadLastfmTracks(user.uid);
    } catch (err) {
      const message = err.response?.data?.error || 'Não consegui atualizar agora.';
      toast.error(message);
    } finally {
      setRefreshingLastfm(false);
    }
  }

  useEffect(() => {
    if (!user) {
      setFriendsActivity([]);
      setFollowingCount(null);
      return;
    }

    setLoadingFriendsActivity(true);
    listFollowing(user.uid)
      .then(async (following) => {
        setFollowingCount(following.length);
        if (following.length === 0) {
          setFriendsActivity([]);
          return;
        }

        const profileMap = Object.fromEntries(following.map((f) => [f.uid, f]));

        await loadRoles(following.map((f) => f.uid));
        const perUser = await Promise.all(
          following.map((f) =>
            listActivity(f.uid, 5)
              .then((acts) => acts.map((a) => ({ ...a, authorUid: f.uid })))
              .catch(() => [])
          )
        );

        // Resenha (com texto) de assinante PRO fica em destaque: sobe pro
        // topo do feed, antes de ordenar o resto por recência.
        const featured = (a) => a.review && isProUser(profileMap[a.authorUid]);

        const merged = perUser
          .flat()
          .filter((a) => a.type === 'rated')
          .map((a) => ({ ...a, author: profileMap[a.authorUid] }))
          .sort((a, b) => {
            const diff = Number(featured(b)) - Number(featured(a));
            if (diff !== 0) return diff;
            return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
          })
          .slice(0, 15);

        setFriendsActivity(merged);
      })
      .catch(() => setFriendsActivity([]))
      .finally(() => setLoadingFriendsActivity(false));
  }, [user]);

  useEffect(() => {
    if (friendsActivity.length <= 3) return;
    const interval = setInterval(() => {
      setActivityRotation((i) => (i + 1) % friendsActivity.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [friendsActivity.length]);

  const visibleActivity = Array.from({ length: Math.min(3, friendsActivity.length) }, (_, i) =>
    friendsActivity[(activityRotation + i) % friendsActivity.length]
  );

  async function handleRateLastfmTrack(track) {
    setMatchingTrackId(track.id);
    try {
      const results = await searchTracks(`${track.title} ${track.artist}`, { limit: 1 });
      if (results.length === 0) {
        toast.error('Não achei esse álbum no catálogo do Riffnote.');
        return;
      }
      router.push(`/album/${results[0].albumId}`);
    } catch (err) {
      toast.error('Não consegui buscar esse álbum.');
    } finally {
      setMatchingTrackId(null);
    }
  }

  useEffect(() => {
    let titleSplit;
    const sectionSplits = [];

    const ctx = gsap.context(() => {
      if (titleRef.current) {
        titleSplit = SplitText.create(titleRef.current, { type: 'words' });
      }

      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      heroTl.from('[data-reveal="center"]', { opacity: 0, scale: 0.9, duration: 0.7 }, 0.15);
      if (titleSplit) {
        heroTl.from(titleSplit.words, { opacity: 0, y: 18, duration: 0.5, stagger: 0.04 }, 0.3);
      }
      heroTl.from('[data-reveal="search"]', { opacity: 0, y: 14, duration: 0.5 }, '-=0.3');

      gsap.utils.toArray('[data-reveal-section]').forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 28,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        });
      });

      gsap.utils.toArray('[data-split-title]').forEach((el) => {
        const split = SplitText.create(el, { type: 'words' });
        sectionSplits.push(split);
        gsap.from(split.words, {
          opacity: 0,
          y: 30,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            end: 'top 55%',
            scrub: 0.6,
          },
        });
      });
    }, pageRef);

    return () => {
      ctx.revert();
      titleSplit?.revert();
      sectionSplits.forEach((s) => s.revert());
    };
  }, [showingSearch]);

  const resultsSection = (
    <section className={`${styles.section} ${styles.resultsSection}`} ref={resultsRef} data-reveal-section>
      <div className={styles.sectionHead}>
        <div>
          <span className={styles.sectionEyebrow}>busca</span>
          <h2 className={styles.sectionTitle}>{`"${query}"`}</h2>
        </div>
        <button type="button" className={styles.sectionLink} onClick={clearSearch}>
          limpar <X size={13} />
        </button>
      </div>

      <div className={styles.albumGrid}>
        {(searchResults || []).map((album) => (
          <AlbumCard key={album.id} album={album} />
        ))}
      </div>

      {trackResults.length > 0 && (
        <div className={styles.trackResultsBlock}>
          <span className={styles.trackResultsLabel}>Músicas</span>
          <div className={styles.trackResultsList}>
            {trackResults.map((track) => (
              <TrackResultRow key={track.trackId} track={track} />
            ))}
          </div>
        </div>
      )}
    </section>
  );

  return (
    <div className={styles.page} ref={pageRef}>
      {/* Navbar */}
      <header className={styles.navbar}>
        <div className={styles.logo}>
          <img src="/icon.png" alt="Riffnote" className={styles.logoIcon} />
          Riffnote
        </div>
        <nav className={styles.navLinks}>
          <Link href="/albuns">Álbuns</Link>
          <Link href="/artistas">Artistas</Link>
          <Link href="/usuarios">Pessoas</Link>
          <Link href="/comunidade">Comunidade</Link>
          <Link href="/noticias">Notícias</Link>
          <Link href="/descobrir">Descobrir</Link>
          <Link href="/riffos">Riffos</Link>
        </nav>
        <button
          type="button"
          className={styles.mobileMenuBtn}
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Abrir menu"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <div className={styles.navActions}>
          <ThemeToggle className={styles.ghostBtn} />
          {user ? (
            <>
              <Link href="/riffos" className={styles.ghostBtn} title="Riffos" aria-label="Riffos">
                <RiffoIcon size={18} />
              </Link>
              <NotificationBell uid={user.uid} />
              <Link href="/profile" className={styles.navAvatarLink}>
                <AvatarFrame frame={avatarFrame}>
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || 'Perfil'} className={styles.navAvatar} />
                ) : (
                  <span className={styles.navAvatarFallback}>
                    {(user.displayName || user.email || '?').charAt(0).toUpperCase()}
                  </span>
                )}
                </AvatarFrame>
              </Link>
              <Link href="/configuracoes" className={styles.ghostBtn} title="Configurações">
                <Settings size={16} />
              </Link>
              <button
                type="button"
                className={styles.ghostBtn}
                onClick={() => {
                  logOut();
                  toast('Você saiu da conta.');
                }}
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={styles.ghostBtn}>
                Entrar
              </Link>
              <Link href="/login?tab=signup" className={styles.primaryBtn}>
                Criar conta
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Menu mobile */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            className={styles.mobileMenu}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <Link href="/albuns" onClick={() => setMobileMenuOpen(false)}>Álbuns</Link>
            <Link href="/artistas" onClick={() => setMobileMenuOpen(false)}>Artistas</Link>
            <Link href="/usuarios" onClick={() => setMobileMenuOpen(false)}>Pessoas</Link>
            <Link href="/comunidade" onClick={() => setMobileMenuOpen(false)}>Comunidade</Link>
            <Link href="/noticias" onClick={() => setMobileMenuOpen(false)}>Notícias</Link>
            <Link href="/descobrir" onClick={() => setMobileMenuOpen(false)}>Descobrir</Link>
            <Link href="/riffos" onClick={() => setMobileMenuOpen(false)}>Riffos</Link>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Hero — colagem de capas do chart com um álbum em destaque no centro */}
      <section className={styles.hero}>
        <div className={styles.collage}>
          {Array.from({ length: COLLAGE_SLOTS }).map((_, i) => {
            const album = collageAlbums[i];
            if (!album) {
              return <div key={`slot-${i}`} className={`${styles.collageCover} ${styles.collageCoverEmpty}`} />;
            }
            return (
              <Link
                key={album.id}
                href={`/album/${album.id}`} prefetch={false}
                className={styles.collageCover}
                aria-label={`${album.title}, de ${album.artist}`}
                onMouseEnter={() => setFeaturedId(album.id)}
                onFocus={() => setFeaturedId(album.id)}
                onMouseLeave={() => setFeaturedId(null)}
                onBlur={() => setFeaturedId(null)}
              >
                {album.artwork ? (
                  <img src={album.artwork} alt="" />
                ) : (
                  <span className={styles.albumCoverFallback}>{album.title}</span>
                )}
              </Link>
            );
          })}

          <Link
            href={featured ? `/album/${featured.id}` : '/albuns'} prefetch={false}
            className={styles.collageCenter}
            data-reveal="center"
          >
            <motion.div
              key={featured?.id || 'empty'}
              className={styles.collageCenterInner}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <span className={styles.collageCenterEyebrow}>
                {featured ? `nº ${featuredRank} · em alta` : 'chart da semana'}
              </span>
              <span className={styles.collageCenterTitle}>{featured ? featured.title : 'Álbuns em alta'}</span>
              {featured && <span className={styles.collageCenterArtist}>{featured.artist}</span>}
              <span className={styles.collageCenterLink}>
                {featured ? 'ver álbum' : 'ver todos'} <ChevronRight size={12} />
              </span>
            </motion.div>
          </Link>
        </div>

        <h1 className={styles.heroTagline} ref={titleRef}>
          Toda música <em>guardada</em>. Toda nota <em>registrada</em>.
        </h1>

        <form
          className={styles.searchForm}
          data-reveal="search"
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
        >
          <input
            type="search"
            className={styles.searchInput}
            placeholder="Busque um álbum, artista ou música…"
            aria-label="Buscar álbum, artista ou música"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className={styles.searchSubmit} disabled={searching} aria-label="Buscar">
            {searching ? <Spin size="small" /> : <ArrowRight size={18} />}
          </button>
        </form>
      </section>

      {showingSearch && resultsSection}

      {/* Em alta — carrossel de ponta a ponta */}
      <section className={styles.sectionWide} data-reveal-section>
        <div className={styles.sectionWideInner}>
          <div className={styles.sectionHead}>
            <div>
              <span className={styles.sectionEyebrow}>chart Apple Music</span>
              <h2 className={styles.sectionTitle} data-split-title>Em alta essa semana</h2>
            </div>
            <Link href="/albuns" className={styles.sectionLink}>
              ver todos <ChevronRight size={13} />
            </Link>
          </div>
        </div>

        {loadingTrending ? (
          <div className={styles.sectionWideInner}>
            <div className={styles.loadingRow}>
              <Spin /> <span>carregando o chart…</span>
            </div>
          </div>
        ) : (
          <AlbumCarousel albums={trendingAlbums} />
        )}
      </section>

      {/* Coleções — atalhos pras outras áreas, com as capas em leque */}
      <section className={styles.section} data-reveal-section>
        <div className={styles.sectionHead}>
          <div>
            <span className={styles.sectionEyebrow}>por onde começar</span>
            <h2 className={styles.sectionTitle} data-split-title>Explore o Riffnote</h2>
          </div>
          <Link href="/albuns" className={styles.sectionLink}>
            ver todos <ChevronRight size={13} />
          </Link>
        </div>
        <div className={styles.collectionGrid}>
          {COLLECTIONS.map((collection) => (
            <CollectionCard key={collection.key} collection={collection} covers={collectionCovers[collection.key]} />
          ))}
        </div>
      </section>

      {/* O que você andou ouvindo (Last.fm) — sozinha, largura toda */}
      {user && lastfmUsername && (
        <section className={styles.section} data-reveal-section>
          <div className={styles.sectionHead}>
            <div>
              <span className={styles.sectionEyebrow}>via Last.fm</span>
              <h2 className={styles.sectionTitle}>O que você andou ouvindo</h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <button
                type="button"
                className={styles.lastfmRefreshBtn}
                onClick={handleRefreshLastfm}
                disabled={refreshingLastfm}
                title="Atualizar agora"
              >
                <RefreshCw size={14} className={refreshingLastfm ? styles.spinning : ''} />
              </button>
              <Link href="/lastfm" className={styles.sectionLink}>
                gerenciar
              </Link>
            </div>
          </div>

          {loadingLastfm ? (
            <div className={styles.loadingRow}>
              <Spin /> <span>carregando…</span>
            </div>
          ) : lastfmTracks.length === 0 ? (
            <div className={styles.lastfmEmpty}>Nenhuma música recente encontrada.</div>
          ) : (
            <div className={styles.lastfmRowWrap}>
              <div className={styles.lastfmRow}>
                {lastfmTracks.map((track, i) => (
                  <motion.button
                    key={track.id}
                    type="button"
                    className={styles.lastfmCard}
                    initial={{ opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -6 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleRateLastfmTrack(track)}
                    disabled={matchingTrackId === track.id}
                  >
                    <div className={styles.lastfmSleeve}>
                      <span className={styles.lastfmDisc} />
                      <div className={styles.lastfmCoverWrap}>
                        {track.artwork ? (
                          <img src={track.artwork} alt={track.title} />
                        ) : (
                          <div className={styles.lastfmCoverFallback} />
                        )}
                        {track.nowPlaying && (
                          <span className={styles.lastfmNowPlaying}>
                            <span className={styles.lastfmPulseDot} /> agora
                          </span>
                        )}
                        <div className={styles.lastfmRateOverlay}>
                          {matchingTrackId === track.id ? 'buscando…' : 'avaliar'}
                        </div>
                      </div>
                    </div>
                    <div className={styles.lastfmTrackTitle}>{track.title}</div>
                    <div className={styles.lastfmTrackArtist}>{track.artist}</div>
                  </motion.button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Atividade de quem você segue — sozinha, largura toda, embaixo */}
      <section className={styles.section} data-reveal-section>
        <div className={styles.sectionHead}>
          <div>
            <span className={styles.sectionEyebrow}>ao vivo</span>
            <h2 className={styles.sectionTitle}>Atividade de quem você segue</h2>
          </div>
        </div>

        {!user ? (
          <div className={styles.lastfmEmpty}>
            <Link href="/login" style={{ color: 'var(--accent)' }}>Entra na sua conta</Link> pra ver a
            atividade de quem você segue.
          </div>
        ) : loadingFriendsActivity ? (
          <div className={styles.loadingRow}>
            <Spin /> <span>carregando…</span>
          </div>
        ) : followingCount === 0 ? (
          <div className={styles.lastfmEmpty}>
            Você ainda não segue ninguém.{' '}
            <Link href="/usuarios" style={{ color: 'var(--accent)' }}>Descobre pessoas</Link> pra
            ver as avaliações delas aqui.
          </div>
        ) : friendsActivity.length === 0 ? (
          <div className={styles.lastfmEmpty}>
            Ninguém que você segue avaliou um álbum ainda.
          </div>
        ) : (
          <div className={styles.activityTicker}>
            {visibleActivity.map((item, i) => (
              <div
                key={`${item.authorUid}-${item.id}`}
                className={`${styles.tickerRowFeatured} ${item.review && isProUser(item.author) ? styles.tickerRowPro : ''}`}
              >
                <Link href={profileHref(item.author)} prefetch={false} className={styles.tickerAvatarLink}>
                  {item.author?.photoURL ? (
                    <img src={item.author.photoURL} alt="" className={styles.tickerAvatarBig} />
                  ) : (
                    <div
                      className={styles.tickerAvatarBig}
                      style={{ background: `linear-gradient(150deg, ${ACTIVITY_HUES[i % ACTIVITY_HUES.length]}, #0e0c0e 130%)` }}
                    />
                  )}
                </Link>
                <div className={styles.tickerBody}>
                  <div className={styles.tickerLine}>
                    <Link href={profileHref(item.author)} prefetch={false} className={styles.tickerName}>
                      {safeName(item.author?.displayName, 'alguém')}
                    </Link>
                    <span className={styles.tickerAction}>{item.review ? 'resenhou' : 'avaliou'}</span>
                    {item.review && isProUser(item.author) && (
                      <span className={styles.tickerProTag}>destaque PRO</span>
                    )}
                    <span className={styles.tickerTime}>{timeAgo(item.createdAt)}</span>
                  </div>
                  <Link href={`/album/${item.albumId}`} prefetch={false} className={styles.tickerAlbumBig}>
                    {item.albumTitle}
                  </Link>
                  {item.review && <p className={styles.tickerSnippet}>"{item.review}"</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Artistas */}
      {!showingSearch && (
        <section className={styles.section} data-reveal-section>
          <div className={styles.sectionHead}>
            <div>
              <span className={styles.sectionEyebrow}>a partir do chart</span>
              <h2 className={styles.sectionTitle} data-split-title>Artistas em destaque</h2>
            </div>
            <Link href="/artistas" className={styles.sectionLink}>
              ver todos
            </Link>
          </div>
          <div className={styles.artistRow}>
            {topArtists.map((artist) => (
              <Link href={`/artista/${artist.artistId}`} prefetch={false} key={artist.name} style={{ textDecoration: 'none', color: 'inherit' }}>
                <motion.div
                  className={styles.artistAvatarRing}
                  whileHover={{ scale: 1.08 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                >
                  <div className={styles.artistAvatar}>
                    {artist.artwork ? <img src={artist.artwork} alt={artist.name} /> : artist.name.charAt(0)}
                  </div>
                </motion.div>
                <div className={styles.artistName}>{artist.name}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerLead}>
            <div className={styles.footerTitle}>
              {user ? 'O que você ouviu hoje?' : 'Comece seu diário de escuta'}
            </div>
            {user ? (
              <Link href="/albuns" className={styles.primaryBtn}>
                Avaliar um álbum
              </Link>
            ) : (
              <Link href="/login?tab=signup" className={styles.primaryBtn}>
                Criar conta
              </Link>
            )}
          </div>
          <div className={styles.footerCols}>
            <div>
              <span className={styles.footerLabel}>Explorar</span>
              <div className={styles.footerLinks}>
                <Link href="/albuns">Álbuns</Link>
                <Link href="/artistas">Artistas</Link>
                <Link href="/descobrir">Descobrir</Link>
              </div>
            </div>
            <div>
              <span className={styles.footerLabel}>Participar</span>
              <div className={styles.footerLinks}>
                <Link href="/usuarios">Pessoas</Link>
                <Link href="/comunidade">Comunidade</Link>
                <Link href="/noticias">Notícias</Link>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.footerLegal}>
          <span>RIFFNOTE © 2026</span>
          <Link href="/regras">Regras</Link>
          <Link href="/privacidade">Privacidade</Link>
          <span>feito por quem vive de fone no ouvido</span>
        </div>
      </footer>
    </div>
  );
}