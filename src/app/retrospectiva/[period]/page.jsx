// src/app/retrospectiva/[period]/page.jsx
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence, animate, useReducedMotion } from 'motion/react';
import { X, Pause, Play, RotateCcw, Star, Disc3 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isProUser } from '../../lib/pro';
import ProGate from '../../components/ProGate';
import { computeRetrospective, isValidPeriod, periodLabel, daysInPeriod } from '../../lib/retrospective';
import styles from './page.module.css';

const SLIDE_MS = 7000;
const EASE = [0.16, 1, 0.3, 1];
const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

function formatRating(n) {
  return n == null ? '–' : n.toFixed(1).replace('.', ',');
}

function plural(n, one, many) {
  return n === 1 ? one : many;
}

function CountUp({ value, decimals = 0, delay = 0.35, duration = 1.6 }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce) {
      setN(value);
      return;
    }
    const controls = animate(0, value, { duration, delay, ease: EASE, onUpdate: setN });
    return () => controls.stop();
  }, [value, reduce, delay, duration]);

  return decimals ? n.toFixed(decimals).replace('.', ',') : Math.round(n);
}

// Texto que sobe letra por letra, como os títulos do Wrapped.
function Reveal({ text, className, delay = 0, stagger = 0.035 }) {
  return (
    <span className={className}>
      <span className={styles.srOnly}>{text}</span>
      {text.split('').map((ch, i) => (
        <motion.span
          // biome-ignore lint/suspicious/noArrayIndexKey: letras repetem, a posição é a identidade
          key={i}
          aria-hidden
          className={styles.char}
          initial={{ y: '110%', rotate: 8, opacity: 0 }}
          animate={{ y: '0%', rotate: 0, opacity: 1 }}
          transition={{ delay: delay + i * stagger, duration: 0.7, ease: EASE }}
        >
          {ch === ' ' ? ' ' : ch}
        </motion.span>
      ))}
    </span>
  );
}

