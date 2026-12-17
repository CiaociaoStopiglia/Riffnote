// src/app/riffos/RiffosHome.jsx
'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Riffo from '../components/riffo/Riffo';
import RiffoActor from '../components/riffo/RiffoActor';
import RiffoSettings from '../components/riffo/RiffoSettings';
import Suggestion from '../components/riffo/Suggestion';
import { useAuth } from '../context/AuthContext';
import { isProUser } from '../lib/pro';
import { getRiffo, RIFFO_COLORS, RIFFOS, setRiffo, subscribeRiffo } from '../lib/riffos';
import styles from './page.module.css';

const PREVIEW = { shape: 'chiado', color: RIFFOS.chiado.color };
const CENTER = { x: 0.5, y: 1 };

/** A casa dos Riffos: palco, elenco e ajustes. Quem não é PRO só brinca aqui. */
export default function RiffosHome() {
  const { user, loadingUser } = useAuth();
  const isPro = isProUser(user);
  const saved = useSyncExternalStore(subscribeRiffo, getRiffo, () => null);
  const [preview, setPreview] = useState(PREVIEW); // escolha de quem não é PRO
  const stageRef = useRef(null);
  const actorRef = useRef(null);

  const riffo = (isPro && saved) || preview;
  const { name, kind, bio } = RIFFOS[riffo.shape];
  const customColor = !RIFFO_COLORS.includes(riffo.color);

  function update(patch) {
    if (isPro) setRiffo(patch);
    else setPreview({ ...preview, ...patch });
  }

  function choose(shape) {
    if (shape === riffo.shape) return;
    update({ shape, color: RIFFOS[shape].color });
    actorRef.current?.celebrate();
    // No celular o elenco fica abaixo do palco: mostra quem entrou.
    stageRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  return (
    <div className={styles.page}>
      <Link href="/" className={styles.backLink}>
        <ArrowLeft size={16} /> voltar
      </Link>

      <header className={styles.header}>
        <h1 className={styles.title}>
          Riffos <span className={styles.proTag}>PRO</span>
        </h1>
        <p className={styles.sub}>
          Doze criaturas feitas de coisas da música. Escolha uma e ela anda com você pelo Riffnote, guardando e
          achando álbuns.
        </p>
      </header>

      <section ref={stageRef} className={styles.stage} style={{ '--riffo': riffo.color }} aria-label="Palco">
        <span key={riffo.shape} className={styles.bigName} style={{ '--letters': name.length }} aria-hidden="true">
          {name}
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
      </section>

      <div className={styles.about} aria-live="polite">
        <h2 className={styles.name}>{name}</h2>
        <p className={styles.kind}>{kind}</p>
        <p className={styles.bio}>{bio}</p>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>O elenco</h2>
        <div className={styles.cast}>
          {Object.entries(RIFFOS).map(([id, r]) => (
            <button
              key={id}
              type="button"
              aria-pressed={riffo.shape === id}
              className={`${styles.member} ${riffo.shape === id ? styles.memberActive : ''}`}
              onClick={() => choose(id)}
            >
              <span className={styles.portrait}>
                <Riffo shape={id} color={riffo.shape === id ? riffo.color : r.color} />
              </span>
              {r.name}
            </button>
          ))}
        </div>

        <fieldset className={styles.colors} aria-label={`Cor do ${name}`}>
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
      </section>

      <div className={styles.columns}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>No que ele ajuda</h2>
          <dl className={styles.skills}>
            <dt>Guarda álbuns</dt>
            <dd>Em qualquer página, arraste o Riffo até a capa de um álbum e solte. Ele vai pra sua Listenlist.</dd>
            <dt>Acha álbuns</dt>
            <dd>Passe o mouse nele, ou toque, e abra o balão: dá pra buscar sem sair da página.</dd>
            <dt>Escolhe por você</dt>
            <dd>
              Ele olha o que está na sua Listenlist sem nota e sugere o próximo.
              {isPro && (
                <div className={styles.tryIt}>
                  <Suggestion uid={user.uid} />
                </div>
              )}
            </dd>
          </dl>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{isPro ? 'Como ele se comporta' : 'Só pra quem é PRO'}</h2>
          {isPro ? (
            <>
              <RiffoSettings />
              <p className={styles.footnote}>Suas escolhas ficam salvas neste navegador.</p>
            </>
          ) : (
            !loadingUser && (
              <p className={styles.locked}>
                Aqui no palco você pode brincar com todos eles. Pra um Riffo andar com você pelo site e ajudar com os
                álbuns, sua conta precisa ser PRO.
                {!user && (
                  <>
                    {' '}
                    Já é PRO? <Link href="/login">Entre na sua conta</Link>.
                  </>
                )}
              </p>
            )
          )}
        </section>
      </div>
    </div>
  );
}
