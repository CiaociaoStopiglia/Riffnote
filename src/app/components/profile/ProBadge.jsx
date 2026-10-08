// src/app/components/profile/ProBadge.jsx
import { Gem } from 'lucide-react';
import { getProTier } from '../../lib/pro';
import styles from './ProfileShell.module.css';

/**
 * Selo PRO evolutivo: cor muda conforme o tempo de assinatura
 * (ver PRO_TIERS em lib/pro.js). `email` é o do dono do perfil, não
 * necessariamente de quem está olhando a página.
 */
export default function ProBadge({ email }) {
  const tier = getProTier({ email });
  return (
    <span
      className={styles.proBadge}
      style={{ '--pb-from': tier.from, '--pb-to': tier.to, '--pb-text': tier.text }}
      title={`Assinante ${tier.name} (${tier.id})`}
    >
      <Gem size={11} strokeWidth={2.5} />
      {tier.name}
    </span>
  );
}
