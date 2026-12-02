import { useId } from 'react';
import styles from './BadgeArt.module.css';

const ROSETTE = (() => {
  const points = [];
  for (let i = 0; i < 24; i++) {
    const r = i % 2 === 0 ? 40 : 36;
    const a = (Math.PI * 2 * i) / 24 - Math.PI / 2;
    points.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(46 + r * Math.sin(a)).toFixed(2)}`);
  }
  return points.join(' ');
})();

const STAR = (() => {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 16 : 7;
    const a = (Math.PI * 2 * i) / 10 - Math.PI / 2;
    points.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(45 + r * Math.sin(a)).toFixed(2)}`);
  }
  return points.join(' ');
})();

const EMBLEM = {
  seedling: (
    <g>
      <path d="M50 60V45" />
      <path d="M50 49c-9 0-13-7-13-12 8 0 13 4 13 12Z" className={styles.solid} />
      <path d="M50 45c0-9 6-15 15-15 0 9-6 15-15 15Z" className={styles.solid} />
      <path d="M38 61h24" />
    </g>
  ),
  flame: (
    <path d="M50 27c6 9 14 13 14 23 0 9-6 14-14 14s-14-5-14-14c0-6 4-10 8-12 0 5 2 8 5 8 0-8-3-13 1-19Z" className={styles.solid} />
  ),
  calendar: (
    <g>
      <rect x="35" y="32" width="30" height="28" rx="3" />
      <path d="M35 40h30M42 28v7M58 28v7" />
      <path d="M43 50l5 5 9-10" />
    </g>
  ),
  cards: (
    <g>
      <rect x="40" y="30" width="24" height="30" rx="3" transform="rotate(10 52 45)" className={styles.soft} />
      <rect x="35" y="31" width="24" height="30" rx="3" className={styles.solid} />
      <path d="M41 40h12M41 46h8" className={styles.cut} />
    </g>
  ),
  pencil: (
    <g>
      <path d="M37 59l20-20 6 6-20 20-8 2Z" className={styles.solid} />
      <path d="M54 42l6 6" className={styles.cut} />
      <path d="M41 31l4 4 8-8" />
    </g>
  ),
  star: <polygon points={STAR} className={styles.solid} />,
  trophy: (
    <g>
      <path d="M39 30h22v9c0 8-5 13-11 13s-11-5-11-13Z" className={styles.solid} />
      <path d="M39 33h-5c0 6 3 9 6 9M61 33h5c0 6-3 9-6 9" />
      <path d="M50 52v6M42 62h16" />
      <path d="M45 37l3 3 6-6" className={styles.cut} />
    </g>
  ),
  podium: (
    <g>
      <rect x="44" y="40" width="12" height="22" rx="1" className={styles.solid} />
      <rect x="32" y="48" width="12" height="14" rx="1" className={styles.soft} />
      <rect x="56" y="52" width="12" height="10" rx="1" className={styles.soft} />
      <path d="M50 27l2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7Z" className={styles.solid} />
    </g>
  ),
  medal: (
    <g>
      <path d="M41 28l6 12M59 28l-6 12" />
      <circle cx="50" cy="50" r="11" className={styles.solid} />
      <circle cx="50" cy="50" r="6" className={styles.cut} />
    </g>
  ),
  shield: (
    <g>
      <path d="M50 29l14 6v11c0 9-6 15-14 19-8-4-14-10-14-19V35Z" className={styles.solid} />
      <path d="M44 47l5 5 8-9" className={styles.cut} />
    </g>
  ),
  target: (
    <g>
      <circle cx="50" cy="46" r="15" />
      <circle cx="50" cy="46" r="9" />
      <circle cx="50" cy="46" r="3.5" className={styles.solid} />
      <path d="M50 46l13-13M58 31h5v5" />
    </g>
  )
};

export const BADGE_ICONS = [
  ['MAM_CAY', 'seedling', 'Mầm cây'], ['NGON_LUA', 'flame', 'Ngọn lửa'], ['LICH', 'calendar', 'Lịch'], ['THE', 'cards', 'Thẻ học'],
  ['BUT', 'pencil', 'Bút'], ['NGOI_SAO', 'star', 'Ngôi sao'], ['CUP', 'trophy', 'Cúp'], ['BUC', 'podium', 'Bục vinh quang'],
  ['HUY_CHUONG', 'medal', 'Huy chương'], ['KHIEN', 'shield', 'Khiên'], ['MUC_TIEU', 'target', 'Mục tiêu'],
];
export const BADGE_COLORS = [
  ['XANH_DUONG', 'primary', 'Xanh dương'], ['XANH_LA', 'secondary', 'Xanh lá'], ['DO', 'favorite', 'Đỏ'],
  ['VANG', 'accent', 'Vàng'], ['CAM', 'orange', 'Cam'],
];
const ICON_OF = Object.fromEntries(BADGE_ICONS.map(([key, emblem]) => [key, emblem]));
const COLOR_OF = Object.fromEntries(BADGE_COLORS.map(([key, tone]) => [key, tone]));


