// src/app/regras/page.jsx
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import BackLink from '../components/BackLink';
import { MIN_AGE } from '../lib/age';
import styles from './page.module.css';

export const metadata = {
  title: 'Regras da Comunidade — Riffnote',
  description: 'O que pode e o que não pode no Riffnote, e o que acontece com quem quebra as regras.',
};

const CONTACT = 'contato@riffnote.com.br';

// A numeração é contínua entre as seções (dá pra citar "regra 12"), então
// regra nova entra no fim da seção dela e as seguintes se ajustam sozinhas.
const SECTIONS = [
  {
    id: 'pessoas',
    title: 'Respeite as pessoas',
    intro: 'Discordar de uma nota faz parte. Atacar quem deu a nota, não.',
    rules: [
      ['Não assedie ninguém.', 'Vale pra xingamento, perseguição, humilhação, investida sexual indesejada e pra juntar gente contra alguém. Se a pessoa pediu pra parar, pare.'],
      ['Não ameace.', 'Nenhuma ameaça de violência ou dano é aceita: direta, indireta ou "de brincadeira".'],
      ['Não publique discurso de ódio.', 'É proibido atacar ou inferiorizar alguém por raça, cor, etnia, origem, religião, gênero, identidade de gênero, orientação sexual, deficiência, idade ou doença. Isso inclui símbolos de ódio e a negação de genocídios.'],
      ['Não exponha dados de outras pessoas.', 'Nome completo, endereço, telefone, documento, local de trabalho, foto íntima ou conversa privada só com autorização de quem aparece.'],
      ['Não promova violência nem extremismo.', 'É proibido apoiar, divulgar ou recrutar pra grupos violentos, e também comemorar ataques ou os seus autores.'],
      ['Não incentive suicídio, automutilação ou transtornos alimentares.', 'Falar de um disco que trata desses temas pode. Incentivar, ensinar ou romantizar não pode. Se você precisa conversar, o CVV atende de graça, 24 horas, no telefone 188.'],
    ],
  },
  {
    id: 'menores',
    title: 'Proteja crianças e adolescentes',
    intro: 'Aqui não existe aviso nem segunda chance.',
    rules: [
      ['Tolerância zero com exploração sexual de menores.', 'Qualquer conteúdo que sexualize menores de 18 anos, inclusive desenho, montagem ou imagem feita por IA, leva a banimento permanente e denúncia às autoridades.'],
      ['Não aborde menores com intenção sexual.', 'Também é proibido pedir fotos, contato privado ou encontro a um menor com esse objetivo.'],
      [`Você precisa ter ${MIN_AGE} anos ou mais.`, `Contas de menores de ${MIN_AGE} anos são excluídas. Quem tem menos de 18 deve usar o site com o conhecimento dos responsáveis.`],
    ],
  },
  {
    id: 'conteudo',
    title: 'Cuide do que você publica',
    intro: 'Vale pra resenhas, comentários, listas, tier lists, perguntas, nome, @usuário, bio, foto e capa do perfil.',
    rules: [
      ['Nada de conteúdo sexual explícito.', 'Pornografia e nudez são proibidas em qualquer parte do site. Divulgar imagem íntima de alguém sem consentimento dá banimento permanente.'],
      ['Nada de violência gráfica.', 'Sangue, mutilação e crueldade contra animais ficam de fora. Capas oficiais de álbum que aparecem no catálogo são a exceção.'],
      ['Não publique pirataria.', 'Links pra baixar ou ouvir música de forma ilegal, vazamentos e material que viola direitos autorais são removidos.'],
      ['Escreva suas próprias resenhas.', 'Não copie texto de outra pessoa ou de um site como se fosse seu. Pra citar, diga de quem é.'],
      ['Não espalhe mentiras que causam dano.', 'Informação falsa que coloca pessoas em risco, ou acusação grave sem prova contra artistas ou usuários, será removida.'],
    ],
  },
  {
    id: 'jogo-limpo',
    title: 'Jogue limpo',
    intro: 'As notas só valem alguma coisa se vierem de gente de verdade.',
    rules: [
      ['Não manipule notas.', 'É proibido combinar avaliações em massa pra subir ou derrubar um álbum, e também vender, comprar ou trocar notas, curtidas e seguidores.'],
      ['Uma pessoa por trás de cada conta.', 'Contas automáticas, contas falsas pra inflar números e contas criadas pra burlar uma punição são banidas.'],
      ['Não se passe por outra pessoa.', 'Nem artista, nem gravadora, nem outro usuário, nem a equipe do Riffnote. Perfil de fã pode, desde que diga isso claramente.'],
      ['Não faça spam.', 'Comentário repetido, propaganda não pedida, corrente e link de divulgação em sequência contam como spam. Divulgar sua própria música de vez em quando, no contexto certo, pode.'],
      ['Não aplique golpes.', 'Phishing, sorteio falso, pedido de senha ou de dinheiro e qualquer tipo de fraude dão banimento permanente.'],
      ['Não venda nem empreste contas.', 'Isso vale pra contas, @usuários e selos do perfil.'],
    ],
  },
  {
    id: 'seguranca',
    title: 'Não ataque o site',
    intro: 'Bots e ataques já tiraram o Riffnote do ar. Por isso esta parte é a mais rígida.',
    rules: [
      ['Nada de bots ou acesso automatizado.', 'Robôs, scripts, scraping e coleta de dados em massa são proibidos sem autorização por escrito. Buscadores que respeitam o nosso robots.txt podem indexar o site.'],
      ['Não sobrecarregue o serviço.', 'Ataques de negação de serviço (DoS/DDoS), tráfego falso e disparos de requisições dão bloqueio imediato.'],
      ['Não tente invadir.', 'É proibido acessar a conta ou os dados de outra pessoa, testar senhas em massa, enviar arquivo malicioso ou explorar falhas.'],
      ['Não burle proteções.', 'Isso inclui contornar limites de acesso, bloqueios, verificações e recursos PRO.'],
      ['Achou uma falha? Conte pra gente.', 'Escreva pra contato@riffnote.com.br antes de divulgar. Não acesse dados de outras pessoas nem derrube o site pra provar que a falha existe.'],
    ],
  },
  {
    id: 'lei',
    title: 'Cumpra a lei',
    rules: [
      ['Não use o Riffnote pra nada ilegal.', 'Isso inclui vender drogas, armas, documentos falsos ou produtos roubados, divulgar aposta ilegal e organizar qualquer crime.'],
      ['Não abuse das denúncias.', 'Denúncia falsa, ou em massa pra derrubar alguém, também é punida.'],
    ],
  },
];

