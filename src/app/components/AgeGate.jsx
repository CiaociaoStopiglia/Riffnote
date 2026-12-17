// src/app/components/AgeGate.jsx
'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Modal } from 'antd';
import { useAuth } from '../context/AuthContext';
import { ageFrom, isAgeRemembered, MIN_AGE } from '../lib/age';
import styles from './AgeGate.module.css';

// Páginas que a pessoa precisa poder ler antes de responder.
const OPEN_PATHS = ['/login', '/regras', '/privacidade'];

/**
 * Pede a data de nascimento uma única vez pra quem está logado e ainda não
 * confirmou: contas novas pelo Google e contas criadas antes desta regra. (No
 * cadastro por e-mail a pergunta já vem no formulário.)
 */
export default function AgeGate() {
  const pathname = usePathname();
  const { user, needsAgeCheck, confirmAge, rejectUnderage } = useAuth();
  const [pendingUid, setPendingUid] = useState(null);
  const [birthDate, setBirthDate] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [rejected, setRejected] = useState(null); // null | 'deleted' | 'blocked'

  useEffect(() => {
    if (!user || isAgeRemembered(user.uid)) return;
    let cancelled = false;
    needsAgeCheck(user).then((needed) => !cancelled && needed && setPendingUid(user.uid));
    return () => {
      cancelled = true;
    };
  }, [user, needsAgeCheck]);

  async function handleSubmit(e) {
    e.preventDefault();
    const age = ageFrom(birthDate);
    if (age === null) {
      setError('Confere a data de nascimento.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      if (age < MIN_AGE) {
        setRejected(await rejectUnderage(user));
      } else {
        await confirmAge(user);
      }
      setPendingUid(null);
    } finally {
      setBusy(false);
    }
  }

  const asking = !!user && pendingUid === user.uid && !OPEN_PATHS.includes(pathname);

  return (
    <Modal
      open={asking || !!rejected}
      closable={!!rejected}
      maskClosable={false}
      keyboard={false}
      onCancel={() => setRejected(null)}
      footer={null}
      width={400}
      title={rejected ? 'Você ainda não pode usar o Riffnote' : 'Confirme sua idade'}
    >
      {rejected ? (
        <p className={styles.text}>
          A idade mínima é {MIN_AGE} anos.{' '}
          {rejected === 'deleted' ? (
            'A conta que você acabou de criar foi apagada.'
          ) : (
            <>
              Você saiu da conta. Se a data estava errada, ou pra apagar a conta, escreva pra{' '}
              <a href="mailto:contato@riffnote.com.br">contato@riffnote.com.br</a>.
            </>
          )}
        </p>
      ) : (
        <form onSubmit={handleSubmit}>
          <p className={styles.text}>
            Pra usar o Riffnote é preciso ter {MIN_AGE} anos ou mais. Sua data de nascimento não é enviada nem
            guardada.
          </p>
          <label className={styles.label} htmlFor="age-gate-date">
            Data de nascimento
          </label>
          <input
            id="age-gate-date"
            type="date"
            className={styles.input}
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            required
          />
          {error && <p className={styles.error}>{error}</p>}
          <button type="submit" className={styles.button} disabled={busy}>
            {busy ? 'Aguarda…' : 'Confirmar'}
          </button>
          <p className={styles.text}>
            Veja as <Link href="/regras">Regras</Link> e a <Link href="/privacidade">Política de Privacidade</Link>.
          </p>
        </form>
      )}
    </Modal>
  );
}
