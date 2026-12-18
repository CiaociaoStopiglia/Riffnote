// src/app/components/riffo/Outfit.jsx
//
// Desenho das roupas dos Riffos (ver lib/riffoOutfits.js). Cores fixas: um
// gorro é vermelho em qualquer Riffo.
import { outfitFit } from '../../lib/riffoOutfits';

const RED = '#D7262F';
const RED_DARK = '#9E1520';
const FUR = '#F6F0E4';
const FUR_SHADE = '#D9CFC1';
const ANTLER = '#8A5A33';

function Gorro() {
  return (
    <>
      <path d="M-19 -2C-17 -20 -6 -31 10 -30C22 -29 30 -21 33 -9C28 -15 22 -17 16 -15C19 -10 20 -6 20 -2Z" fill={RED} />
      <path d="M10 -30C22 -29 30 -21 33 -9C28 -15 22 -17 16 -15C15 -21 13 -26 10 -30Z" fill={RED_DARK} />
      <rect x={-24} y={-7} width={48} height={11} rx={5.5} fill={FUR} />
      <path d="M-19 1.5H19" stroke={FUR_SHADE} strokeWidth={2} strokeLinecap="round" />
      <circle cx={33} cy={-9} r={5.6} fill={FUR} />
    </>
  );
}

const ANTLER_D = 'M12 3C13 -8 15 -15 20 -23M14.6 -8C19 -9 23 -12 25.5 -17M17.2 -16C16 -20 14 -23 11.5 -25.5';

function Chifres() {
  return (
    <g fill="none" stroke={ANTLER} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round">
      <path d={ANTLER_D} />
      <path d={ANTLER_D} transform="scale(-1 1)" />
    </g>
  );
}

/** Peças em cima da cabeça (chapéu, chifres). */
export function HeadOutfit({ shape, outfit }) {
  if (!outfit?.head) return null;
  const [x, y, rot, k] = outfitFit(shape).head;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      {outfit.head === 'gorro' ? <Gorro /> : <Chifres />}
    </g>
  );
}

/** Nariz de rena, embaixo dos olhos. */
export function FaceOutfit({ shape, outfit, eyes }) {
  if (outfit?.face !== 'nariz') return null;
  const fit = outfitFit(shape);
  const [x, y] = fit.nose ?? [eyes.x, eyes.y + 11.6 * eyes.s + 3.4];
  return (
    <g>
      <circle cx={x} cy={y} r={4.6} fill={RED} />
      <path d={`M${x - 3.2} ${y + 1.6}Q${x} ${y + 4.4} ${x + 3.2} ${y + 1.6}`} fill="none" stroke={RED_DARK} strokeWidth={1.4} strokeLinecap="round" />
    </g>
  );
}

/** Cachecol: a faixa vai recortada no corpo (`clip`), a ponta cai pra fora. */
export function NeckOutfit({ shape, outfit, clip }) {
  if (outfit?.neck !== 'cachecol') return null;
  const y = outfitFit(shape).neck;
  return (
    <>
      <g clipPath={clip}>
        <rect x={0} y={y - 5.5} width={100} height={11} fill={RED} />
        <path d={`M0 ${y - 2}H100M0 ${y + 2}H100`} stroke={FUR} strokeWidth={1.6} />
        <path d={`M0 ${y + 5.5}H100`} stroke={RED_DARK} strokeWidth={1.4} />
      </g>
      <g transform={`translate(63 ${y + 1}) rotate(12)`}>
        <rect x={-5} y={-3} width={10} height={8} rx={3} fill={RED_DARK} />
        <rect x={-5} y={2} width={10} height={17} rx={2.2} fill={RED} />
        <path d="M-5 7.6H5M-5 11.4H5" stroke={FUR} strokeWidth={1.6} />
        <path d="M-3.2 19V22.5M0 19V22.5M3.2 19V22.5" stroke={RED} strokeWidth={1.6} strokeLinecap="round" />
      </g>
    </>
  );
}
