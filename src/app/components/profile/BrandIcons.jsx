// src/app/components/profile/BrandIcons.jsx
// Ícones de redes sociais (o lucide não traz mais marcas). Mesmo traço do
// lucide: 24x24, stroke em currentColor, para combinar com os outros ícones.
import { AudioLines } from 'lucide-react';

const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

function Instagram(props) {
  return (
    <svg {...base} {...props}>
      <title>Instagram</title>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

function XLogo(props) {
  return (
    <svg {...base} fill="currentColor" stroke="none" {...props}>
      <title>X</title>
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.18h1.7L7.4 4.73H5.58l11.09 14.45Z" />
    </svg>
  );
}

function Spotify(props) {
  return (
    <svg {...base} {...props}>
      <title>Spotify</title>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M7.5 9.6c3-.9 6.4-.6 9 .9" />
      <path d="M8 12.6c2.5-.7 5.1-.4 7.3.8" />
      <path d="M8.5 15.4c2-.5 3.9-.3 5.6.6" />
    </svg>
  );
}

function YouTube(props) {
  return (
    <svg {...base} {...props}>
      <title>YouTube</title>
      <rect x="2.5" y="5" width="19" height="14" rx="4" />
      <path d="m10 9 5 3-5 3V9Z" fill="currentColor" />
    </svg>
  );
}

function LastFm(props) {
  return <AudioLines size={18} {...props} />;
}

export const BRAND_ICONS = {
  instagram: Instagram,
  x: XLogo,
  spotify: Spotify,
  youtube: YouTube,
  lastfm: LastFm,
};
