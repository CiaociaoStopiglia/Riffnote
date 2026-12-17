// src/app/admin/PrivacyTools.jsx
'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { findUser, listRoles } from '../lib/adminStats';
import { safeName } from '../lib/names';
import { cleanExposedEmails } from '../lib/privacyCleanup';
import { saveRole } from '../lib/roles';
import styles from './page.module.css';

const FLAGS = [
  ['admin', 'ADM'],
  ['collaborator', 'Colaborador'],
  ['firstMember', 'First Member'],
  ['verified', 'Verificado'],
];

function roleLabel(role) {
  const labels = FLAGS.filter(([key]) => role[key]).map(([, label]) => label);
  if (role.proSince) labels.push(`PRO desde ${role.proSince.split('-').reverse().join('/')}`);
  return labels.join(', ');
}

export default function PrivacyTools() {
  const [roles, setRoles] = useState(null); // null = não carregou
  const [term, setTerm] = useState('');
  const [person, setPerson] = useState(null);
  const [draft, setDraft] = useState({});
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);

  function refreshRoles() {
    return listRoles()
      .then(setRoles)
      .catch(() => setRoles(null));
  }

  useEffect(() => {
    refreshRoles();
  }, []);

  async function run(action, errorMessage) {
    setBusy(true);
    try {
      await action();
    } catch {
      toast.error(errorMessage);
    } finally {
      setBusy(false);
    }
  }

  function handleFind(e) {
    e.preventDefault();
    run(async () => {
      const found = await findUser(term);
      setPerson(found);
      setDraft(roles?.find((r) => r.uid === found?.uid)?.role || {});
      if (!found) toast.error('Não achei essa conta.');
    }, 'Não consegui buscar.');
  }

  function handleSave() {
    run(async () => {
      await saveRole(person.uid, draft);
      await refreshRoles();
      setPerson(null);
      setTerm('');
      toast.success('Cargos salvos.');
    }, 'Não consegui salvar. Confira se as regras de "roles" foram publicadas no Firebase.');
  }

  function handleClean(apply) {
    if (apply && !window.confirm('Apagar do banco os dados expostos? Não dá pra desfazer.')) return;
    run(async () => {
      const result = await cleanExposedEmails({ apply });
      setReport({ apply, result });
    }, 'Não consegui verificar.');
  }

  const found = report?.result.reduce((sum, r) => sum + r.found, 0) || 0;

  return (
    <>
      <section className={`${styles.card} ${styles.wide}`}>
        <h2 className={styles.cardTitle}>Cargos e selos</h2>
        <form className={styles.toolRow} onSubmit={handleFind}>
          <input
            className={styles.toolInput}
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="@usuário, uid ou e-mail"
            aria-label="Conta"
          />
          <button type="submit" className={styles.refresh} disabled={busy}>
            Buscar
          </button>
        </form>

        {person && (
          <div className={styles.toolRow}>
            <strong>{safeName(person.displayName)}</strong>
            {FLAGS.map(([key, label]) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={!!draft[key]}
                  onChange={(e) => setDraft({ ...draft, [key]: e.target.checked })}
                />{' '}
                {label}
              </label>
            ))}
            <label>
              PRO desde{' '}
              <input
                type="date"
                className={styles.toolInput}
                value={draft.proSince || ''}
                onChange={(e) => setDraft({ ...draft, proSince: e.target.value })}
              />
            </label>
            <button type="button" className={styles.refresh} onClick={handleSave} disabled={busy}>
              Salvar
            </button>
          </div>
        )}

        {roles?.map((r) => (
          <p key={r.uid} className={styles.muted}>
            {safeName(r.displayName, r.uid)}: {roleLabel(r.role)}
          </p>
        ))}
        {roles?.length === 0 && <p className={styles.muted}>Ninguém tem cargo ainda.</p>}
        <p className={styles.footnote}>
          O cargo ADM muda só o visual e o menu. Quem abre este painel é definido na função isAdmin() das
          regras do Firebase.
        </p>
      </section>

      <section className={`${styles.card} ${styles.wide}`}>
        <h2 className={styles.cardTitle}>Dados pessoais expostos no banco</h2>
        <p className={styles.muted}>
          Remove e-mails gravados por versões antigas do site em perfis, comentários, perguntas, respostas,
          tier lists e notificações, e o nome que ficava ligado às estatísticas de visita. O login de ninguém é
          afetado.
        </p>
        <div className={styles.toolRow}>
          <button type="button" className={styles.refresh} onClick={() => handleClean(false)} disabled={busy}>
            Verificar
          </button>
          <button
            type="button"
            className={styles.refresh}
            onClick={() => handleClean(true)}
            disabled={busy || !roles?.length || !report || report.apply || !found}
          >
            Limpar
          </button>
        </div>
        {!roles?.length && (
          <p className={styles.muted}>
            Defina os cargos primeiro: depois da limpeza não dá mais pra buscar por e-mail.
          </p>
        )}
        {report?.result.map((r) => (
          <p key={r.label} className={styles.muted}>
            {r.label}:{' '}
            {r.error ? `falhou (${r.error})` : `${r.found} ${report.apply ? 'corrigidos' : 'encontrados'}`}
          </p>
        ))}
      </section>
    </>
  );
}
