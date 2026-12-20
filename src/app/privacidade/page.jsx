// src/app/privacidade/page.jsx
import Link from 'next/link';
import BackLink from '../components/BackLink';
import { ArrowLeft } from 'lucide-react';
import StatsToggle from '../components/StatsToggle';
import { MIN_AGE } from '../lib/age';
import { FACEBOOK_ENABLED } from '../lib/socialLogin';
import styles from './page.module.css';

export const metadata = {
  title: 'Política de Privacidade — Riffnote',
  description: 'Como o Riffnote coleta, usa e protege seus dados pessoais.',
};

const CONTACT = 'contato@riffnote.com.br';

// Nome de quem responde pelo site (pessoa ou empresa). A LGPD pede que ele
// apareça aqui (art. 9º, III). Vazio = a frase sai sem o nome.
const CONTROLLER_NAME = '';

const PURPOSES = [
  [
    'Criar sua conta, mostrar seu perfil e guardar o que você avalia e escreve',
    'Dados de conta, de perfil, conteúdo e relações sociais',
    'Execução do contrato com você (art. 7º, V)',
  ],
  [
    'Montar sua retrospectiva e seu Raio-X',
    'Suas avaliações e os dias em que você abriu o site',
    'Execução do contrato com você (art. 7º, V)',
  ],
  [
    'Barrar bots, golpes e ataques',
    'Endereço IP e dados técnicos do acesso',
    'Legítimo interesse em manter o site seguro (art. 7º, IX)',
  ],
  [
    'Entender como o site é usado',
    'Dados de uso, sem o seu nome',
    'Legítimo interesse em melhorar o site (art. 7º, IX). Você pode desligar na seção 8',
  ],
  ['Ler suas músicas recentes do Last.fm', 'Seu usuário do Last.fm', 'Seu consentimento, ao conectar (art. 7º, I)'],
];