const BY_CODE = {
  BUOC_DAU: ['seedling', 'secondary'],
  CHUOI_3: ['flame', 'favorite'],
  CHUOI_7: ['calendar', 'favorite'],
  ON_100: ['cards', 'primary'],
  LUYEN_10: ['pencil', 'secondary'],
  DIEM_500: ['star', 'accent'],
  TOP_10_TUAN: ['medal', 'primary'],
  TOP_3_TUAN: ['podium', 'accent'],
  QUAN_QUAN_TUAN: ['trophy', 'accent']
};

const BY_KIND = {
  TONG_LUOT_ON: ['cards', 'primary'],
  CHUOI_NGAY: ['flame', 'favorite'],
  TONG_BAI_LUYEN: ['pencil', 'secondary'],
  TONG_DIEM: ['star', 'accent'],
  XEP_HANG_TUAN: ['trophy', 'accent'],
  LUOT_ON: ['target', 'primary']
};

export function badgeLook(badge) {
  if (ICON_OF[badge?.bieuTuong] && COLOR_OF[badge?.mauSac]) return [ICON_OF[badge.bieuTuong], COLOR_OF[badge.mauSac]];
  return BY_CODE[badge?.ma] || BY_KIND[badge?.loaiDieuKien] || ['shield', 'primary'];
}

const SPARKS = [[14, 24, 0], [86, 34, 0.5], [20, 66, 1], [82, 72, 1.5]];

export function BadgeArt({ badge, earned = true, size = 88, number, celebrate = false, delay = 0 }) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [emblem, tone] = badgeLook(badge);
  const label = number ?? (badge?.nguong > 1 ? badge.nguong : null);
  const seed = [...String(badge?.ma || raw)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const style = { '--stamp-delay': `${delay}ms`, '--shine-delay': `${(seed % 9) * 0.6 + 1}s` };
  return (
    <svg
      className={`${styles.art} ${styles[tone]}${earned ? ` ${styles.earned}` : ` ${styles.locked}`}${celebrate && earned ? ` ${styles.celebrate}` : ''}`}
      viewBox="0 0 100 112"
      width={size}
      height={size * 1.12}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={`${raw}c`}><polygon points={ROSETTE} /></clipPath>
        <linearGradient id={`${raw}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".28" />
        </linearGradient>
        <linearGradient id={`${raw}s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className={styles.medal}>
        <path d="M36 70 26 106l12-6 8 10 8-34Z" className={styles.ribbon} />
        <path d="M64 70l10 36-12-6-8 10-8-34Z" className={styles.ribbon} />
        <polygon points={ROSETTE} className={styles.rosette} />
        {earned && <polygon points={ROSETTE} fill={`url(#${raw}b)`} className={styles.bevel} />}
        <circle cx="50" cy="46" r="29" className={styles.face} />
        <circle cx="50" cy="46" r="25" className={styles.ring} />
        <g className={styles.emblem}>{EMBLEM[emblem]}</g>
        {earned && (
          <g clipPath={`url(#${raw}c)`} className={styles.shine}>
            <g transform="rotate(22 50 46)"><rect x="-30" y="-20" width="22" height="150" fill={`url(#${raw}s)`} className={styles.shineBar} /></g>
          </g>
        )}
        {label !== null && label !== undefined && (
          <g>
            <rect x="30" y="76" width="40" height="15" rx="2" className={styles.band} />
            <text x="50" y="87.5" textAnchor="middle" className={styles.num}>{label}</text>
          </g>
        )}
      </g>
      {celebrate && earned && SPARKS.map(([x, y, d]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y - 5}l1.3 3.7 3.7 1.3-3.7 1.3-1.3 3.7-1.3-3.7-3.7-1.3 3.7-1.3Z`} className={styles.spark} style={{ animationDelay: `${d}s` }} />
      ))}
      {!earned && (
        <g className={styles.lock}>
          <circle cx="80" cy="16" r="12" />
          <rect x="74" y="15" width="12" height="9" rx="1.5" className={styles.lockBody} />
          <path d="M76.5 15v-3a3.5 3.5 0 0 1 7 0v3" className={styles.lockShackle} />
        </g>
      )}
    </svg>
  );
}
