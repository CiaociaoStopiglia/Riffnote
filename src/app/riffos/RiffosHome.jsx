// src/app/riffos/RiffosHome.jsx
'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeft, Hand, Search, Sparkles } from 'lucide-react';
import Riffo from '../components/riffo/Riffo';
import RiffoActor from '../components/riffo/RiffoActor';
import RiffoSettings from '../components/riffo/RiffoSettings';
import Suggestion from '../components/riffo/Suggestion';
import { useAuth } from '../context/AuthContext';
import { isProUser } from '../lib/pro';
import {
  activeRiffo,
  getRiffo,
  NICK_MAX,
  RIFFO_COLORS,
  RIFFO_SIZES,
  RIFFOS,
  riffoName,
  setRiffo,
  subscribeRiffo,
} from '../lib/riffos';
import styles from './page.module.css';

const PREVIEW = { shape: 'chiado', color: RIFFOS.chiado.color, nick: '' };
const CENTER = { x: 0.5, y: 1 };

const SKILLS = [
  { icon: Hand, title: 'Guarda álbuns', text: 'Arraste o Riffo até a capa de um álbum e solte: vai pra sua Listenlist.' },
  { icon: Search, title: 'Acha álbuns', text: 'Toque no balão dele pra buscar sem sair da página.' },
  { icon: Sparkles, title: 'Escolhe por você', text: 'Sugere o próximo da sua Listenlist que ainda não tem nota.' },
];

