// src/app/components/profile/BadgeIcons.jsx
//
// Selos ilustrados, cada um um objeto com cara própria (como os emblemas do
// Discord): gradiente, brilho e sombra leve, sem moldura em volta.
// viewBox 48x48; os ids de gradiente são fixos porque o mesmo selo pode
// aparecer duas vezes na tela (faixa + grade) com a mesma definição.

const Grad = ({ id, a, b, vertical = true }) => (
  <linearGradient id={id} x1="0" y1="0" x2={vertical ? 0 : 1} y2={vertical ? 1 : 1}>
    <stop offset="0" stopColor={a} />
    <stop offset="1" stopColor={b} />
  </linearGradient>
);

function Vinyl({ id, a, b, label, labelDot, children }) {
  return (
    <>
      <defs>
        <Grad id={id} a={a} b={b} />
      </defs>
      <circle cx="24" cy="24" r="21" fill={`url(#${id})`} />
      <circle cx="24" cy="24" r="16.5" fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="0.8" />
      <circle cx="24" cy="24" r="13" fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth="0.8" />
      <path d="M9 15 A17 17 0 0 1 20 7.4" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round" />
      <path d="M39 33 A17 17 0 0 1 28 40.6" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="24" r="7.4" fill={label} />
      <circle cx="24" cy="24" r="1.7" fill={labelDot} />
      {children}
    </>
  );
}

const ICONS = {
  'primeira-prensagem': () => (
    <>
      <defs>
        <Grad id="bi-pp-sl" a="#ffb347" b="#c2481a" />
        <Grad id="bi-pp-di" a="#4a4f5c" b="#14161c" />
      </defs>
      <circle cx="29" cy="19" r="14" fill="url(#bi-pp-di)" />
      <circle cx="29" cy="19" r="5" fill="#ffe9b8" />
      <rect x="4" y="12" width="30" height="32" rx="4" fill="url(#bi-pp-sl)" />
      <path d="M4 16 Q4 12 8 12 H30 Q34 12 34 16 Q19 21 4 16 Z" fill="rgba(255,255,255,0.22)" />
      <path d="M19 20 L21.2 25.6 L27 26.2 L22.6 30 L24 35.8 L19 32.8 L14 35.8 L15.4 30 L11 26.2 L16.8 25.6 Z" fill="#fff0cf" />
    </>
  ),

  'edicao-numerada': () => (
    <>
      <defs>
        <Grad id="bi-en-rim" a="#ffe27a" b="#c98512" />
        <Grad id="bi-en-in" a="#3b3f9e" b="#14153d" />
      </defs>
      <polygon points="24,3 38.5,9 44.5,23.5 38.5,38 24,44 9.5,38 3.5,23.5 9.5,9" fill="url(#bi-en-rim)" />
      <polygon points="24,8.5 34.6,13.4 39,24 34.6,34.6 24,39 13.4,34.6 9,24 13.4,13.4" fill="url(#bi-en-in)" />
      <path d="M24 12.5 Q25.6 22.4 35.5 24 Q25.6 25.6 24 35.5 Q22.4 25.6 12.5 24 Q22.4 22.4 24 12.5 Z" fill="#ffe9a0" />
    </>
  ),

  'caca-bugs-ouro': () => (
    <>
      <defs>
        <Grad id="bi-cb" a="#ffe066" b="#d38b0f" />
      </defs>
      <path d="M17 9 L13 4 M31 9 L35 4" stroke="#c98512" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M15 21 L6 17 M14.5 28 L5 28 M16 35 L8 41 M33 21 L42 17 M33.5 28 L43 28 M32 35 L40 41" stroke="#c98512" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="24" cy="28.5" rx="10.5" ry="13.5" fill="url(#bi-cb)" />
      <circle cx="24" cy="12.5" r="5.6" fill="url(#bi-cb)" />
      <path d="M24 16 V42" stroke="#8a5300" strokeWidth="1.6" opacity="0.55" />
      <circle cx="19.5" cy="26" r="1.9" fill="#8a5300" opacity="0.6" />
      <circle cx="28.5" cy="33" r="1.9" fill="#8a5300" opacity="0.6" />
      <path d="M17 22 Q18 17 22 16" fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeLinecap="round" />
    </>
  ),

  colaborador: () => (
    <>
      <defs>
        <Grad id="bi-co" a="#44d884" b="#12844a" />
      </defs>
      <rect x="4" y="4" width="40" height="40" rx="13" fill="url(#bi-co)" />
      <path d="M4 14 Q4 4 14 4 H34 Q44 4 44 14 Q24 18 4 14 Z" fill="rgba(255,255,255,0.18)" />
      <path d="M19 16.5 L10.5 24 L19 31.5 M29 16.5 L37.5 24 L29 31.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M26 14 L22 34" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </>
  ),

  insonia: () => (
    <>
      <defs>
        <Grad id="bi-in" a="#c9d2ff" b="#6a72e8" />
      </defs>
      <path d="M29 4 A20 20 0 1 0 44 31 A16 16 0 0 1 29 4 Z" fill="url(#bi-in)" />
      <path d="M12 17 A14 14 0 0 1 21 8.5" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2" strokeLinecap="round" />
      <path d="M37 8 Q37.6 11.4 41 12 Q37.6 12.6 37 16 Q36.4 12.6 33 12 Q36.4 11.4 37 8 Z" fill="#ffe9a0" />
      <path d="M42 20 Q42.4 21.8 44.2 22.2 Q42.4 22.6 42 24.4 Q41.6 22.6 39.8 22.2 Q41.6 21.8 42 20 Z" fill="#ffe9a0" />
    </>
  ),

  'do-contra': () => (
    <>
      <defs>
        <Grad id="bi-dc" a="#ff8be8" b="#b13ad6" />
      </defs>
      <path d="M24 42 L5.5 10.5 H42.5 Z" fill="url(#bi-dc)" stroke="url(#bi-dc)" strokeWidth="4" strokeLinejoin="round" />
      <path d="M24 33 L13.2 15.5 H34.8 Z" fill="rgba(255,255,255,0.4)" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),

  'disco-riscado': () => (
    <Vinyl id="bi-dr" a="#9aa3b2" b="#3d4452" label="#e9edf3" labelDot="#3d4452">
      <path d="M8 34 L19 26 L24.5 29.5 L40 14" fill="none" stroke="#ff5a4a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </Vinyl>
  ),
};

export function BadgeIcon({ id, size = 24 }) {
  const Icon = ICONS[id];
  if (!Icon) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      style={{ display: 'block', filter: 'drop-shadow(0 1px 1.5px rgba(0,0,0,0.35))' }}
    >
      <Icon />
    </svg>
  );
}