let counter = 0;
const NUMBERED = SECTIONS.map((section) => ({
  ...section,
  rules: section.rules.map(([title, text]) => {
    counter += 1;
    return { number: counter, title, text };
  }),
}));

const PENALTIES = [
  ['Leve', 'Spam isolado, linguagem agressiva, conteúdo fora do lugar.', 'Remoção do conteúdo e aviso.'],
  ['Grave', 'Assédio, manipulação de notas, se passar por alguém, repetir uma falta leve.', 'Suspensão da conta.'],
  ['Gravíssima', 'Exploração de menores, ameaça, discurso de ódio, golpe, ataque ao site.', 'Banimento permanente, sem aviso. Se houver crime, denúncia às autoridades.'],
];

export default function RulesPage() {
  return (
    <div className={styles.page}>
      <main className={styles.container}>
        <BackLink fallback="/" className={styles.backLink}>
          <ArrowLeft size={16} /> voltar
        </BackLink>

        <h1 className={styles.title}>Regras da Comunidade</h1>
        <p className={styles.updated}>Em vigor desde 17 de dezembro de 2026.</p>

        <p className={styles.lead}>
          O Riffnote é um lugar pra guardar e conversar sobre música. Estas regras valem pra todo
          mundo, em todas as partes do site, com ou sem conta. Ao usar o Riffnote, você concorda
          com elas e com a <Link href="/privacidade">Política de Privacidade</Link>.
        </p>

        <nav className={styles.toc} aria-label="Seções das regras">
          {NUMBERED.map((s) => (
            <a key={s.id} href={`#${s.id}`}>
              {s.title}
            </a>
          ))}
          <a href="#punicoes">O que acontece com quem quebra as regras</a>
          <a href="#denunciar">Como denunciar</a>
        </nav>

        {NUMBERED.map((section) => (
          <section key={section.id} id={section.id} className={styles.section}>
            <h2>{section.title}</h2>
            {section.intro && <p>{section.intro}</p>}
            <ol className={styles.rules} start={section.rules[0].number}>
              {section.rules.map((rule) => (
                <li key={rule.number} id={`regra-${rule.number}`}>
                  <span className={styles.number} aria-hidden="true">
                    {rule.number}
                  </span>
                  <div>
                    <h3>{rule.title}</h3>
                    <p>{rule.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}

        <section id="punicoes" className={styles.section}>
          <h2>O que acontece com quem quebra as regras</h2>
          <p>A punição depende da gravidade, da intenção e do histórico da conta.</p>
          <dl className={styles.penalties}>
            {PENALTIES.map(([level, examples, result]) => (
              <div key={level}>
                <dt>{level}</dt>
                <dd>
                  {examples} <strong>{result}</strong>
                </dd>
              </div>
            ))}
          </dl>
          <p>
            Podemos agir também em casos que não estão escritos aqui, quando a conduta
            claramente prejudica as pessoas ou o site. Criar outra conta pra fugir de uma punição
            leva ao banimento de todas elas.
          </p>
          <p>
            Acha que erramos? Escreva pra <a href={`mailto:${CONTACT}`}>{CONTACT}</a> com o seu
            @usuário e explique o caso. A gente revisa.
          </p>
        </section>

        <section id="denunciar" className={styles.section}>
          <h2>Como denunciar</h2>
          <p>
            Mande um e-mail pra{' '}
            <a href={`mailto:${CONTACT}?subject=${encodeURIComponent('Denúncia')}`}>{CONTACT}</a> com o
            link da página, o @usuário de quem publicou e, se der, um print. Não contamos pra
            pessoa denunciada quem fez a denúncia.
          </p>
          <p>
            Não faça justiça por conta própria: expor ou atacar quem quebrou uma regra também
            quebra as regras. Em caso de perigo imediato, ligue 190. Violações de direitos humanos,
            inclusive contra crianças e adolescentes, podem ser denunciadas no Disque 100.
          </p>
        </section>

        <section id="mudancas" className={styles.section}>
          <h2>Mudanças nestas regras</h2>
          <p>
            Podemos atualizar esta página. A data no topo mostra a versão em vigor, e mudanças
            importantes serão avisadas no próprio site.
          </p>
        </section>
      </main>
    </div>
  );
}
