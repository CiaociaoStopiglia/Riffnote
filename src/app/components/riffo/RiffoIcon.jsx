// Silhueta do Chiado (um dos Riffos) em uma cor só, pra usar como ícone
// pequeno, no mesmo tamanho dos ícones do lucide. Os olhos são vazados.
const EYES = 'M33 53a7 7 0 1 0 14 0a7 7 0 1 0 -14 0ZM53 53a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z';
const BODY =
  'M50 25C72 25 86 38 86 56C86 66 84 71 84 79C84 87 75 88 74 81C73 77 69 78 68 84C67 92 57 92 56 85C55 81 50 81 48 84C45 89 36 89 35 82C34 78 30 78 28 81C25 87 16 85 16 77C17 70 14 64 14 56C14 38 28 25 50 25Z';

export default function RiffoIcon({ size = 16, ...props }) {
  return (
    <svg width={size} height={size} viewBox="12 20 76 76" aria-hidden="true" {...props}>
      <path d={BODY + EYES} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
