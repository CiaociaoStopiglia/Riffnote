// src/app/components/profile/ProfileCard.jsx
'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { Dropdown } from 'antd';
import toast from 'react-hot-toast';
import {
  Camera,
  Ellipsis,
  Globe,
  MapPin,
  Music2,
  Pencil,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import AvatarFrame from '../AvatarFrame';
import { optimizeCloudinaryUrl } from '../../lib/cloudinary';
import { cardThemeStyle } from '../../lib/cardThemes';
import { LINK_KINDS, buildLinkUrl, websiteLabel, profileHref } from '../../lib/profileFields';
import { isProUser } from '../../lib/pro';
import { profileFlair } from '../../lib/rewards';
import { BRAND_ICONS } from './BrandIcons';
import ProBadge from './ProBadge';
import VerifiedDisc from './VerifiedDisc';
import styles from './ProfileShell.module.css';

/**
 * Card do perfil (banner + avatar sobreposto + infos + conexões).
 * Serve tanto pro próprio perfil (isOwner: editar, trocar fotos) quanto
 * pro perfil de outra pessoa (seguir).
 */
export default function ProfileCard({
  profile,
  badge,
  verified = false,
  isOwner = false,
  extraInfo = null,
  onEdit,
  onOpenFollowList,
  following = false,
  followBusy = false,
  onToggleFollow,
  onAvatarFile,
  onBannerFile,
  uploadingAvatar = false,
  uploadingBanner = false,
  menuItems = [],
}) {
  const avatarInput = useRef(null);
  const bannerInput = useRef(null);

  const name = profile.displayName || 'Sem nome';
  const links = profile.links || {};
  const socials = LINK_KINDS.map((k) => ({ ...k, url: buildLinkUrl(k.key, links[k.key]) })).filter((k) => k.url);
  const website = buildLinkUrl('website', links.website);
  const hasConnections = website || socials.length > 0;
  const themeStyle = cardThemeStyle(profile.cardTheme);
  const flair = profileFlair(profile); // título e tag ganhos em Rewards

  function copyProfileLink() {
    const url = `${window.location.origin}${profileHref(profile)}`;
    navigator.clipboard
      ?.writeText(url)
      .then(() => toast.success('Link do perfil copiado.'))
      .catch(() => toast.error('Não consegui copiar o link.'));
  }

  const dropdownItems = [
    { key: 'copy', label: 'Copiar link do perfil', onClick: copyProfileLink },
    ...menuItems.map((item, i) => ({
      key: `extra-${i}`,
      label: item.href ? <Link href={item.href}>{item.label}</Link> : item.label,
      onClick: item.onClick,
    })),
  ];

  return (
    <section className={`${styles.card} ${themeStyle ? styles.cardThemed : ''}`} style={themeStyle || undefined}>
      <div
        className={styles.cardBanner}
        style={profile.bannerURL ? { backgroundImage: `url(${optimizeCloudinaryUrl(profile.bannerURL)})` } : undefined}
      >
        {isOwner && (
          <>
            <button
              type="button"
              className={styles.bannerBtn}
              onClick={() => bannerInput.current?.click()}
              disabled={uploadingBanner}
              title="Trocar banner"
            >
              <Camera size={13} /> {uploadingBanner ? 'Enviando…' : 'Banner'}
            </button>
            <input
              ref={bannerInput}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) onBannerFile?.(file);
              }}
            />
          </>
        )}
      </div>

      <div className={styles.cardTop}>
        <div className={styles.cardAvatar}>
          <AvatarFrame frame={profile.avatarFrame}>
            <div className={styles.avatarCircle}>
              {profile.photoURL ? (
                <img src={profile.photoURL} alt={name} />
              ) : (
                <span>{name.charAt(0).toUpperCase()}</span>
              )}
            </div>
          </AvatarFrame>
          {isOwner && (
            <>
              <button
                type="button"
                className={styles.avatarBtn}
                onClick={() => avatarInput.current?.click()}
                disabled={uploadingAvatar}
                title="Trocar foto"
              >
                <Camera size={13} />
              </button>
              <input
                ref={avatarInput}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) onAvatarFile?.(file);
                }}
              />
            </>
          )}
        </div>

        <div className={styles.cardActions}>
          <Dropdown menu={{ items: dropdownItems }} trigger={['click']} placement="bottomRight">
            <button type="button" className={styles.roundBtn} aria-label="Mais opções">
              <Ellipsis size={18} />
            </button>
          </Dropdown>
          {isOwner ? (
            <button type="button" className={styles.pillBtn} onClick={onEdit}>
              <Pencil size={14} /> Editar perfil
            </button>
          ) : (
            <button
              type="button"
              className={`${styles.pillBtn} ${following ? styles.pillBtnGhost : ''}`}
              onClick={onToggleFollow}
              disabled={followBusy}
            >
              {following ? <UserCheck size={15} /> : <UserPlus size={15} />}
              {following ? 'Seguindo' : 'Seguir'}
            </button>
          )}
        </div>
      </div>

      <div className={styles.cardBody}>
        {flair.title && <p className={styles.flairTitle}>{flair.title.text}</p>}
        <h1 className={styles.cardName}>
          <span>{name}</span>
          {verified && (
            <span
              className={styles.verified}
              role="img"
              aria-label="Conta verificada"
            >
              <VerifiedDisc />
            </span>
          )}
          {isProUser(profile) && <ProBadge person={profile} />}
          {badge && <span className={styles.profileBadgePill}>{badge}</span>}
          {flair.tag && (
            <span className={styles.flairTag} title="Ganho em Rewards">
              {flair.tag.text}
            </span>
          )}
        </h1>

        <div className={styles.cardHandle}>
          {profile.username ? (
            <span>@{profile.username}</span>
          ) : isOwner ? (
            <button type="button" className={styles.inlineLink} onClick={onEdit}>
              escolher seu @
            </button>
          ) : null}
          {profile.pronouns && (
            <>
              {profile.username || isOwner ? <span className={styles.dot}>•</span> : null}
              <span>{profile.pronouns}</span>
            </>
          )}
        </div>

        {/* Os números principais, logo abaixo do nome */}
        <div className={styles.cardStats}>
          <div>
            <strong>{profile.ratingsCount || 0}</strong>
            <span>avaliados</span>
          </div>
          <button type="button" onClick={() => onOpenFollowList?.('followers')} title="Ver quem te segue">
            <strong>{profile.followersCount || 0}</strong>
            <span>seguidores</span>
          </button>
          <button type="button" onClick={() => onOpenFollowList?.('following')} title="Ver quem você segue">
            <strong>{profile.followingCount || 0}</strong>
            <span>seguindo</span>
          </button>
        </div>

        {profile.bio ? (
          <p className={styles.cardBio}>{profile.bio}</p>
        ) : isOwner ? (
          <button type="button" className={styles.inlineLink} onClick={onEdit}>
            + escrever uma bio
          </button>
        ) : null}

        {(profile.location || profile.favoriteGenre) && (
          <div className={styles.metaLine}>
            {profile.location && (
              <span>
                <MapPin size={14} /> {profile.location}
              </span>
            )}
            {profile.favoriteGenre && (
              <span>
                <Music2 size={14} /> {profile.favoriteGenre}
              </span>
            )}
          </div>
        )}

        {extraInfo && <div className={styles.metaExtra}>{extraInfo}</div>}

        {hasConnections ? (
          <div className={styles.socialRow}>
            {website && (
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialBtn}
                title={websiteLabel(links.website)}
                aria-label="Site"
              >
                <Globe size={17} />
              </a>
            )}
            {socials.map((s) => {
              const Icon = BRAND_ICONS[s.key];
              return (
                <a
                  key={s.key}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialBtn}
                  title={s.label}
                  aria-label={s.label}
                >
                  <Icon />
                </a>
              );
            })}
          </div>
        ) : isOwner ? (
          <button type="button" className={styles.inlineLink} onClick={onEdit}>
            + adicionar suas redes
          </button>
        ) : null}
      </div>
    </section>
  );
}
