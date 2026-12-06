'use client';
import { AvatarImage } from '@/components/ui/AvatarImage';
import styles from './ProfileParts.module.css';

const sizes = { sm: 48, md: 72, lg: 104 };

export function ProfileAvatar({ src, name, tier, size = 'lg' }) {
  return (
    <span className={`${styles.ring} ${styles[size]}`} data-plate={tier || 'none'} aria-hidden="true">
      <span className={styles.avatar}><AvatarImage src={src} name={name} size={sizes[size]} /></span>
    </span>
  );
}
