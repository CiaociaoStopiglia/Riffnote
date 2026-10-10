// src/app/components/AvatarFrame.jsx
import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import styles from './AvatarFrame.module.css';

// Paths oficiais dos ícones da lucide-react (viewBox 24x24, centrados perto
// de 12,12) — reaproveitados aqui em vez de desenhar à mão, pra manter o
// mesmo acabamento vetorial "de verdade" do resto do app em vez de formas
// improvisadas.
const CROWN_PATH =
  'M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z';
const CROWN_BASE_PATH = 'M5 21h14';
const FLAME_PATH =
  'M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4';
const SPARKLE_PATH =
  'M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z';

// Lista única — reaproveitada tanto pra renderizar a moldura quanto pro
// seletor visual na tela de configurações.
export const AVATAR_FRAMES = [
  { id: 'none', label: 'Nenhuma' },
  { id: 'ring-gold', label: 'Anel dourado' },
  { id: 'ring-pulse', label: 'Pulso sonoro' },
  { id: 'ring-rainbow', label: 'Arco-íris' },
  { id: 'ring-vinyl', label: 'Vinil girando' },
  { id: 'ring-sparkle', label: 'Constelação' },
  { id: 'ring-neon', label: 'Néon' },
  { id: 'ring-ice', label: 'Gelo', isNew: true },
  { id: 'ring-volcano', label: 'Vulcão', isNew: true },
  { id: 'ring-forest', label: 'Floresta', isNew: true },
  { id: 'ring-aurora', label: 'Aurora', isNew: true },
  { id: 'ring-solar', label: 'Solar', isNew: true },
  { id: 'ring-spider', label: 'Aracnídeo', isNew: true },
  { id: 'ring-candy', label: 'Candy', isNew: true },
  { id: 'frame-ears', label: 'Orelhas de gato', isNew: true },
  { id: 'frame-eyes', label: 'Dois olhos espiando', isNew: true },
  { id: 'frame-crab', label: 'Garras de caranguejo', isNew: true },
  { id: 'frame-watermelon', label: 'Melancia', isNew: true },
  { id: 'frame-flowers', label: 'Flores', isNew: true },
  { id: 'frame-greenring', label: 'Anel de energia verde', isNew: true },
  { id: 'frame-basketball', label: 'Bola de basquete', isNew: true, pro: true },
  { id: 'frame-batman', label: 'Batman', isNew: true, pro: true },
  { id: 'frame-crown', label: 'Coroa', isNew: true, pro: true },
  { id: 'frame-flame', label: 'Chamas', isNew: true, pro: true },
];

// As molduras decorativas (bichinhos, frutas...) foram desenhadas pensando
// numa foto menor, centralizada num viewBox de 160x160 (pra sobrar espaço
// pra orelha, garra, pétala...). A FOTO fica sempre no tamanho de sempre —
// quem cresce é a camada da moldura, pra fora. Esses valores são ajustados
// à mão (nem sempre a proporção "matemática" do desenho original — ficava
// grande e desproporcional demais na prática).
const DECORATIVE_FRAME_ENLARGE = {
  'frame-ears': 1.2,
  'frame-eyes': 1.2,
  'frame-crab': 1.3,
  'frame-watermelon': 1.32,
  'frame-flowers': 1.3,
  'frame-greenring': 1.4,
  'frame-basketball': 1.2,
  'frame-batman': 1.3,
  'frame-crown': 1.3,
  'frame-flame': 1.25,
};

// Silhueta de morcego (asas + orelhinhas + corpo), desenhada centrada em
// (0,0) — reaproveitada pelos morcegos que orbitam a moldura do Batman.
const BAT_PATH =
  'M-16,-4 C-12,-10 -6,-9 -3,-2 L-1.5,-9 L0,-5 L1.5,-9 L3,-2 C6,-9 12,-10 16,-4 ' +
  'C10,0 5,2 3,1 C4,5 2,8 0,9 C-2,8 -4,5 -3,1 C-5,2 -10,0 -16,-4 Z';

