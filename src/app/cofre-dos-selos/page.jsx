// src/app/cofre-dos-selos/page.jsx
//
// Página secreta: não tem link em lugar nenhum e fica fora dos buscadores.
// Explica o que cada selo significa e como conseguir.
import { BadgeIcon } from '../components/profile/BadgeIcons';
import { BADGES } from '../lib/badges';
import styles from './page.module.css';

export const metadata = {
  title: 'Cofre dos Selos',
  robots: { index: false, follow: false, nocache: true },
};

const HOW = {
  'primeira-prensagem':
    'Só quem criou a conta antes do lançamento do PRO leva. Essa porta já fechou: nunca mais será dado.',
  'edicao-numerada':
    'Seja um dos 100 primeiros assinantes PRO. O selo carrega o seu número de entrada, de #001 a #100.',
  'caca-bugs-ouro':
    'Encontre e reporte uma falha séria no site. Errinho de texto não conta.',
  colaborador:
    'Ajude a construir o RiffNote: correções no catálogo, tradução ou moderação.',
  insonia: 'Publique uma resenha entre 3h e 5h da manhã.',
  'do-contra': 'Dê a nota mínima para o álbum nº 1 do chart.',
  'disco-riscado': 'Registre o mesmo álbum 50 vezes no diário.',
};

function Group({ title, items }) {
  return (
    <section className={styles.group}>
      <h2>{title}</h2>
      <ul className={styles.list}>
        {items.map((b) => (
          <li key={b.id} className={styles.item}>
            <div className={styles.icon}>
              <BadgeIcon id={b.id} size={56} />
            </div>
            <div>
              <h3>{b.name}</h3>
              <p className={styles.meaning}>{b.description}</p>
              <p className={styles.how}>
                <strong>Como conseguir:</strong> {HOW[b.id]}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function CofreDosSelos() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>Cofre dos Selos</h1>
        <p>Você achou o que ninguém te mostrou. Não conta pra ninguém.</p>
      </header>
      <Group title="Difíceis" items={BADGES.filter((b) => !b.secret)} />
      <Group title="Secretos" items={BADGES.filter((b) => b.secret)} />
    </main>
  );
}
