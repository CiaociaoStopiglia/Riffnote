// src/app/robots.js -> /robots.txt
//
// Só vale pra robô que respeita a regra (Google, Bing, os de IA e os de SEO
// abaixo). Bot mal-intencionado ignora este arquivo: quem barra esses é o
// Firewall da Vercel e lib/apiGuard.js.
const BLOCKED_BOTS = [
  // IA / coleta de dados em massa
  'GPTBot', 'ClaudeBot', 'CCBot', 'Bytespider', 'Amazonbot', 'meta-externalagent',
  'Google-Extended', 'Applebot-Extended', 'PerplexityBot', 'Diffbot', 'omgili',
  // Ferramentas de SEO: varrem o site inteiro e não trazem visita
  'AhrefsBot', 'SemrushBot', 'MJ12bot', 'DotBot', 'BLEXBot', 'DataForSeoBot', 'PetalBot',
];

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin', '/configuracoes', '/onboarding', '/retrospectiva/', '/login'],
      },
      { userAgent: BLOCKED_BOTS, disallow: '/' },
    ],
  };
}
