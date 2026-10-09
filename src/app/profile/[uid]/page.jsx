// src/app/profile/[uid]/page.jsx
//
// Link antigo (por uid) — continua funcionando por compatibilidade, mas o
// link bonito é /{username} (ver src/app/[username]/page.jsx e
// lib/profileFields.js -> profileHref). Conteúdo real: PublicProfileView.
'use client';

import { useParams } from 'next/navigation';
import PublicProfileView from '../../components/profile/PublicProfileView';

export default function ProfileByUidPage() {
  const { uid } = useParams();
  return <PublicProfileView uid={uid} />;
}
