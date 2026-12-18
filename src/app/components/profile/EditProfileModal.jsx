// src/app/components/profile/EditProfileModal.jsx
'use client';

import { useEffect, useState } from 'react';
import { Input, Modal } from 'antd';
import toast from 'react-hot-toast';
import { Check, ChevronDown, ChevronUp, Globe, Lock, Sparkles } from 'lucide-react';
import { CARD_THEMES, DEFAULT_CARD_THEME, cardThemeStyle } from '../../lib/cardThemes';
import { PROFILE_BG_THEMES, DEFAULT_PROFILE_BG } from '../../lib/profileBg';
import { FIELD_MAX, LINK_KINDS, saveProfileFields } from '../../lib/profileFields';
import { isProUser } from '../../lib/pro';
import { rewardsOf } from '../../lib/rewards';
import { useAuth } from '../../context/AuthContext';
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
    cardTheme: profile.cardTheme || DEFAULT_CARD_THEME,
    bgTheme: profile.bgTheme || DEFAULT_PROFILE_BG,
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

const THEMES_INITIAL_COUNT = 5;

export default function EditProfileModal({ open, uid, profile, onClose, onSaved }) {
  const { user } = useAuth();
  const isPro = isProUser(user);
  // Temas de prêmio: só os que a pessoa pegou, na frente dos outros.
  const { owned } = rewardsOf(profile);
  const visible = (list) => [
    ...list.filter((t) => t.reward && owned.includes(t.reward)),
    ...list.filter((t) => !t.reward),
  ];
  const cardThemes = visible(CARD_THEMES);
  const bgThemes = visible(PROFILE_BG_THEMES);
  const [values, setValues] = useState(() => initialValues(profile));
  const [saving, setSaving] = useState(false);
  const [showAllThemes, setShowAllThemes] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: só reinicia o formulário ao abrir
  useEffect(() => {
    if (open) {
      setValues(initialValues(profile));
      setShowAllThemes(false);
    }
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

        <div className={styles.formSection}>
          Tema do card
          {!isPro && <span className={styles.proHint}><Sparkles size={11} /> alguns são PRO</span>}
        </div>
        <div className={styles.themeGrid}>
          {(showAllThemes ? cardThemes : cardThemes.slice(0, THEMES_INITIAL_COUNT)).map((t) => {
            const selected = values.cardTheme === t.id;
            const locked = t.pro && !isPro;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={selected}
                className={`${styles.themeOption} ${selected ? styles.themeOptionActive : ''} ${locked ? styles.themeOptionLocked : ''}`}
                onClick={() => {
                  if (locked) {
                    toast('Esse tema é exclusivo para assinantes PRO.');
                    return;
                  }
                  setValues((v) => ({ ...v, cardTheme: t.id }));
                }}
              >
                <span
                  className={`${styles.themeSwatch} ${t.from ? styles.themeSwatchColored : ''}`}
                  style={cardThemeStyle(t.id) || undefined}
                >
                  <span className={styles.themeSwatchBanner} />
                  <span className={styles.themeSwatchAvatar} />
                  <span className={styles.themeSwatchLine} />
                  <span className={`${styles.themeSwatchLine} ${styles.themeSwatchLineShort}`} />
                  {selected && (
                    <span className={styles.themeSwatchCheck}>
                      <Check size={11} strokeWidth={3} />
                    </span>
                  )}
                  {locked && (
                    <span className={styles.themeSwatchLock}>
                      <Lock size={18} />
                    </span>
                  )}
                  {t.pro && (
                    <span className={styles.themeProBadge}>PRO</span>
                  )}
                </span>
                <span className={styles.themeName}>{t.name}</span>
              </button>
            );
          })}
        </div>

        {cardThemes.length > THEMES_INITIAL_COUNT && (
          <button
            type="button"
            className={styles.themesToggleBtn}
            onClick={() => setShowAllThemes((v) => !v)}
          >
            {showAllThemes ? (
              <>
                <ChevronUp size={13} /> ver menos temas
              </>
            ) : (
              <>
                <ChevronDown size={13} /> ver mais temas ({cardThemes.length - THEMES_INITIAL_COUNT})
              </>
            )}
          </button>
        )}

        <div className={styles.formSection}>
          Fundo do perfil
          {!isPro && <span className={styles.proHint}><Sparkles size={11} /> exclusivo PRO</span>}
        </div>
        <p className={styles.bgHint}>
          A cor de fundo da sua página é independente do tema do card — mistura como quiser.
        </p>
        <div className={styles.bgGrid}>
          {bgThemes.map((bg) => {
            const selected = values.bgTheme === bg.id;
            const locked = bg.pro && !isPro;
            return (
              <button
                key={bg.id}
                type="button"
                aria-pressed={selected}
                className={`${styles.bgOption} ${selected ? styles.bgOptionActive : ''}`}
                onClick={() => {
                  if (locked) {
                    toast('Esse fundo é exclusivo para assinantes PRO.');
                    return;
                  }
                  setValues((v) => ({ ...v, bgTheme: bg.id }));
                }}
                title={bg.name}
              >
                <span
                  className={styles.bgSwatch}
                  style={
                    bg.gradient
                      ? { background: bg.darkGradient }
                      : bg.dark
                        ? { background: `linear-gradient(135deg, ${bg.dark}, ${bg.light})` }
                        : undefined
                  }
                >
                  {selected && (
                    <span className={styles.themeSwatchCheck}>
                      <Check size={11} strokeWidth={3} />
                    </span>
                  )}
                  {locked && (
                    <span className={styles.themeSwatchLock}>
                      <Lock size={14} />
                    </span>
                  )}
                </span>
                <span className={styles.themeName}>{bg.name}</span>
              </button>
            );
          })}
        </div>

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
