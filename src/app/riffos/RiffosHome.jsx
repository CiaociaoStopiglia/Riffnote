// src/app/riffos/RiffosHome.jsx
'use client';

// A casa dos Riffos vem do pacote `riffo`. Aqui só entra o que é do Riffnote:
// quem é PRO, as roupas ganhas no Rewards e o botão de voltar.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { RiffosHome as Home } from 'riffo';
import BackLink from '../components/BackLink';
import { useAuth } from '../context/AuthContext';
import { isProUser } from '../lib/pro';
import { getReward, loadRewards, rewardsOf } from '../lib/rewards';

/** Peças de roupa que a pessoa pegou no Rewards (null enquanto carrega). */
function useOwnedOutfits(uid) {
  const [owned, setOwned] = useState({ uid: null, outfits: null });

  useEffect(() => {
    if (!uid) return;
    let alive = true;
    loadRewards(uid)
      .then((profile) => {
        const outfits = rewardsOf(profile)
          .owned.map(getReward)
          .filter((r) => r.kind === 'outfit')
          .map((r) => r.outfit);
        if (alive) setOwned({ uid, outfits });
      })
      .catch(() => alive && setOwned({ uid, outfits: [] }));
    return () => {
      alive = false;
    };
  }, [uid]);

  return owned.uid === uid ? owned.outfits : null;
}

export default function RiffosHome() {
  const { user, loadingUser } = useAuth();
  const isPro = isProUser(user);
  const outfits = useOwnedOutfits(isPro ? user.uid : null);

  const locked = (
    <p>
      Aqui você pode brincar com todos eles. Pra um Riffo andar com você pelo site, guardar e achar álbuns, sua conta
      precisa ser PRO.
      {!user && !loadingUser && (
        <>
          {' '}
          Já é PRO? <Link href="/login">Entre na sua conta</Link>.
        </>
      )}
    </p>
  );

  return (
    <Home
      canWalk={isPro}
      badge="PRO"
      locked={locked}
      outfits={outfits?.length ? outfits : null}
      back={
        <span style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
          <BackLink fallback="/">
            <ArrowLeft size={16} /> voltar
          </BackLink>
          <Link href="/riffos/historia">Como nasceram os Riffos</Link>
        </span>
      }
    />
  );
}
