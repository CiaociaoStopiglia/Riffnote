// src/app/privacidade/page.jsx
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import styles from './page.module.css';

export const metadata = {
  title: 'Política de Privacidade — Riffnote',
  description: 'Como o Riffnote coleta, usa e protege seus dados pessoais.',
};

export default function PrivacyPage() {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <Link href="/" className={styles.backLink}>
          <ArrowLeft size={16} /> voltar
        </Link>

        <h1 className={styles.title}>Política de Privacidade</h1>
        <p className={styles.updated}>Última atualização: dezembro de 2026.</p>

        <p>
          Esta política explica quais dados o Riffnote coleta, pra que usamos, com quem
          compartilhamos e quais direitos você tem sobre eles, conforme a Lei Geral de Proteção
          de Dados (LGPD — Lei nº 13.709/2018).
        </p>

        <h2>1. Quem é responsável pelos seus dados</h2>
        <p>
          O Riffnote é operado de forma independente. Dúvidas, pedidos de acesso ou exclusão de
          dados podem ser enviados pro e-mail{' '}
          <a href="mailto:contato@riffnote.com.br">contato@riffnote.com.br</a>.
        </p>

        <h2>2. Quais dados coletamos</h2>
        <ul>
          <li>
            <strong>Dados de conta:</strong> nome, e-mail e foto de perfil, vindos do seu cadastro
            (e-mail/senha ou login com Google).
          </li>
          <li>
            <strong>Dados de perfil que você escolhe preencher:</strong> @usuário, pronomes,
            localização, gênero favorito, bio, links de redes sociais, tema do card e do fundo do
            perfil.
          </li>
          <li>
            <strong>Conteúdo que você cria:</strong> notas, resenhas, tags, listas, favoritos,
            curtidas e reações em resenhas de outras pessoas.
          </li>
          <li>
            <strong>Relações sociais:</strong> quem você segue e quem te segue.
          </li>
          <li>
            <strong>Dados de uso do site:</strong> guardamos, por navegador, a última página
            visitada, tipo de dispositivo/navegador/sistema, idioma e o site de onde você veio,
            pra entender como o site é usado. Isso é feito só por nós — não usamos Google
            Analytics, Meta Pixel nem outro rastreador de terceiros.
          </li>
          <li>
            <strong>Endereço IP:</strong> usado pra barrar bots e ataques, limitando quantos
            pedidos cada conexão faz por minuto. Essa contagem é temporária e não é ligada ao seu
            perfil.
          </li>
          <li>
            <strong>Last.fm (opcional):</strong> se você conectar sua conta do Last.fm, lemos as
            músicas que você ouviu recentemente pra sugerir avaliações.
          </li>
        </ul>

        <h2>3. Para que usamos seus dados</h2>
        <p>
          Pra operar o site (login, perfil, avaliações), mostrar suas estatísticas (Raio-X,
          retrospectiva), manter a segurança da plataforma e entender como melhorar o produto.
          Não vendemos seus dados e não usamos eles pra publicidade de terceiros.
        </p>

        <h2>4. Com quem compartilhamos</h2>
        <p>
          Seus dados ficam hospedados no Firebase (Google Cloud), que atua só como infraestrutura
          — não usa seus dados pra fins próprios. O site é servido pela Vercel, que processa o
          endereço IP e os dados técnicos de cada acesso pra entregar as páginas e bloquear
          ataques. Buscas de álbuns e artistas passam por APIs de
          música (iTunes, Deezer, Discogs, Last.fm), mas só o termo da busca é enviado a elas,
          nunca seus dados pessoais.
        </p>

        <h2>5. Por quanto tempo guardamos</h2>
        <p>
          Enquanto sua conta existir. Se você excluir sua conta, apagamos seu perfil, fotos,
          avaliações, resenhas, listas, tier lists, comentários, perguntas, respostas e relações de
          seguir de forma permanente, pelo recurso disponível em{' '}
          <Link href="/configuracoes">Configurações → Conta</Link>. Ficam só números somados com
          os de outras pessoas, como a média de um álbum, sem ligação com o seu nome.
        </p>

        <h2>6. Seus direitos</h2>
        <ul>
          <li>
            <strong>Acesso e correção:</strong> você pode ver e editar seus dados a qualquer
            momento em <Link href="/configuracoes">Configurações</Link> e{' '}
            <Link href="/profile">seu perfil</Link>.
          </li>
          <li>
            <strong>Exportação:</strong> suas avaliações podem ser exportadas em CSV ou Markdown
            na aba Raio-X do seu perfil (recurso PRO).
          </li>
          <li>
            <strong>Exclusão:</strong> você pode excluir sua conta e todos os dados ligados a ela
            em <Link href="/configuracoes">Configurações → Conta → Excluir conta</Link>.
          </li>
          <li>
            Pra qualquer outro pedido relacionado aos seus dados (acesso aos dados de uso, por
            exemplo), escreva pra{' '}
            <a href="mailto:contato@riffnote.com.br">contato@riffnote.com.br</a>.
          </li>
        </ul>

        <h2>7. Cookies e armazenamento local</h2>
        <p>
          Usamos o armazenamento local do navegador (localStorage) pra lembrar sua preferência de
          tema (claro/escuro) e um identificador anônimo de visita, usado só pra estatísticas
          internas de uso do site. Não usamos cookies de rastreamento publicitário.
        </p>

        <h2>8. Segurança</h2>
        <p>
          A autenticação é feita pelo Firebase Authentication, e o acesso aos seus dados no banco
          é controlado por regras de segurança que restringem cada leitura e escrita a quem tem
          permissão.
        </p>

        <h2>9. Menores de idade</h2>
        <p>O Riffnote não é direcionado a menores de 13 anos.</p>

        <h2>10. Mudanças nesta política</h2>
        <p>
          Podemos atualizar esta política de tempos em tempos. Mudanças relevantes serão
          avisadas no próprio site.
        </p>
      </div>
    </div>
  );
}
