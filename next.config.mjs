import { fileURLToPath } from 'node:url';

const securityHeaders = [
  // Ninguém pode abrir o Riffnote dentro de um iframe (golpe de clique falso).
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  turbopack: {
    root: fileURLToPath(new URL('.', import.meta.url)),
  },
  // A Comunidade (mural, perguntas, jogo e tier lists) saiu do site: links
  // antigos caem na home em vez de dar página não encontrada.
  async redirects() {
    return [
      { source: '/comunidade/:path*', destination: '/', permanent: false },
      { source: '/tierlist/:path*', destination: '/', permanent: false },
    ];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/api/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
    ];
  },
};

export default nextConfig;
