// src/app/components/ProGate.jsx
'use client';

import BackLink from './BackLink';
import { Lock } from 'lucide-react';
import styles from './ProGate.module.css';

/**
 * Tela de bloqueio pra funcionalidades exclusivas PRO. Usa o próprio
 * `.page`/`.loadingPage` da página que a chama como pano de fundo —
 * por isso recebe `pageClassName` em vez de ter um wrapper fixo.
 */
export default function ProGate({ title, description, pageClassName }) {
  return (
    <div className={pageClassName}>
      <div className={styles.wrap}>
        <div className={styles.icon}>
          <Lock size={22} />
        </div>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.description}>{description}</p>
        <div className={styles.proTag}>PRO</div>
        <BackLink fallback="/profile" className={styles.backLink}>
          voltar pro perfil
        </BackLink>
      </div>
    </div>
  );
}
