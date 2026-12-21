// src/app/riffos/historia/page.jsx
//
// Bastidores dos Riffos: dos esboços em grafite ao código. Página estática,
// com as imagens de public/riffos (svg/ e historia/).
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { RiffoIcon } from 'riffo';
import BackLink from '../../components/BackLink';
import styles from './page.module.css';

export const metadata = {
  title: 'Como nasceram os Riffos — Riffnote',
  description:
    'Dos esboços em grafite ao código: como os doze Riffos foram desenhados, ganharam personalidade e aprenderam a dançar.',
};

const CAST = [
  { id: 'chiado', name: 'Chiado', kind: 'Vinil derretido', note: 'Já nasceu de fone. Os outros só ganham um quando estão ouvindo música.' },
  { id: 'gravao', name: 'Gravão', kind: 'Caixa de som', note: 'Não tem boca: o alto-falante faz esse papel e pulsa sozinho. Pálpebra de bravo.' },
  { id: 'agudinha', name: 'Agudinha', kind: 'Nota altíssima', note: 'A única com cílios. Forma par com o Gravão: o grave e o agudo.' },
  { id: 'palhete', name: 'Palhete', kind: 'Palheta ninja', note: 'Divide com o Gravão a pálpebra de bravo.' },
  { id: 'colo', name: 'Coló', kind: 'Colcheia topetuda', note: 'A nota que carrega balança sozinha.' },
  { id: 'bemolho', name: 'Bemolho', kind: 'Bemol caracol', note: 'Olhar de tédio. Faz par com o Susto: o bemol abaixa meio tom, o sustenido sobe.' },
  { id: 'susto', name: 'Susto', kind: 'Sustenido assustado', note: 'Olhos maiores e pupilas pequenas: o susto está todo na proporção.' },
  { id: 'perai', name: 'Peraí', kind: 'Fermata de um olho só', note: 'O único com um olho só, 1,5 vez maior que o dos outros. Pede pra segurar desde 1987.' },
  { id: 'embolada', name: 'Embolada', kind: 'Fita enrolada', note: 'O contorno do olho lembra a janelinha da fita cassete. A fita dela escapou em 1994.' },
  { id: 'fole', name: 'Fole', kind: 'Sanfona festeira', note: 'Não tem boca, e o fole respira sozinho. Com o gorro de Noel, o chapéu de palha sai.' },
  { id: 'tique', name: 'Tique', kind: 'Metrônomo pontual', note: 'Olhar de tédio e um pêndulo que nunca para.' },
  { id: 'plugo', name: 'Plugo', kind: 'Cabo temperamental', note: 'Tão claro que ganhou contorno nos olhos, pra eles não sumirem no corpo.' },
];

const SKETCHES = [
  { src: '/riffos/historia/esboco-conceitos.webp', alt: 'Folha com os doze Riffos esboçados a lápis sobre uma grade', caption: 'Folha de conceitos' },
  { src: '/riffos/historia/esboco-silhuetas.webp', alt: 'Cabeças dos Riffos desenhadas a grafite num caderno pontilhado', caption: 'Silhuetas e ícones' },
  { src: '/riffos/historia/esboco-expressoes.webp', alt: 'Nove expressões do Tique esboçadas a lápis', caption: 'Estudo de expressões do Tique' },
];

const LAYERS = [
  ['Atrás do corpo', 'topete, antena, concha'],
  ['Corpo', 'a forma principal'],
  ['Pintura', 'o que é desenhado sobre o corpo'],
  ['Por cima', 'chapéu, fone'],
  ['Mãos', 'soltas, pra se mexer à parte'],
];

const BEATS = [0, 1, 2, 3, 4, 5, 6, 7];

const MOODS = ['normal', 'pensativo', 'feliz', 'rindo', 'dormindo', 'tonto', 'surpreso', 'bocejando'];

const SECRETS = [
  ['Mortal', 'Digite "riffo" em qualquer lugar fora de um campo de texto. Com o código Konami (↑↑↓↓←→←→BA), o mortal é duplo.'],
  ['Surpresa do dia', 'O Riffo e a cor do dia saem da data. Por isso, no mesmo dia, todo mundo recebe o mesmo.'],
  ['Fitas que dão a volta', 'As fitas da comemoração são desenhadas duas vezes, uma atrás e outra na frente do corpo.'],
  ['Roupa sob medida', 'Cada Riffo tem a cabeça num lugar diferente, então uma tabela diz onde o gorro encaixa em cada um.'],
  ['Menos movimento', 'Quem ativa "reduzir movimento" no sistema vê os Riffos parados.'],
];

