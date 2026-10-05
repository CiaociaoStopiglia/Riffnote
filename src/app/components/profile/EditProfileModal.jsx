// src/app/components/profile/EditProfileModal.jsx
'use client';

import { useEffect, useState } from 'react';
import { Input, Modal } from 'antd';
import toast from 'react-hot-toast';
import { Globe } from 'lucide-react';
import { FIELD_MAX, LINK_KINDS, saveProfileFields } from '../../lib/profileFields';
import { BRAND_ICONS } from './BrandIcons';
import styles from './ProfileShell.module.css';

function initialValues(profile) {
  return {
    displayName: profile.displayName || '',
    username: profile.username || '',
    pronouns: profile.pronouns || '',
    location: profile.location || '',
    favoriteGenre: profile.favoriteGenre || '',
    bio: profile.bio || '',
    links: { ...(profile.links || {}) },
  };
}

function Field({ id, label, children }) {
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

export default function EditProfileModal({ open, uid, profile, onClose, onSaved }) {
  const [values, setValues] = useState(() => initialValues(profile));
  const [saving, setSaving] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: só reinicia o formulário ao abrir
  useEffect(() => {
    if (open) setValues(initialValues(profile));
  }, [open]);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));
  const setLink = (key) => (e) => setValues((v) => ({ ...v, links: { ...v.links, [key]: e.target.value } }));

  async function handleSave() {
    setSaving(true);
    try {
      const saved = await saveProfileFields(uid, values);
      toast.success('Perfil atualizado.');
      onSaved?.(saved);
      onClose();
    } catch (err) {
      toast.error(err.message || 'Não consegui salvar o perfil.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      onOk={handleSave}
      okText={saving ? 'Salvando…' : 'Salvar'}
      cancelText="Cancelar"
      confirmLoading={saving}
      title="Editar perfil"
      width={560}
      destroyOnHidden
    >
      <div className={styles.form}>
        <div className={styles.formRow}>
          <Field id="ep-name" label="Nome">
            <Input id="ep-name" value={values.displayName} onChange={set('displayName')} maxLength={FIELD_MAX.displayName} />
          </Field>
          <Field id="ep-username" label="Usuário">
            <Input id="ep-username"
              prefix="@"
              value={values.username}
              onChange={(e) =>
                setValues((v) => ({ ...v, username: e.target.value.replace(/^@/, '').toLowerCase() }))
              }
              maxLength={20}
              placeholder="seuusuario"
            />
          </Field>
        </div>

        <div className={styles.formRow}>
          <Field id="ep-pronouns" label="Pronomes">
            <Input id="ep-pronouns"
              value={values.pronouns}
              onChange={set('pronouns')}
              maxLength={FIELD_MAX.pronouns}
              placeholder="ele/dele, ela/dela, elu/delu…"
            />
          </Field>
          <Field id="ep-location" label="Cidade">
            <Input id="ep-location"
              value={values.location}
              onChange={set('location')}
              maxLength={FIELD_MAX.location}
              placeholder="São Paulo, SP"
            />
          </Field>
        </div>

        <Field id="ep-genre" label="Gênero favorito">
          <Input id="ep-genre"
            value={values.favoriteGenre}
            onChange={set('favoriteGenre')}
            maxLength={FIELD_MAX.favoriteGenre}
            placeholder="rock progressivo, MPB, shoegaze…"
          />
        </Field>

        <Field
          id="ep-bio"
          label={
            <>
              Bio{' '}
              <small>
                {values.bio.length}/{FIELD_MAX.bio}
              </small>
            </>
          }
        >
          <Input.TextArea
            id="ep-bio"
            value={values.bio}
            onChange={(e) => setValues((v) => ({ ...v, bio: e.target.value.slice(0, FIELD_MAX.bio) }))}
            autoSize={{ minRows: 3, maxRows: 6 }}
            placeholder="Conta um pouco sobre seus gostos musicais…"
          />
        </Field>

        <div className={styles.formSection}>Conexões</div>
        <Field id="ep-website" label="Site">
          <Input id="ep-website"
            prefix={<Globe size={15} />}
            value={values.links.website || ''}
            onChange={setLink('website')}
            placeholder="seusite.com"
          />
        </Field>
        <div className={styles.formRow}>
          {LINK_KINDS.map((k) => {
            const Icon = BRAND_ICONS[k.key];
            return (
              <Field key={k.key} id={`ep-${k.key}`} label={k.label}>
                <Input
                  id={`ep-${k.key}`}
                  prefix={<Icon width={15} height={15} size={15} />}
                  value={values.links[k.key] || ''}
                  onChange={setLink(k.key)}
                  placeholder={k.placeholder}
                />
              </Field>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
