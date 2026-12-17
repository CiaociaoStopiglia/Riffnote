// src/app/components/profile/ProBadge.jsx
import { Gem } from 'lucide-react';
import { getProTier } from '../../lib/pro';
import styles from './ProfileShell.module.css';

/**
 * Selo PRO evolutivo: cor muda conforme o tempo de assinatura
 * (ver PRO_TIERS em lib/pro.js). `person` é o dono do perfil, não
 * necessariamente quem está olhando a página.
 */
export default function ProBadge({ person }) {
  const tier = getProTier(person);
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