/** A casa dos Riffos: palco, elenco e ajustes. Quem não é PRO só brinca aqui. */
export default function RiffosHome() {
  const { user, loadingUser } = useAuth();
  const isPro = isProUser(user);
  const saved = useSyncExternalStore(subscribeRiffo, getRiffo, () => null);
  const [preview, setPreview] = useState(PREVIEW); // escolha de quem não é PRO
  const stageRef = useRef(null);
  const actorRef = useRef(null);

  const mine = isPro && saved;
  const riffo = mine ? activeRiffo(saved) : preview;
  const { name, kind, bio } = RIFFOS[riffo.shape];
  const shown = riffoName(riffo);
  const customColor = !RIFFO_COLORS.includes(riffo.color);

  // Escolher à mão desliga a surpresa do dia.
  function update(patch) {
    if (isPro) setRiffo({ ...patch, daily: false });
    else setPreview({ ...preview, ...patch });
  }

  function choose(shape) {
    if (shape === riffo.shape && !mine?.daily) return;
    update({ shape, color: RIFFOS[shape].color });
    actorRef.current?.celebrate();
    // No celular o elenco fica abaixo do palco: mostra quem entrou.
    stageRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function toggleWalk() {
    const visible = !saved.visible;
    setRiffo({ visible });
    actorRef.current?.say(visible ? 'bora passear!' : 'fico em casa', { always: true });
    if (visible) actorRef.current?.celebrate();
  }

  function saveNick(value) {
    if (value.trim() === (saved?.nick ?? '')) return;
    setRiffo({ nick: value });
    actorRef.current?.say(value.trim() ? `agora sou ${value.trim()}!` : `voltei a ser ${name}`, { always: true });
  }

  return (
    <div className={styles.page}>
      <Link href="/" className={styles.backLink}>
        <ArrowLeft size={16} /> voltar
      </Link>

      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>
            Riffos <span className={styles.proTag}>PRO</span>
          </h1>
          <p className={styles.sub}>Criaturas feitas de música que andam com você pelo Riffnote.</p>
        </div>

        {mine && (
          <button
            type="button"
            role="switch"
            aria-checked={saved.visible}
            className={`${styles.walk} ${saved.visible ? styles.walkOn : ''}`}
            onClick={toggleWalk}
          >
            <span className={styles.walkDot} aria-hidden="true" />
            <span>
              <strong>{saved.visible ? `${shown} passeia com você` : `${shown} está em casa`}</strong>
              <small>{saved.visible ? 'Clique pra deixar em casa' : 'Clique pra chamar de volta'}</small>
            </span>
          </button>
        )}
      </header>

      <div className={styles.hero}>
        <section ref={stageRef} className={styles.stage} style={{ '--riffo': riffo.color }} aria-label="Palco">
          <span key={shown} className={styles.bigName} style={{ '--letters': shown.length }} aria-hidden="true">
            {shown}
          </span>
          <RiffoActor
            key={loadingUser ? 'loading' : 'ready'}
            shape={riffo.shape}
            color={riffo.color}
            start={CENTER}
            areaRef={stageRef}
            gravity={2400}
            apiRef={actorRef}
            className={styles.actor}
          />
          {mine?.daily && <span className={styles.dailyTag}>Surpresa do dia</span>}
        </section>

        <aside className={styles.panel} aria-live="polite">
          <p className={styles.kind}>{kind}</p>
          <h2 className={styles.name}>
            {shown}
            {riffo.nick && <span className={styles.realName}>{name}</span>}
          </h2>
          <p className={styles.bio}>{bio}</p>

          <div className={styles.field}>
            <span className={styles.fieldLabel}>Cor</span>
            <fieldset className={styles.colors} aria-label={`Cor do ${shown}`}>
              {RIFFO_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Cor ${color}`}
                  aria-pressed={riffo.color === color}
                  className={`${styles.color} ${riffo.color === color ? styles.colorActive : ''}`}
                  style={{ background: color }}
                  onClick={() => update({ color })}
                />
              ))}
              <label
                htmlFor="riffo-color"
                className={`${styles.color} ${styles.rainbow} ${customColor ? styles.colorActive : ''}`}
                title="Outra cor"
              >
                <input
                  id="riffo-color"
                  type="color"
                  aria-label="Outra cor"
                  value={riffo.color}
                  onChange={(e) => update({ color: e.target.value })}
                />
              </label>
            </fieldset>
          </div>

          {mine && (
            <>
              <label className={styles.field} htmlFor="riffo-nick">
                <span className={styles.fieldLabel}>Apelido</span>
                <input
                  key={saved.nick}
                  id="riffo-nick"
                  className={styles.nick}
                  defaultValue={saved.nick}
                  maxLength={NICK_MAX}
                  placeholder={name}
                  autoComplete="off"
                  onBlur={(e) => saveNick(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                />
              </label>

              <div className={styles.field}>
                <span className={styles.fieldLabel}>Tamanho pelo site</span>
                <fieldset className={styles.sizes} aria-label="Tamanho pelo site">
                  {Object.entries(RIFFO_SIZES).map(([id, { label }]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={saved.size === id}
                      className={saved.size === id ? styles.sizeActive : ''}
                      onClick={() => setRiffo({ size: id })}
                    >
                      {label}
                    </button>
                  ))}
                </fieldset>
              </div>

              {saved.saves > 0 && (
                <p className={styles.stat}>
                  <strong>{saved.saves}</strong> {saved.saves === 1 ? 'álbum guardado' : 'álbuns guardados'} pelos Riffos
                </p>
              )}
            </>
          )}
        </aside>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Escolha o seu</h2>
        <div className={styles.cast}>
          {Object.entries(RIFFOS).map(([id, r]) => (
            <button
              key={id}
              type="button"
              aria-pressed={riffo.shape === id}
              className={`${styles.member} ${riffo.shape === id ? styles.memberActive : ''}`}
              onClick={() => choose(id)}
              title={r.kind}
            >
              <span className={styles.portrait}>
                <Riffo shape={id} color={riffo.shape === id ? riffo.color : r.color} />
              </span>
              {r.name}
            </button>
          ))}
        </div>
      </section>

      {isPro ? (
        <div className={styles.columns}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>O que ele faz</h2>
            <ul className={styles.skills}>
              {SKILLS.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <span className={styles.skillIcon}>
                    <Icon size={16} />
                  </span>
                  <span>
                    <strong>{title}</strong>
                    {text}
                  </span>
                </li>
              ))}
            </ul>
            <div className={styles.tryIt}>
              <Suggestion uid={user.uid} />
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Ajustes</h2>
            <RiffoSettings skip="visible" />
            <p className={styles.footnote}>
              Atalho: <kbd>Shift</kbd> + <kbd>R</kbd> em qualquer página manda pra casa ou chama de volta. Tudo fica
              salvo neste navegador.
            </p>
          </section>
        </div>
      ) : (
        !loadingUser && (
          <section className={`${styles.section} ${styles.locked}`}>
            <h2 className={styles.sectionTitle}>Só pra quem é PRO</h2>
            <p>
              Aqui você pode brincar com todos eles. Pra um Riffo andar com você pelo site, guardar e achar álbuns,
              sua conta precisa ser PRO.
              {!user && (
                <>
                  {' '}
                  Já é PRO? <Link href="/login">Entre na sua conta</Link>.
                </>
              )}
            </p>
          </section>
        )
      )}
    </div>
  );
}
