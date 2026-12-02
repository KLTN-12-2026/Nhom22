'use client';
import { BadgeArt, BADGE_COLORS, BADGE_ICONS } from '@/components/engagement/BadgeArt';
import styles from './page.module.css';

export function LookPicker({ value, owners, onChange, error }) {
  const color = value.mauSac || BADGE_COLORS[0][0];
  const ownerOf = (icon, tone) => owners.get(`${icon}:${tone}`);
  const taken = owners.get(`${value.bieuTuong}:${value.mauSac}`);
  return (
    <fieldset className={styles.look} aria-describedby="look-hint">
      <legend>Kiểu dáng <span aria-hidden="true">*</span></legend>
      <div className={styles.lookColors} role="radiogroup" aria-label="Màu">
        {BADGE_COLORS.map(([key, tone, label]) => (
          <button key={key} type="button" role="radio" aria-checked={value.mauSac === key} className={`${styles.swatch} ${styles[`tone_${tone}`]}`}
            onClick={() => onChange({ bieuTuong: value.bieuTuong, mauSac: key })} title={label}>
            <span className="sr-only">{label}</span>
          </button>
        ))}
      </div>
      <div className={styles.lookIcons} role="radiogroup" aria-label="Biểu tượng">
        {BADGE_ICONS.map(([key, , label]) => {
          const owner = ownerOf(key, color);
          const checked = value.bieuTuong === key && value.mauSac === color;
          return (
            <button key={key} type="button" role="radio" aria-checked={checked} disabled={!!owner}
              className={`${styles.lookIcon} ${owner ? styles.lookTaken : ''}`}
              title={owner ? `${label} · đã dùng cho “${owner}”` : label}
              onClick={() => onChange({ bieuTuong: key, mauSac: color })}>
              <BadgeArt badge={{ bieuTuong: key, mauSac: color }} size={40} number={null} earned={!owner} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
      <p id="look-hint" className={error || taken ? 'adm-error' : 'adm-hint'}>
        {error || (taken ? `Kiểu này đã dùng cho “${taken}”. Chọn kiểu khác.` : 'Mỗi cặp biểu tượng và màu chỉ dùng cho một mục. Ô mờ là kiểu đã có chủ.')}
      </p>
    </fieldset>
  );
}
