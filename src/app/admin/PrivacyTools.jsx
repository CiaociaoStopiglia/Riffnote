// src/app/admin/PrivacyTools.jsx
'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { findUser, listRoles } from '../lib/adminStats';
import { safeName } from '../lib/names';
import { cleanExposedEmails } from '../lib/privacyCleanup';
import { saveRole } from '../lib/roles';
import { listRecentUsers } from '../lib/users';
import styles from './page.module.css';

const FLAGS = [
  ['admin', 'ADM'],
  ['collaborator', 'Colaborador'],
  ['firstMember', 'First Member'],
  ['verified', 'Verificado'],
];

const SEARCH_POOL = 300; // contas mais recentes em que a busca por nome procura
const MAX_MATCHES = 12;

// "joao" acha "João".
const plain = (text) =>
  (text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

function roleLabel(role) {
  const labels = FLAGS.filter(([key]) => role[key]).map(([, label]) => label);
  if (role.proSince) labels.push(`PRO desde ${role.proSince.split('-').reverse().join('/')}`);
  return labels.join(', ');
}

export default function PrivacyTools() {
  const { user } = useAuth();
  const [roles, setRoles] = useState(null); // null = não carregou
  const [rolesError, setRolesError] = useState('');
  const [term, setTerm] = useState('');
  const [person, setPerson] = useState(null);
  const [matches, setMatches] = useState([]);
  const [draft, setDraft] = useState({});
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);

  function refreshRoles() {
    return listRoles()
      .then((list) => {
        setRoles(list);
        setRolesError('');
      })
      .catch((err) => {
        setRoles(null);
        setRolesError(
          err?.code === 'permission-denied'
            ? 'O Firebase recusou a leitura dos cargos. Publique as regras de firestore-privacidade.rules e recarregue: sem elas, ninguém fica PRO.'
            : 'Não consegui ler os cargos. Recarregue a página.'
        );
      });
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

  function choose(found) {
    setPerson(found);
    setMatches([]);
    setDraft(roles?.find((r) => r.uid === found.uid)?.role || {});
  }

  function handleFind(e) {
    e.preventDefault();
    if (!term.trim()) return;
    run(async () => {
      setPerson(null);
      setMatches([]);
      const exact = await findUser(term);
      if (exact) return choose(exact);
      const wanted = plain(term.trim());
      const people = (await listRecentUsers(SEARCH_POOL)).filter((p) => plain(p.displayName).includes(wanted));
      if (people.length) setMatches(people.slice(0, MAX_MATCHES));
      else toast.error('Não achei essa conta.');
    }, 'Não consegui buscar.');
  }

  function handleSave() {
    run(async () => {
      await saveRole(person.uid, draft);
      // O próprio cargo é lido ao abrir o site: recarrega pra ele valer já.
      if (person.uid === user.uid) {
        window.location.reload();
        return;
      }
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
            placeholder="Nome, @usuário ou uid"
            aria-label="Conta"
          />
          <button type="submit" className={styles.refresh} disabled={busy}>
            Buscar
          </button>
          <button
            type="button"
            className={styles.refresh}
            disabled={busy || !roles}
            onClick={() => choose({ uid: user.uid, displayName: user.displayName })}
          >
            Minha conta
          </button>
        </form>

        {matches.length > 0 && (
          <div className={styles.toolRow}>
            {matches.map((p) => (
              <button key={p.uid} type="button" className={styles.refresh} onClick={() => choose(p)}>
                {safeName(p.displayName)}
                {p.username && ` @${p.username}`}
              </button>
            ))}
          </div>
        )}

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
        {rolesError && <p role="alert">{rolesError}</p>}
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