function Section({ index, eyebrow, title, children, className = '' }) {
  return (
    <section className={`${styles.section} ${className}`} aria-labelledby={`s-${index}`}>
      <p className={styles.eyebrow}>
        <span>{String(index).padStart(2, '0')}</span> {eyebrow}
      </p>
      <h2 id={`s-${index}`} className={styles.h2}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Stat({ value, label }) {
  return (
    <div className={styles.stat}>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

export default function RiffosHistoriaPage() {
  return (
    <main className={styles.page}>
      <BackLink fallback="/riffos" className={styles.backLink}>
        <ArrowLeft size={16} /> voltar
      </BackLink>

      <header className={styles.hero}>
        <p className={styles.kicker}>Bastidores</p>
        <h1 className={styles.h1}>Como nasceram os Riffos</h1>
        <p className={styles.lead}>
          Doze criaturas feitas de discos, notas, fitas e instrumentos, que acompanham quem usa o Riffnote. Esta é a
          história de como elas saíram do papel, viraram código e ganharam personalidade.
        </p>
        <ul className={styles.parade} aria-label="Os doze Riffos">
          {CAST.map(({ id, name }, i) => (
            <li key={id} style={{ '--i': i }}>
              <Image src={`/riffos/svg/${id}.svg`} alt={name} width={96} height={96} priority />
            </li>
          ))}
        </ul>
      </header>

      <Section index={1} eyebrow="Origem" title="Do grafite à tela">
        <div className={styles.split}>
          <div className={styles.prose}>
            <p>
              Antes de qualquer linha de código, cada Riffo passou pelo papel. As folhas de estudo em grafite testam três
              coisas: se o personagem é reconhecível só pela silhueta, se ele continua parecendo um objeto da música e
              como ele reage, expressão por expressão.
            </p>
            <p>
              Os traços correm sobre uma grade de construção. É ela que mantém os doze na mesma família: o mesmo
              tamanho de olho, a mesma altura de corpo e o mesmo peso visual, por mais diferentes que sejam as formas.
            </p>
          </div>
          <figure className={styles.sketchMain}>
            <Image src={SKETCHES[0].src} alt={SKETCHES[0].alt} width={1100} height={1375} sizes="(max-width: 900px) 100vw, 500px" />
            <figcaption>{SKETCHES[0].caption}</figcaption>
          </figure>
        </div>
        <div className={styles.sketchPair}>
          {SKETCHES.slice(1).map((s) => (
            <figure key={s.src}>
              <Image src={s.src} alt={s.alt} width={1100} height={1375} sizes="(max-width: 600px) 100vw, 520px" />
              <figcaption>{s.caption}</figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section index={2} eyebrow="Construção" title="Desenhados em código">
        <div className={styles.split}>
          <div className={styles.prose}>
            <p>
              Nenhum Riffo é uma imagem. Cada um é desenhado em código, em SVG, dentro de um quadrado de 100 × 100
              unidades. Por isso eles ficam nítidos em qualquer tamanho, do ícone de 18 pixels no topo do site ao palco
              da casa dos Riffos.
            </p>
            <p>
              Vários corpos saem da mesma receita, o <em>blob</em>: uma elipse um pouco mais cheia nas bochechas. É
              um ajuste pequeno, mas é ele que deixa o personagem gordinho em vez de geométrico.
            </p>
          </div>
          <ol className={styles.layers} aria-label="Camadas de um Riffo, de trás pra frente">
            {LAYERS.map(([name, hint], i) => (
              <li key={name} style={{ '--i': i }}>
                <strong>{name}</strong>
                <span>{hint}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className={styles.cards}>
          <article className={styles.card}>
            <h3>Uma cor, todos os tons</h3>
            <p>
              Escolhida a cor, luz e sombra são calculadas a partir dela. Tons quentes e claros, como amarelo e laranja,
              escurecem puxando pro laranja. Os demais, pro roxo. A sombra nunca fica cinza.
            </p>
          </article>
          <article className={styles.card}>
            <h3>Luz de palco</h3>
            <p>
              Um filete claro na borda esquerda e uma faixa de sombra na direita, feitos com o próprio contorno do corpo
              deslocado. Dá volume sem nenhum degradê.
            </p>
          </article>
          <article className={styles.card}>
            <h3>Contraste garantido</h3>
            <p>
              Riffos muito claros, como o Plugo, ganham um contorno em volta do branco do olho, pra ele não desaparecer
              no corpo.
            </p>
          </article>
        </div>

        <div className={styles.rules}>
          <div>
            <h3>As regras do traço</h3>
            <ul>
              <li>Formas redondas e lisas.</li>
              <li>Cores chapadas.</li>
              <li>Pupila preta e lisa, sem brilho.</li>
            </ul>
            <p>A meta é ser charmoso, não infantil.</p>
          </div>
          <div className={styles.iconBox}>
            <span className={styles.icon}>
              <RiffoIcon size={72} />
            </span>
            <p>O ícone dos Riffos é a silhueta do Chiado, com os olhos vazados.</p>
          </div>
        </div>
      </Section>

      <Section index={3} eyebrow="Elenco" title="Um por um">
        <p className={styles.intro}>
          Cada Riffo tem um detalhe que só ele tem. E alguns foram pensados em dupla.
        </p>
        <ul className={styles.cast}>
          {CAST.map(({ id, name, kind, note }) => (
            <li key={id} className={styles.member}>
              <Image src={`/riffos/svg/${id}.svg`} alt="" width={72} height={72} />
              <div>
                <h3>{name}</h3>
                <p className={styles.kind}>{kind}</p>
                <p>{note}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section index={4} eyebrow="Personalidade" title="Vivos, mesmo parados">
        <div className={styles.stats}>
          <Stat value="4,6 s" label="entre uma piscada e outra" />
          <Stat value="8" label="humores diferentes" />
          <Stat value="45 s" label="parado até dormir (15 s de madrugada)" />
          <Stat value="35%" label="do movimento dos olhos vai pro rosto" />
        </div>
        <div className={styles.split}>
          <div className={styles.prose}>
            <p>
              Os olhos seguem o mouse, e o rosto vai junto, só que bem menos. Essa diferença cria a sensação de
              profundidade, como se a cabeça fosse redonda de verdade.
            </p>
            <p>
              Eles também reagem ao que você faz. De manhã, chegam se espreguiçando. Enquanto você escreve uma resenha,
              ficam pensativos. Se a página rola rápido, se agacham e se seguram.
            </p>
            <p>
              E cada um tem três falas próprias pra quando leva cócegas. O Tique reclama &ldquo;fora do tempo!&rdquo;. O
              Fole pede &ldquo;sem ar, sem ar!&rdquo;.
            </p>
          </div>
          <ul className={styles.moods} aria-label="Os oito humores">
            {MOODS.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      </Section>

      <Section index={5} eyebrow="Física" title="Pode jogar longe">
        <div className={styles.stats}>
          <Stat value="72%" label="da velocidade mantida a cada batida na borda" />
          <Stat value="4" label="batidas pra ficar tonto" />
        </div>
        <div className={styles.prose}>
          <p>
            Dá pra arremessar qualquer Riffo pela tela. Ele quica nas bordas e, depois de girar no ar, sempre termina de
            pé, na volta completa mais próxima. Bateu demais ou foi chacoalhado, fica tonto, com cada olho girando pra
            um lado.
          </p>
          <p>
            A sombra fica no chão enquanto ele flutua e some quando ele está no ar. E ele só usa processamento enquanto
            se mexe: parado, toda a animação fica por conta do navegador, sem cálculo nenhum.
          </p>
        </div>
      </Section>

      <Section index={6} eyebrow="Música" title="Dançam no tempo certo" className={styles.music}>
        <div className={styles.prose}>
          <p>
            Quando uma prévia está tocando, o Riffo ouve, descobre o BPM sozinho e dança no tempo. Os passos mudam com o
            andamento: nas lentas ele balança, nas rápidas bate cabeça. A cada oito batidas, troca de passo.
          </p>
        </div>
        <div className={styles.beat} aria-hidden="true">
          {BEATS.map((b) => (
            <span key={b} style={{ '--i': b }} />
          ))}
        </div>
      </Section>

      <Section index={7} eyebrow="Segredos" title="Pra quem presta atenção">
        <ul className={styles.secrets}>
          {SECRETS.map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <section className={styles.credit} aria-label="Quem criou">
        <Image src="/riffos/historia/designer.webp" alt="João P. R. Stopiglia" width={140} height={140} />
        <div>
          <p className={styles.kicker}>Criação e design</p>
          <h2 className={styles.creditName}>João P. R. Stopiglia</h2>
          <p>Designer dos Riffos, do primeiro traço a lápis ao último ajuste de código.</p>
          <a href="https://www.instagram.com/joao_stopiglia/" target="_blank" rel="noopener noreferrer">
            @joao_stopiglia <ArrowUpRight size={14} />
          </a>
        </div>
      </section>

      <footer className={styles.end}>
        <Link href="/riffos" className={styles.cta}>
          Conhecer os Riffos
        </Link>
      </footer>
    </main>
  );
}