// Amostra pontos ao redor de um círculo (relativo ao centro do avatar) pra
// animar x/y do morcego — evita depender de transform-origin em cima de
// rotate, que a lib `motion` ignora em elementos SVG (ela calcula o pivô
// pela bounding box do próprio elemento, não pelo valor CSS informado).
function circleKeyframes(radius, startAngleDeg, reverse, steps = 24) {
  const dir = reverse ? -1 : 1;
  const xs = [];
  const ys = [];
  for (let i = 0; i <= steps; i++) {
    const rad = ((startAngleDeg + (dir * 360 * i) / steps) * Math.PI) / 180;
    xs.push(radius * Math.sin(rad));
    ys.push(-radius * Math.cos(rad));
  }
  return { xs, ys };
}

// Morcego que orbita a foto batendo asa — animado com a lib `motion`
// (Framer Motion) pra ficar com o voo mais orgânico. O primeiro e o
// último ponto do círculo coincidem, então o loop infinito não "pula".
function Bat({ angle, radius, duration, delay, reverse, flapDelay }) {
  const reduceMotion = useReducedMotion();
  const { xs, ys } = circleKeyframes(radius, angle, reverse);

  return (
    <g transform="translate(80, 80)">
      <motion.g
        animate={reduceMotion ? { x: xs[0], y: ys[0] } : { x: xs, y: ys }}
        transition={reduceMotion ? { duration: 0 } : { duration, delay, repeat: Infinity, ease: 'linear' }}
      >
        <motion.g
          style={{ transformOrigin: '0px 0px' }}
          animate={reduceMotion ? { scaleX: 1 } : { scaleX: [1, 0.32, 1], scaleY: [1, 1.1, 1] }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.55, delay: flapDelay, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path d={BAT_PATH} fill="#0a0a0d" stroke="#c9d4f2" strokeWidth="0.6" strokeOpacity="0.6" />
        </motion.g>
      </motion.g>
    </g>
  );
}

// Glint (ícone "sparkle" da lucide) orbitando a coroa — mesma órbita circular
// do morcego (circleKeyframes), só troca o "flap" por um twinkle de
// escala/opacidade.
function Sparkle({ angle, radius, duration, delay, reverse, twinkleDelay, color, size = 11 }) {
  const reduceMotion = useReducedMotion();
  const { xs, ys } = circleKeyframes(radius, angle, reverse);
  const s = size / 24;

  return (
    <g transform="translate(80, 80)">
      <motion.g
        animate={reduceMotion ? { x: xs[0], y: ys[0] } : { x: xs, y: ys }}
        transition={reduceMotion ? { duration: 0 } : { duration, delay, repeat: Infinity, ease: 'linear' }}
      >
        <motion.g
          style={{ transformOrigin: '0px 0px' }}
          animate={reduceMotion ? { scale: 1, opacity: 1 } : { scale: [0.4, 1.1, 0.4], opacity: [0.35, 1, 0.35] }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 1.4, delay: twinkleDelay, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <path d={SPARKLE_PATH} fill={color} transform={`translate(${-12 * s},${-12 * s}) scale(${s})`} />
        </motion.g>
      </motion.g>
    </g>
  );
}

// Chama (ícone "flame" da lucide, com gradiente próprio) orbitando a foto,
// tremulando pra imitar o fogo — mesma órbita circular do morcego/glint.
function Flame({ angle, radius, duration, delay, reverse, flickerDelay, size = 20 }) {
  const reduceMotion = useReducedMotion();
  const reactId = useId();
  const gradId = `flame-grad-${reactId}`;
  const { xs, ys } = circleKeyframes(radius, angle, reverse);
  const s = size / 24;

  return (
    <g transform="translate(80, 80)">
      <defs>
        <linearGradient id={gradId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#ffe066" />
          <stop offset="45%" stopColor="#ff8a1e" />
          <stop offset="100%" stopColor="#d6331f" />
        </linearGradient>
      </defs>
      <motion.g
        animate={reduceMotion ? { x: xs[0], y: ys[0] } : { x: xs, y: ys }}
        transition={reduceMotion ? { duration: 0 } : { duration, delay, repeat: Infinity, ease: 'linear' }}
      >
        <motion.g
          style={{ transformOrigin: '0px 6px', filter: 'drop-shadow(0 0 3px rgba(255, 138, 30, 0.85))' }}
          animate={
            reduceMotion
              ? { scaleY: 1, rotate: 0 }
              : { scaleY: [1, 1.18, 0.9, 1.05, 1], rotate: [-3, 3, -2, 2, -3] }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 0.85, delay: flickerDelay, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <path d={FLAME_PATH} fill={`url(#${gradId})`} transform={`translate(${-12 * s},${-12 * s}) scale(${s})`} />
        </motion.g>
      </motion.g>
    </g>
  );
}

function Flower({ x, y, color, delay }) {
  return (
    <g className={styles.flowerPulse} style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${delay}s` }}>
      <g transform={`translate(${x},${y})`}>
        <circle r="4" fill="#f6c445" />
        <g fill={color}>
          <ellipse rx="5" ry="8" transform="translate(0,-9)" />
          <ellipse rx="5" ry="8" transform="rotate(72) translate(0,-9)" />
          <ellipse rx="5" ry="8" transform="rotate(144) translate(0,-9)" />
          <ellipse rx="5" ry="8" transform="rotate(216) translate(0,-9)" />
          <ellipse rx="5" ry="8" transform="rotate(288) translate(0,-9)" />
        </g>
      </g>
    </g>
  );
}

function DecorativeFrameSvg({ frame }) {
  const reactId = useId();

  switch (frame) {
    case 'frame-ears':
      return (
        <svg className={`${styles.decorFrame} ${styles.earsSway}`} viewBox="0 0 160 160" aria-hidden="true">
          <path d="M35 45 C20 20, 10 10, 15 8 C25 5, 45 25, 50 40 Z" fill="#e8944a" stroke="#c9762e" strokeWidth="2" />
          <path d="M125 45 C140 20, 150 10, 145 8 C135 5, 115 25, 110 40 Z" fill="#e8944a" stroke="#c9762e" strokeWidth="2" />
          <path d="M40 40 C30 22, 25 15, 30 13 C38 12, 48 28, 50 38 Z" fill="#f2b98a" />
          <path d="M120 40 C130 22, 135 15, 130 13 C122 12, 112 28, 110 38 Z" fill="#f2b98a" />
        </svg>
      );

    case 'frame-eyes':
      return (
        <svg className={styles.decorFrame} viewBox="0 0 160 160" aria-hidden="true">
          <g className={styles.eyeBlink} style={{ transformOrigin: '55px 18px' }}>
            <ellipse cx="55" cy="18" rx="15" ry="11" fill="#fff" stroke="#222" strokeWidth="1.5" />
            <circle cx="55" cy="18" r="5.5" fill="#222" />
          </g>
          <g className={`${styles.eyeBlink} ${styles.eyeDelay}`} style={{ transformOrigin: '105px 18px' }}>
            <ellipse cx="105" cy="18" rx="15" ry="11" fill="#fff" stroke="#222" strokeWidth="1.5" />
            <circle cx="105" cy="18" r="5.5" fill="#222" />
          </g>
        </svg>
      );

    case 'frame-crab':
      return (
        <svg className={styles.decorFrame} viewBox="0 0 160 160" aria-hidden="true">
          <g className={styles.clawTop} style={{ transformOrigin: '18px 80px' }}>
            <path d="M18 80 C0 65, -5 45, 8 40 C18 55, 22 68, 25 78 Z" fill="#e0503c" stroke="#a53324" strokeWidth="2" />
          </g>
          <g className={styles.clawBottom} style={{ transformOrigin: '18px 80px' }}>
            <path d="M18 80 C0 95, -5 112, 8 118 C18 105, 22 92, 25 82 Z" fill="#e0503c" stroke="#a53324" strokeWidth="2" />
          </g>
          <g className={styles.clawTop} style={{ transformOrigin: '142px 80px' }}>
            <path d="M142 80 C160 65, 165 45, 152 40 C142 55, 138 68, 135 78 Z" fill="#e0503c" stroke="#a53324" strokeWidth="2" />
          </g>
          <g className={styles.clawBottom} style={{ transformOrigin: '142px 80px' }}>
            <path d="M142 80 C160 95, 165 112, 152 118 C142 105, 138 92, 135 82 Z" fill="#e0503c" stroke="#a53324" strokeWidth="2" />
          </g>
        </svg>
      );

    case 'frame-watermelon':
      return (
        <svg className={`${styles.decorFrame} ${styles.melonSpin}`} viewBox="0 0 160 160" aria-hidden="true">
          <circle cx="80" cy="80" r="84" fill="none" stroke="#1f6b3a" strokeWidth="5" />
          <circle cx="80" cy="80" r="79" fill="none" stroke="#eafbe0" strokeWidth="3" />
          <circle cx="80" cy="80" r="73" fill="none" stroke="#e0364a" strokeWidth="5" />
          <g fill="#1a1a1a">
            <ellipse cx="80" cy="1" rx="3" ry="5" />
            <ellipse cx="130" cy="20" rx="3" ry="5" transform="rotate(45 130 20)" />
            <ellipse cx="159" cy="80" rx="3" ry="5" transform="rotate(90 159 80)" />
            <ellipse cx="130" cy="140" rx="3" ry="5" transform="rotate(135 130 140)" />
            <ellipse cx="80" cy="159" rx="3" ry="5" />
            <ellipse cx="30" cy="140" rx="3" ry="5" transform="rotate(45 30 140)" />
            <ellipse cx="1" cy="80" rx="3" ry="5" transform="rotate(90 1 80)" />
            <ellipse cx="30" cy="20" rx="3" ry="5" transform="rotate(135 30 20)" />
          </g>
        </svg>
      );

    case 'frame-flowers':
      return (
        <svg className={styles.decorFrame} viewBox="0 0 160 160" aria-hidden="true">
          <Flower x={80} y={12} color="#ff8fab" delay={0} />
          <Flower x={135} y={55} color="#c88bfa" delay={0.4} />
          <Flower x={135} y={115} color="#8fd3ff" delay={0.8} />
          <Flower x={80} y={148} color="#ff8fab" delay={1.2} />
          <Flower x={25} y={115} color="#c88bfa" delay={1.6} />
          <Flower x={25} y={55} color="#8fd3ff" delay={2} />
        </svg>
      );

    case 'frame-greenring': {
      const filterId = `avatar-glow-${reactId}`;
      return (
        <svg className={styles.decorFrame} viewBox="0 0 160 160" aria-hidden="true">
          <defs>
            <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="1.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <circle
            className={styles.ringGlow}
            cx="80"
            cy="80"
            r="70"
            fill="none"
            stroke="#00ff66"
            strokeWidth="4"
            filter={`url(#${filterId})`}
          />
          <g className={styles.sparks}>
            <rect x="78" y="4" width="4" height="10" fill="#baffcf" />
            <rect x="78" y="146" width="4" height="10" fill="#baffcf" />
            <rect x="4" y="78" width="10" height="4" fill="#baffcf" />
            <rect x="146" y="78" width="10" height="4" fill="#baffcf" />
          </g>
        </svg>
      );
    }

    case 'frame-basketball':
      return (
        <svg className={styles.decorFrame} viewBox="0 0 160 160" aria-hidden="true">
          <g className={styles.ballOrbit} style={{ transformOrigin: '80px 80px' }}>
            <g transform="translate(80,2)">
              <g className={styles.ballSpin}>
                <circle r="13" fill="#e8791d" stroke="#3a2313" strokeWidth="1.5" />
                <path d="M-13 0 H13 M0 -13 V13" stroke="#3a2313" strokeWidth="1.3" />
                <path d="M-9 -9 Q0 0 -9 9" stroke="#3a2313" strokeWidth="1.1" fill="none" />
                <path d="M9 -9 Q0 0 9 9" stroke="#3a2313" strokeWidth="1.1" fill="none" />
              </g>
            </g>
          </g>
        </svg>
      );

    case 'frame-crown': {
      const goldId = `crown-gold-${reactId}`;
      const crownScale = 1.9;
      const sparkles = [
        { angle: 25, radius: 70, duration: 7, delay: 0, reverse: false, twinkleDelay: 0, color: '#fff2b8', size: 10 },
        { angle: 155, radius: 62, duration: 8.5, delay: 0.5, reverse: true, twinkleDelay: 0.3, color: '#ffe066', size: 9 },
        { angle: 265, radius: 74, duration: 6, delay: 1, reverse: false, twinkleDelay: 0.6, color: '#fff7d6', size: 11 },
      ];
      return (
        <svg className={styles.decorFrame} viewBox="0 0 160 160" aria-hidden="true">
          <defs>
            <linearGradient id={goldId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff6d0" />
              <stop offset="45%" stopColor="#f2c94c" />
              <stop offset="100%" stopColor="#b8862a" />
            </linearGradient>
          </defs>
          <g
            className={styles.crownBob}
            style={{ filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35))' }}
            transform={`translate(80, 22) scale(${crownScale}) translate(-12, -12)`}
          >
            <path d={CROWN_PATH} fill={`url(#${goldId})`} stroke="#8a5a1f" strokeWidth="0.6" />
            <path d={CROWN_BASE_PATH} fill="none" stroke="#8a5a1f" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          {sparkles.map((s, i) => (
            <Sparkle key={i} {...s} />
          ))}
        </svg>
      );
    }

    case 'frame-flame': {
      const flames = [
        { angle: 0, radius: 74, duration: 5, delay: 0, reverse: false, flickerDelay: 0 },
        { angle: 72, radius: 74, duration: 5, delay: 0.2, reverse: false, flickerDelay: 0.1 },
        { angle: 144, radius: 74, duration: 5, delay: 0.4, reverse: false, flickerDelay: 0.2 },
        { angle: 216, radius: 74, duration: 5, delay: 0.6, reverse: false, flickerDelay: 0.3 },
        { angle: 288, radius: 74, duration: 5, delay: 0.8, reverse: false, flickerDelay: 0.4 },
      ];
      return (
        <svg className={styles.decorFrame} viewBox="0 0 160 160" aria-hidden="true">
          <circle
            cx="80"
            cy="80"
            r="74"
            fill="none"
            stroke="#ff8a1e"
            strokeWidth="2"
            strokeOpacity="0.35"
            className={styles.flameGlow}
          />
          {flames.map((f, i) => (
            <Flame key={i} {...f} />
          ))}
        </svg>
      );
    }

    case 'frame-batman': {
      const bats = [
        { angle: 15, radius: 74, duration: 6, delay: 0, reverse: false, flapDelay: 0 },
        { angle: 150, radius: 66, duration: 7.5, delay: 0.6, reverse: true, flapDelay: 0.15 },
        { angle: 260, radius: 78, duration: 5.2, delay: 1.1, reverse: false, flapDelay: 0.3 },
      ];
      return (
        <svg className={styles.decorFrame} viewBox="0 0 160 160" aria-hidden="true">
          <path d="M36 46 C14 14, -2 2, 6 0 C24 -3 52 22 58 40 Z" fill="#0a0a0d" stroke="#000" strokeWidth="1.5" />
          <path d="M124 46 C146 14, 162 2, 154 0 C136 -3 108 22 102 40 Z" fill="#0a0a0d" stroke="#000" strokeWidth="1.5" />
          <path d="M42 40 C28 18, 20 8, 26 6 C36 6 48 24 52 38 Z" fill="#1c1f2b" />
          <path d="M118 40 C132 18, 140 8, 134 6 C124 6 112 24 108 38 Z" fill="#1c1f2b" />
          <path d="M40 42 Q80 22 120 42" fill="none" stroke="#0a0a0d" strokeWidth="8" strokeLinecap="round" />
          {bats.map((bat, i) => (
            <Bat key={i} {...bat} />
          ))}
        </svg>
      );
    }

    default:
      return null;
  }
}

/**
 * Envolve o avatar (passado como children) com a moldura animada escolhida.
 * Se frame for 'none'/vazio, só devolve o children sem nenhum wrapper extra.
 */
export default function AvatarFrame({ frame, children }) {
  if (!frame || frame === 'none') {
    return children;
  }

  const enlarge = DECORATIVE_FRAME_ENLARGE[frame];

  if (enlarge) {
    return (
      <div className={styles.wrap}>
        <div className={styles.decorFrameLayer} style={{ transform: `scale(${enlarge})` }}>
          <DecorativeFrameSvg frame={frame} />
        </div>
        <div className={styles.content}>{children}</div>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <span className={`${styles.ring} ${styles[frame] || ''}`} aria-hidden="true" />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