export default function PrivacyPage() {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <BackLink fallback="/" className={styles.backLink}>
          <ArrowLeft size={16} /> voltar
        </BackLink>

        <h1 className={styles.title}>Política de Privacidade</h1>
        <p className={styles.updated}>Última atualização: 17 de dezembro de 2026.</p>

        <p>
          Esta política explica quais dados o Riffnote coleta, pra que usamos, com quem
          compartilhamos e quais direitos você tem sobre eles, conforme a Lei Geral de Proteção
          de Dados (LGPD — Lei nº 13.709/2018).
        </p>

        <h2>1. Quem é responsável pelos seus dados</h2>
        <p>
          O Riffnote é operado de forma independente{CONTROLLER_NAME && ` por ${CONTROLLER_NAME}`}. É
          quem opera o site que decide como os dados são usados (o "controlador", na LGPD). Pra
          qualquer assunto de privacidade, escreva pra <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
        </p>

        <h2>2. Quais dados coletamos</h2>
        <ul>
          <li>
            <strong>Dados de conta:</strong> nome, e-mail e foto de perfil, vindos do seu cadastro
            (e-mail/senha ou login com Google{FACEBOOK_ENABLED && ' ou Facebook'}).{' '}
            {FACEBOOK_ENABLED && 'Do Facebook usamos só nome e e-mail, sem a foto.'}
          </li>
          <li>
            <strong>Dados de perfil que você escolhe preencher:</strong> @usuário, pronomes,
            localização, gênero musical favorito, bio, banner, links de redes sociais e aparência do
            perfil.
          </li>
          <li>
            <strong>Conteúdo que você cria:</strong> notas, resenhas, tags, listas, tier lists,
            favoritos, comentários, perguntas, respostas, curtidas e reações.
          </li>
          <li>
            <strong>Relações sociais:</strong> quem você segue e quem te segue.
          </li>
          <li>
            <strong>Dias de visita:</strong> com a conta aberta, guardamos em quais dias você entrou,
            pra mostrar sua frequência na retrospectiva.
          </li>
          <li>
            <strong>Dados de uso:</strong> por navegador, guardamos a última página visitada, o tipo
            de aparelho, navegador e sistema, o idioma e o horário da última visita. Eles ficam
            ligados a um código aleatório, sem seu nome nem sua conta. Também somamos totais por dia,
            como páginas vistas e sites de origem. Não usamos Google Analytics, Meta Pixel nem outro
            rastreador de terceiros.
          </li>
          <li>
            <strong>Endereço IP:</strong> usado pra barrar bots e ataques, limitando quantos pedidos
            cada conexão faz por minuto. Essa contagem é temporária e não é ligada ao seu perfil.
          </li>
          <li>
            <strong>Last.fm (opcional):</strong> se você conectar sua conta, guardamos seu usuário e
            lemos as músicas que você ouviu recentemente pra sugerir avaliações.
          </li>
        </ul>
        <p>
          <strong>Data de nascimento:</strong> pedimos só pra conferir a idade mínima. A conta é feita
          no seu navegador e a data não é enviada nem guardada; registramos apenas que a idade foi
          confirmada.
        </p>

        <h2>3. O que outras pessoas veem</h2>
        <p>
          O Riffnote é uma rede social: seu nome, foto, @usuário, perfil, avaliações, resenhas,
          listas, comentários e quem você segue podem ser vistos por outras pessoas. Seu e-mail, seus
          dias de visita, suas notificações e suas listas privadas não aparecem no site pra mais
          ninguém.
        </p>

        <h2>4. Para que usamos e com qual base legal</h2>
        <ul>
          {PURPOSES.map(([purpose, data, basis]) => (
            <li key={purpose}>
              <strong>{purpose}.</strong> {data}. Base legal: {basis}.
            </li>
          ))}
        </ul>
        <p>Não vendemos seus dados e não usamos eles pra publicidade.</p>

        <h2>5. Com quem compartilhamos</h2>
        <p>Estas empresas tratam dados pra gente, só pra o site funcionar:</p>
        <ul>
          <li>
            <strong>Firebase (Google):</strong> login e banco de dados.
          </li>
          <li>
            <strong>Vercel:</strong> entrega as páginas e bloqueia ataques. Recebe o endereço IP e os
            dados técnicos de cada acesso.
          </li>
          <li>
            <strong>Cloudinary:</strong> guarda as fotos de perfil e os banners que você envia.
          </li>
        </ul>
        <p>E estas recebem dados quando você usa certas partes do site:</p>
        <ul>
          <li>
            <strong>Apple, Deezer, Discogs e Last.fm:</strong> recebem, pelo nosso servidor, o que você
            busca, sem seu nome. Já as capas de álbum, as fotos de artistas e as prévias de música
            carregam direto dos servidores de imagem e áudio delas, que assim recebem seu endereço IP.
          </li>
          <li>
            <strong>Sites de notícias:</strong> as imagens da página Notícias vêm direto do site de
            origem, que também recebe seu endereço IP.
          </li>
          <li>
            <strong>Google{FACEBOOK_ENABLED && ' e Facebook (Meta)'}:</strong> se você entra com a conta de lá, a
            empresa sabe que você usou o Riffnote.
          </li>
        </ul>
        <p>
          Também podemos entregar dados a autoridades quando a lei ou uma ordem judicial obrigar.
        </p>

        <h2>6. Dados fora do Brasil</h2>
        <p>
          Essas empresas são estrangeiras e podem guardar ou processar dados em outros países, como os
          Estados Unidos. Essa transferência é necessária pra oferecer o serviço que você contratou ao
          criar a conta (art. 33, IX, da LGPD).
        </p>

        <h2>7. Por quanto tempo guardamos</h2>
        <ul>
          <li>
            <strong>Conta, perfil, conteúdo e dias de visita:</strong> enquanto sua conta existir. Ao
            excluir a conta, apagamos seu perfil, fotos, avaliações, resenhas, listas, tier lists,
            comentários, perguntas, respostas e relações de seguir de forma permanente.
          </li>
          <li>
            <strong>Dados de uso por navegador:</strong> até 12 meses depois da última visita.
          </li>
          <li>
            <strong>Totais somados com os de outras pessoas</strong> (média de um álbum, páginas vistas
            por dia): sem prazo, porque não identificam ninguém.
          </li>
        </ul>

        <h2>8. Estatísticas e armazenamento no navegador</h2>
        <p>
          Usamos o armazenamento local do navegador pra manter você conectado, lembrar o tema
          claro/escuro e o seu Riffo, lembrar que sua idade foi confirmada, guardar os últimos artistas que
          você abriu e o código aleatório das estatísticas. Não usamos cookies de publicidade. Você pode desligar as estatísticas aqui,
          mesmo sem ter conta:
        </p>
        <StatsToggle />

        <h2>9. Seus direitos</h2>
        <ul>
          <li>
            <strong>Acesso e cópia dos dados:</strong> baixe tudo, de graça, em{' '}
            <Link href="/configuracoes">Configurações → Conta → Baixar meus dados</Link>.
          </li>
          <li>
            <strong>Correção:</strong> edite em <Link href="/configuracoes">Configurações</Link> e no{' '}
            <Link href="/profile">seu perfil</Link>.
          </li>
          <li>
            <strong>Exclusão:</strong> em{' '}
            <Link href="/configuracoes">Configurações → Conta → Excluir conta</Link>.
          </li>
          <li>
            <strong>Retirar o consentimento:</strong> desconecte o Last.fm quando quiser na{' '}
            <Link href="/lastfm">página do Last.fm</Link>.
          </li>
          <li>
            <strong>Oposição:</strong> desligue as estatísticas na seção 8 ou escreva pra gente.
          </li>
          <li>
            <strong>Outros pedidos:</strong> você pode perguntar se tratamos dados seus, com quem foram
            compartilhados ou pedir qualquer um dos itens acima por e-mail, em{' '}
            <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. Respondemos em até 15 dias.
          </li>
        </ul>
        <p>
          Se achar que não resolvemos, você pode reclamar à Autoridade Nacional de Proteção de Dados
          (ANPD), em <a href="https://www.gov.br/anpd">gov.br/anpd</a>.
        </p>

        <h2>10. Segurança</h2>
        <p>
          O login é feito pelo Firebase Authentication, e regras no banco restringem quem pode ler e
          alterar cada dado. Nenhum sistema é 100% seguro: se houver um incidente que possa causar
          risco ou dano relevante a você, avisaremos você e a ANPD.
        </p>

        <h2>11. Crianças e adolescentes</h2>
        <p>
          É preciso ter {MIN_AGE} anos ou mais pra usar o Riffnote. Não criamos a conta de quem informa
          idade menor e, se descobrirmos uma, ela é excluída. Quem tem menos de 18 anos deve usar o
          site com o conhecimento dos responsáveis, que podem pedir acesso ou exclusão dos dados pelo
          nosso e-mail.
        </p>

        <h2>12. Mudanças nesta política</h2>
        <p>
          Podemos atualizar esta política de tempos em tempos. Mudanças relevantes serão
          avisadas no próprio site.
        </p>
      </div>
    </div>
  );
}