function FadeUp({ children, delay = 0, className }) {
  return (
    <motion.div
      className={className}
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay, duration: 0.7, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function Marquee({ text, className }) {
  const chunk = `${text} · `.repeat(6);
  return (
    <div className={`${styles.marquee} ${className || ''}`} aria-hidden>
      <div className={styles.marqueeTrack}>
        <span>{chunk}</span>
        <span>{chunk}</span>
      </div>
    </div>
  );
}

function Vinyl({ className, label }) {
  return (
    <div className={`${styles.vinyl} ${className || ''}`} aria-hidden>
      <div className={styles.vinylLabel}>{label}</div>
    </div>
  );
}

function Cover({ album, className }) {
  return album?.artwork ? (
    <img src={album.artwork} alt={album.albumTitle || ''} className={className} />
  ) : (
    <div className={`${className} ${styles.coverFallback}`}>
      <Disc3 size={28} />
    </div>
  );
}

/* ---------------- slides ---------------- */

function IntroSlide({ stats, label, name }) {
  return (
    <div className={`${styles.slide} ${styles.bgAccent}`}>
      <Marquee text={`RIFFNOTE RETRO ${label.year}`} className={styles.marqueeTop} />
      <motion.div
        className={styles.introDiscWrap}
        initial={{ y: '40%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 1.1, ease: EASE }}
      >
        <Vinyl className={styles.introDisc} label={label.month.slice(0, 3).toUpperCase()} />
      </motion.div>
      <div className={styles.introText}>
        <FadeUp className={styles.kicker} delay={0.1}>
          Sua retrospectiva
        </FadeUp>
        <h1 className={styles.introTitle}>
          <Reveal text={label.month} delay={0.25} />
          <Reveal text="em discos." delay={0.6} className={styles.introTitleSoft} />
        </h1>
        <FadeUp className={styles.introSub} delay={1.1}>
          Oi, {name}. Bora relembrar tudo que passou pelo seu toca-discos em {label.month.toLowerCase()}?
        </FadeUp>
      </div>
      {stats.albumsCount === 0 && stats.frequency.activeDays === 0 ? null : (
        <FadeUp className={styles.tapHint} delay={1.8}>
          toque para continuar →
        </FadeUp>
      )}
    </div>
  );
}

function AlbumsSlide({ stats, label }) {
  const covers = stats.albums.filter((a) => a.artwork);
  const wall = covers.length ? Array.from({ length: 24 }, (_, i) => covers[i % covers.length]) : [];

  return (
    <div className={`${styles.slide} ${styles.bgVoid}`}>
      {wall.length > 0 && (
        <div className={styles.coverWall} aria-hidden>
          <div className={styles.coverWallTrack}>
            {wall.map((a, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: a parede repete capas de propósito
              <img key={i} src={a.artwork} alt="" className={styles.wallCover} />
            ))}
          </div>
        </div>
      )}
      <div className={styles.center}>
        <FadeUp className={styles.kicker}>Em {label.month.toLowerCase()} você avaliou</FadeUp>
        <motion.div
          className={styles.bigNumber}
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
        >
          <CountUp value={stats.albumsCount} />
        </motion.div>
        <FadeUp className={styles.bigUnit} delay={0.5}>
          {plural(stats.albumsCount, 'álbum', 'álbuns')}
        </FadeUp>

        {stats.albumsCount > 0 ? (
          <FadeUp className={styles.chips} delay={1.4}>
            <span className={styles.chip}>
              <Star size={13} fill="currentColor" /> {formatRating(stats.averageRating)} de média
            </span>
            <span className={styles.chip}>
              {stats.reviewsCount} {plural(stats.reviewsCount, 'resenha escrita', 'resenhas escritas')}
            </span>
            {stats.favoriteArtist && (
              <span className={styles.chip}>
                {stats.favoriteArtist.distinctArtists}{' '}
                {plural(stats.favoriteArtist.distinctArtists, 'artista diferente', 'artistas diferentes')}
              </span>
            )}
          </FadeUp>
        ) : (
          <FadeUp className={styles.emptyNote} delay={1.2}>
            Nenhuma nota esse mês. Tudo bem — o próximo disco está te esperando.
          </FadeUp>
        )}
      </div>
    </div>
  );
}

function TopAlbumSlide({ stats }) {
  const album = stats.topAlbum;
  return (
    <div className={`${styles.slide} ${styles.bgCream}`}>
      <FadeUp className={`${styles.kicker} ${styles.kickerDark}`}>O disco que mais te pegou</FadeUp>
      <div className={styles.sleeveStage}>
        <motion.div
          className={styles.sleeveDisc}
          initial={{ x: '0%', rotate: 0 }}
          animate={{ x: '34%', rotate: 220 }}
          transition={{ delay: 0.9, duration: 1.4, ease: EASE }}
        >
          <Vinyl className={styles.fill} label="" />
        </motion.div>
        <motion.div
          className={styles.sleeve}
          initial={{ rotateY: -70, x: '-20%', opacity: 0 }}
          animate={{ rotateY: 0, x: '0%', opacity: 1 }}
          transition={{ duration: 1, ease: EASE }}
        >
          <Cover album={album} className={styles.sleeveCover} />
        </motion.div>
      </div>
      <div className={styles.topAlbumText}>
        <FadeUp delay={1.2}>
          <div className={styles.topAlbumTitle}>{album.albumTitle}</div>
          <div className={styles.topAlbumArtist}>{album.albumArtist}</div>
        </FadeUp>
        <FadeUp className={styles.topAlbumRating} delay={1.6}>
          <Star size={18} fill="currentColor" /> {formatRating(album.rating)}
          <span>/ 5</span>
        </FadeUp>
        {album.review?.trim() && (
          <FadeUp className={styles.topAlbumReview} delay={2}>
            “{album.review.trim().slice(0, 140)}
            {album.review.trim().length > 140 ? '…' : ''}”
          </FadeUp>
        )}
      </div>
    </div>
  );
}

function ArtistSlide({ stats, label, artistPhoto }) {
  const artist = stats.favoriteArtist;
  if (!artist) {
    return (
      <div className={`${styles.slide} ${styles.bgMoss}`}>
        <div className={styles.center}>
          <FadeUp className={`${styles.kicker} ${styles.kickerDark}`}>Seu artista do mês</FadeUp>
          <Vinyl className={styles.emptyDisc} label="?" />
          <FadeUp className={`${styles.emptyNote} ${styles.dark}`} delay={0.6}>
            Ainda sem artista favorito em {label.month.toLowerCase()}. Avalie uns álbuns e ele aparece aqui no
            próximo mês.
          </FadeUp>
        </div>
      </div>
    );
  }

  const ringText = 'ARTISTA DO MÊS · ARTISTA DO MÊS · ARTISTA DO MÊS ·';
  return (
    <div className={`${styles.slide} ${styles.bgMoss}`}>
      <FadeUp className={`${styles.kicker} ${styles.kickerDark}`}>Seu artista do mês</FadeUp>
      <div className={styles.artistStage}>
        <svg className={styles.ring} viewBox="0 0 200 200" aria-hidden>
          <title>Artista do mês</title>
          <defs>
            <path id="ringPath" d="M100,100 m-88,0 a88,88 0 1,1 176,0 a88,88 0 1,1 -176,0" />
          </defs>
          <text>
            {/* textLength = circunferência (2π·88): o texto fecha o círculo sem buraco */}
            <textPath href="#ringPath" textLength="548" lengthAdjust="spacing">
              {ringText}
            </textPath>
          </text>
        </svg>
        <motion.div
          className={styles.artistPhotoWrap}
          initial={{ scale: 0.3, opacity: 0, rotate: -20 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.2 }}
        >
          {artistPhoto ? (
            <img src={artistPhoto} alt={artist.name} className={styles.artistPhoto} />
          ) : (
            <Cover album={artist.albums[0]} className={styles.artistPhoto} />
          )}
        </motion.div>
      </div>
      <h2 className={styles.artistName}>
        <Reveal text={artist.name} delay={0.7} stagger={0.03} />
      </h2>
      <FadeUp className={styles.artistMeta} delay={1.4}>
        {artist.count} {plural(artist.count, 'álbum avaliado', 'álbuns avaliados')} · média{' '}
        {formatRating(artist.average)}
      </FadeUp>
      <div className={styles.artistCovers}>
        {artist.albums.map((a, i) => (
          <motion.div
            key={`${a.albumId}`}
            initial={{ y: 40, opacity: 0, rotate: i % 2 ? 6 : -6 }}
            animate={{ y: 0, opacity: 1, rotate: i % 2 ? 3 : -3 }}
            transition={{ delay: 1.7 + i * 0.12, duration: 0.6, ease: EASE }}
          >
            <Cover album={a} className={styles.smallCover} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function FriendsSlide({ stats }) {
  const f = stats.friends;
  const people = f.people;
  return (
    <div className={`${styles.slide} ${styles.bgRaised}`}>
      <div className={styles.orbit}>
        <div className={styles.rings} aria-hidden>
          <span />
          <span />
          <span />
        </div>
        {people.map((p, i) => {
          const angle = (i / Math.max(people.length, 1)) * Math.PI * 2 - Math.PI / 2;
          const r = 43;
          return (
            <motion.div
              key={p.uid}
              className={styles.orbitItem}
              style={{ left: `${50 + Math.cos(angle) * r}%`, top: `${50 + Math.sin(angle) * r}%` }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.9 + i * 0.12, type: 'spring', stiffness: 260, damping: 16 }}
            >
              {p.photoURL ? (
                <img src={p.photoURL} alt={p.displayName || ''} className={styles.orbitAvatar} />
              ) : (
                <span className={styles.orbitAvatar}>{(p.displayName || '?').charAt(0).toUpperCase()}</span>
              )}
            </motion.div>
          );
        })}
        <div className={styles.orbitCenter}>
          <FadeUp className={styles.kicker}>Você fez</FadeUp>
          <div className={`${styles.bigNumber} ${styles.orbitNumber}`}>
            <CountUp value={f.newConnections} />
          </div>
          <FadeUp className={styles.orbitUnit} delay={0.4}>
            {plural(f.newConnections, 'nova', 'novas')}
            <br />
            {plural(f.newConnections, 'conexão', 'conexões')}
          </FadeUp>
        </div>
      </div>
      {f.newConnections > 0 ? (
        <FadeUp className={styles.friendStats} delay={1.6}>
          <div>
            <strong>{f.followed}</strong>
            <span>{plural(f.followed, 'pessoa seguida', 'pessoas seguidas')}</span>
          </div>
          <div>
            <strong>{f.gainedFollowers}</strong>
            <span>{plural(f.gainedFollowers, 'novo seguidor', 'novos seguidores')}</span>
          </div>
          <div>
            <strong>{f.mutual}</strong>
            <span>{plural(f.mutual, 'amizade mútua', 'amizades mútuas')}</span>
          </div>
        </FadeUp>
      ) : (
        <FadeUp className={styles.emptyNote} delay={1}>
          Nenhuma conexão nova esse mês. Passa em <strong>Pessoas</strong> e encontra quem ouve o mesmo que você.
        </FadeUp>
      )}
    </div>
  );
}

function FrequencySlide({ stats, label, period }) {
  const total = daysInPeriod(period);
  const [year, month] = period.split('-').map(Number);
  const offset = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const active = new Set(stats.frequency.days.map(Number));
  const { activeDays, longestStreak } = stats.frequency;
  const pct = Math.round((activeDays / total) * 100);

  const verdict =
    activeDays === 0
      ? 'Sentimos sua falta por aqui.'
      : pct >= 60
        ? 'Presença VIP: você nem saiu da pista.'
        : pct >= 30
          ? 'Frequentador fiel do toca-discos.'
          : 'Visitas certeiras, só quando valia a pena.';

  return (
    <div className={`${styles.slide} ${styles.bgVoid} ${styles.bgGlow}`}>
      <FadeUp className={styles.kicker}>Você apareceu por aqui em</FadeUp>
      <div className={styles.freqHead}>
        <span className={`${styles.bigNumber} ${styles.bigNumberMid}`}>
          <CountUp value={activeDays} />
        </span>
        <span className={styles.freqOf}>
          {plural(activeDays, 'dia', 'dias')}
          <br />
          de {total}
        </span>
      </div>

      <div className={styles.calendar}>
        {WEEKDAYS.map((d, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: iniciais dos dias se repetem
          <span key={`w${i}`} className={styles.weekday}>
            {d}
          </span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: células vazias
          <span key={`e${i}`} />
        ))}
        {Array.from({ length: total }, (_, i) => {
          const day = i + 1;
          const on = active.has(day);
          return (
            <motion.span
              key={day}
              className={`${styles.day} ${on ? styles.dayOn : ''}`}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5 + i * 0.035, duration: 0.4, ease: EASE }}
            >
              {day}
            </motion.span>
          );
        })}
      </div>

      <FadeUp className={styles.chips} delay={1.9}>
        <span className={styles.chip}>{pct}% do mês</span>
        <span className={styles.chip}>
          maior sequência: {longestStreak} {plural(longestStreak, 'dia', 'dias')}
        </span>
      </FadeUp>
      <FadeUp className={styles.verdict} delay={2.3}>
        {verdict}
      </FadeUp>
      <span className={styles.srOnly}>Frequência em {label.month}</span>
    </div>
  );
}

function SummarySlide({ stats, label, name, onReplay }) {
  const covers = stats.albums.filter((a) => a.artwork).slice(0, 5);
  return (
    <div className={`${styles.slide} ${styles.bgAccent}`}>
      <Marquee text={`${label.month.toUpperCase()} ${label.year}`} className={styles.marqueeTop} />
      <motion.div
        className={styles.summaryCard}
        initial={{ y: 60, opacity: 0, rotate: -2 }}
        animate={{ y: 0, opacity: 1, rotate: 0 }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <div className={styles.summaryHead}>
          <img src="/icon.png" alt="" className={styles.summaryLogo} />
          <div>
            <div className={styles.summaryBrand}>Riffnote · Retrospectiva</div>
            <div className={styles.summaryName}>
              {name} · {label.month} {label.year}
            </div>
          </div>
        </div>

        {covers.length > 0 && (
          <div className={styles.summaryCovers}>
            {covers.map((a, i) => (
              <motion.img
                key={`${a.albumId}`}
                src={a.artwork}
                alt=""
                className={styles.summaryCover}
                style={{ zIndex: 10 - i }}
                initial={{ x: -30 * i, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5 + i * 0.08, duration: 0.6, ease: EASE }}
              />
            ))}
          </div>
        )}

        <div className={styles.persona}>
          <span>Seu perfil do mês</span>
          <strong>{stats.persona.title}</strong>
          <p>{stats.persona.text}</p>
        </div>

        <div className={styles.summaryGrid}>
          <div>
            <span>Álbuns avaliados</span>
            <strong>{stats.albumsCount}</strong>
          </div>
          <div>
            <span>Artista do mês</span>
            <strong className={styles.summaryArtist}>{stats.favoriteArtist?.name || '—'}</strong>
          </div>
          <div>
            <span>Novas conexões</span>
            <strong>{stats.friends.newConnections}</strong>
          </div>
          <div>
            <span>Dias ativos</span>
            <strong>
              {stats.frequency.activeDays}
              <small>/{stats.totalDays}</small>
            </strong>
          </div>
        </div>
      </motion.div>

      <FadeUp className={styles.summaryActions} delay={1}>
        <button type="button" className={styles.ghostAction} onClick={onReplay}>
          <RotateCcw size={15} /> Ver de novo
        </button>
        <Link href="/" className={styles.primaryAction}>
          Voltar ao Riffnote
        </Link>
      </FadeUp>
    </div>
  );
}

/* ---------------- página ---------------- */

export default function RetrospectivaPage() {
  const { period } = useParams();
  const router = useRouter();
  const { user, loadingUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [artistPhoto, setArtistPhoto] = useState(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const press = useRef(null);

  const valid = isValidPeriod(period);
  const label = valid ? periodLabel(period) : null;

  useEffect(() => {
    if (!loadingUser && !user) router.push('/login');
  }, [loadingUser, user, router]);

  useEffect(() => {
    if (!user || !valid) return;
    computeRetrospective(user.uid, period)
      .then(setStats)
      .catch(() => setError('Não deu pra montar sua retrospectiva agora. Tenta de novo daqui a pouco.'));
  }, [user, period, valid]);

  const artistName = stats?.favoriteArtist?.name;
  useEffect(() => {
    if (!artistName) return;
    const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
    fetch(`/api/artist-photo?name=${encodeURIComponent(artistName)}&limit=10`)
      .then((r) => r.json())
      .then((d) => {
        // Vários artistas têm o mesmo nome ("Rush"): fica com o mais ouvido
        // entre os de nome idêntico. Sem match, cai na capa do álbum.
        const match = (d?.data || [])
          .filter((a) => norm(a.name) === norm(artistName))
          .sort((a, b) => (b.nb_fan || 0) - (a.nb_fan || 0))[0];
        setArtistPhoto(match ? match.picture_xl || match.picture_big : null);
      })
      .catch(() => {});
  }, [artistName]);

  const slides = useMemo(() => {
    if (!stats) return [];
    return ['intro', 'albums', ...(stats.topAlbum ? ['top'] : []), 'artist', 'friends', 'frequency', 'summary'];
  }, [stats]);

  const last = slides.length - 1;
  const go = useCallback((dir) => setIndex((i) => Math.min(Math.max(i + dir, 0), last)), [last]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        go(1);
      } else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Escape') router.push('/');
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, router]);

  // Toque curto = navegar (esquerda volta, direita avança); segurar = pausar.
  function handlePointerDown(e) {
    if (e.target.closest('button, a')) return;
    press.current = { t: Date.now(), x: e.clientX, rect: e.currentTarget.getBoundingClientRect() };
    setPaused(true);
  }
  function handlePointerUp() {
    const p = press.current;
    press.current = null;
    if (!p) return;
    setPaused(false);
    if (Date.now() - p.t < 250) go(p.x - p.rect.left < p.rect.width * 0.3 ? -1 : 1);
  }

  if (!valid) {
    return (
      <div className={styles.loading} data-theme-lock="dark">
        <p>Essa retrospectiva não existe.</p>
        <Link href="/" className={styles.primaryAction}>
          Voltar ao Riffnote
        </Link>
      </div>
    );
  }

  if (!isProUser(user)) {
    return (
      <ProGate
        pageClassName={styles.loading}
        title="Retrospectiva é PRO"
        description="Ver sua retrospectiva a qualquer momento do ano é um recurso exclusivo de assinantes."
      />
    );
  }

  if (error) {
    return (
      <div className={styles.loading} data-theme-lock="dark">
        <p>{error}</p>
        <Link href="/" className={styles.primaryAction}>
          Voltar ao Riffnote
        </Link>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className={styles.loading} data-theme-lock="dark">
        <Vinyl className={styles.loadingDisc} label="" />
        <p>Montando sua retrospectiva de {label.month.toLowerCase()}…</p>
      </div>
    );
  }

  const name = (user?.displayName || 'você').split(' ')[0];
  const current = slides[index];
  const common = { stats, label, name, period };

  return (
    <div className={styles.viewport} data-theme-lock="dark">
      <div
        className={styles.frame}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          if (press.current) {
            press.current = null;
            setPaused(false);
          }
        }}
      >
        <div className={styles.progress}>
          {slides.map((s, i) => (
            <div key={s} className={styles.progressSeg}>
              <div
                key={i === index ? `active-${index}` : s}
                className={`${styles.progressFill} ${
                  i < index || (i === index && current === 'summary')
                    ? styles.progressDone
                    : i === index
                      ? styles.progressActive
                      : ''
                } ${paused ? styles.progressPaused : ''}`}
                style={{ animationDuration: `${SLIDE_MS}ms` }}
                onAnimationEnd={() => go(1)}
              />
            </div>
          ))}
        </div>

        <div className={styles.controls}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setPaused((v) => !v)}
            aria-label={paused ? 'Continuar' : 'Pausar'}
          >
            {paused ? <Play size={18} /> : <Pause size={18} />}
          </button>
          <Link href="/" className={styles.iconBtn} aria-label="Fechar retrospectiva">
            <X size={20} />
          </Link>
        </div>

        <AnimatePresence initial={false}>
          <motion.div
            key={current}
            className={styles.slideWrap}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            {current === 'intro' && <IntroSlide {...common} />}
            {current === 'albums' && <AlbumsSlide {...common} />}
            {current === 'top' && <TopAlbumSlide {...common} />}
            {current === 'artist' && <ArtistSlide {...common} artistPhoto={artistPhoto} />}
            {current === 'friends' && <FriendsSlide {...common} />}
            {current === 'frequency' && <FrequencySlide {...common} />}
            {current === 'summary' && <SummarySlide {...common} onReplay={() => setIndex(0)} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
