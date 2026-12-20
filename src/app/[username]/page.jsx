// src/app/[username]/page.jsx
//
// Link bonito do perfil: riffnote.com.br/{username} em vez de /profile/{uid}.
// Rotas estáticas (/, /login, /usuarios, /album, ...) sempre ganham dessa
// aqui — o Next.js prioriza a rota mais específica — então isso só "pega"
// o que mais ninguém pegou. Username reservado = nome de rota existente,
// ver RESERVED_USERNAMES em lib/profileFields.js.
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import BackLink from '../components/BackLink';
import { Spin } from 'antd';
import { ArrowLeft } from 'lucide-react';
import { getUserByUsername } from '../lib/users';
import PublicProfileView from '../components/profile/PublicProfileView';
import styles from '../profile/page.module.css';

export default function ProfileByUsernamePage() {
  const { username } = useParams();
  const [state, setState] = useState({ loading: true, uid: null });

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, uid: null });
    getUserByUsername(username)
      .then((profile) => !cancelled && setState({ loading: false, uid: profile?.uid || null }))
      .catch(() => !cancelled && setState({ loading: false, uid: null }));
    return () => {
      cancelled = true;
    };
  }, [username]);

  if (state.loading) {
    return (
      <div className={styles.loadingPage}>
        <Spin size="large" />
      </div>
    );
  }

  if (!state.uid) {
    return (
      <div className={styles.page}>
        <BackLink fallback="/" className={styles.backLink}>
          <ArrowLeft size={16} /> voltar
        </BackLink>
        <div className={styles.content} style={{ paddingTop: 60 }}>
          <div className={styles.emptyState}>Não achei ninguém com @{username}.</div>
        </div>
      </div>
    );
  }

  return <PublicProfileView uid={state.uid} />;
}
