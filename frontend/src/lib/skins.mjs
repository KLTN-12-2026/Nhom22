export const DEFAULT_SKIN = 'MAC_DINH';

export const SKIN_GROUPS = [
  { key: 'CO_BAN', label: 'Cơ bản' },
  { key: 'PHONG_CANH', label: 'Phong cảnh' },
  { key: 'DONG_VAT', label: 'Động vật' },
  { key: 'DIEN_ANH', label: 'Điện ảnh' },
  { key: 'NHAN_VAT', label: 'Nhân vật' },
  { key: 'LE_HOI', label: 'Lễ hội' },
];

export function skinSlug(code) {
  return String(code || DEFAULT_SKIN).toLowerCase().replace(/_/g, '-');
}

export function skinCode(slug) {
  return String(slug || 'mac-dinh').toUpperCase().replace(/-/g, '_');
}

export function groupThemes(list = []) {
  return SKIN_GROUPS.map(group => ({ ...group, items: list.filter(item => item.nhom === group.key) })).filter(group => group.items.length);
}

export function formatDay(value) {
  if (!value) return '';
  const [, m, d] = String(value).split('-');
  return `${d}/${m}`;
}

const MOTIF_OF = {
  'mac-dinh': 'check', 'bang-xanh': 'board', 'rung-thong': 'pine', 'bien-chieu': 'sun', 'ruong-bac-thang': 'terraces', 'pho-hoi': 'lantern',
  'mua-thu': 'leaf', 'hoa-anh-dao': 'sakura', 'meo-luoi': 'cat', 'canh-cut': 'penguin', 'cho-corgi': 'paw', 'nhen-du-to': 'web', rong: 'cloud',
  'gau-truc': 'bamboo', 'khung-long': 'dino', 'dai-duong': 'whale', 'rap-chieu': 'reel', 'tham-tu': 'lens', pixel: 'pixel', 'muc-ninja': 'shuriken',
  'muc-phi-hanh-gia': 'rocket', robot: 'robot', tet: 'mai', valentine: 'heart', 'trung-thu': 'moon', 'nha-giao': 'book', halloween: 'pumpkin',
  noel: 'snow', 'thieu-nhi': 'balloon', 'phu-nu': 'rose',
};

const MOTIFS = {
  check: '<circle cx="32" cy="32" r="26" pathLength="1"/><path pathLength="1" d="M19 33l9 9 17-19"/>',
  board: '<rect x="8" y="12" width="48" height="34" rx="2" pathLength="1"/><path pathLength="1" d="M14 54h36M18 26c4-4 8 4 12 0s8 4 12 0M18 36h16"/>',
  pine: '<path pathLength="1" d="M18 54L30 12l12 42zM30 54v6M24 34h12M21 44h18"/><path pathLength="1" d="M42 54l8-26 8 26zM50 54v4"/>',
  sun: '<circle cx="32" cy="34" r="12" pathLength="1"/><path pathLength="1" d="M4 46h56M8 53c6-3 10 3 16 0s10 3 16 0 10 3 16 0M32 15V8M18 21l-5-5M46 21l5-5"/>',
  terraces: '<path pathLength="1" d="M4 54c14-8 42-8 56 0M8 44c12-7 36-7 48 0M12 34c10-6 30-6 40 0M18 24c8-5 20-5 28 0M25 15c4-3 10-3 14 0"/>',
  lantern: '<path pathLength="1" d="M32 4v8M26 12h12M24 18c-6 6-6 22 0 28h16c6-6 6-22 0-28zM24 18h16M24 46h16M28 46v6h8v-6M32 52v8M32 18v28"/>',
  leaf: '<path pathLength="1" d="M32 60V30M32 6c-3 7-11 9-17 7 2 6-1 11-8 14 7 2 9 7 7 12 7-2 13 0 18 6 5-6 11-8 18-6-2-5 0-10 7-12-7-3-10-8-8-14-6 2-14 0-17-7z"/>',
  sakura: '<circle cx="32" cy="32" r="4" pathLength="1"/><path pathLength="1" d="M32 27c-6-8-4-17 0-20 4 3 6 12 0 20M37 30c6-7 15-8 18-4-2 5-10 9-18 4M36 36c9 3 13 11 10 15-5 1-12-5-10-15M28 36c-9 3-13 11-10 15 5 1 12-5 10-15M27 30c-6-7-15-8-18-4 2 5 10 9 18 4"/>',
  cat: '<path pathLength="1" d="M8 48c0-14 12-24 26-24s22 10 22 20c0 6-4 10-10 10H14c-4 0-6-2-6-6zM40 24l4-9 5 10M50 28l6-6v9M42 42c2 2 6 2 8 0M12 52c-6 0-7-6-3-8"/>',
  penguin: '<path pathLength="1" d="M32 6c-9 0-14 8-14 18v14c0 10 6 18 14 18s14-8 14-18V24c0-10-5-18-14-18zM25 27c0-6 3-10 7-10s7 4 7 10v12c0 6-3 10-7 10s-7-4-7-10zM29 22l3 3 3-3M24 58h6M34 58h6"/>',
  paw: '<ellipse cx="32" cy="43" rx="12" ry="10" pathLength="1"/><circle cx="15" cy="29" r="5" pathLength="1"/><circle cx="25" cy="17" r="5" pathLength="1"/><circle cx="39" cy="17" r="5" pathLength="1"/><circle cx="49" cy="29" r="5" pathLength="1"/>',
  web: '<path pathLength="1" d="M4 4l56 14M4 4l48 48M4 4l14 56"/><path pathLength="1" d="M22.5 8.6Q18 13 19.8 19.8Q13 18 8.6 22.5M37.6 12.4Q30 22 32.8 32.8Q22 30 12.4 37.6M54.4 16.6Q44 32 47.2 47.2Q32 44 16.6 54.4"/><path pathLength="1" d="M47 47v9"/><circle cx="47" cy="58" r="2" pathLength="1"/>',
  cloud: '<path pathLength="1" d="M6 42c0-8 8-12 14-8 0-10 12-14 18-6 4-6 16-4 16 6 6 0 8 8 2 10H8c-2 0-2-2-2-2zM20 34c4-4 10-2 10 4M38 28c4-2 8 0 8 6M14 52c4-4 10 0 6 4M36 52c6-4 14 0 8 6"/>',
  bamboo: '<path pathLength="1" d="M22 60V4M19 18h6M19 34h6M19 50h6M42 60V10M39 24h6M39 42h6M22 26c6-4 12-4 16-2M22 26c4 4 10 6 14 4M42 18c6-6 14-6 18-4M42 34c-6-4-12-4-16 0"/>',
  dino: '<path pathLength="1" d="M6 48c4-10 14-14 26-14 8 0 12-6 12-14 0-6 4-10 10-10 4 0 6 4 4 8l-6 2M44 26c0 14-6 22-18 22M14 48v10M26 48v10M6 48c-4 0-5-4-3-7M22 34l4-6 4 6 4-6 4 6"/>',
  whale: '<path pathLength="1" d="M6 36c0-10 12-16 26-16 14 0 22 8 22 16 0 4-2 6-6 6H12c-4 0-6-2-6-6zM54 32c2-6 6-8 8-6-2 2-2 6-8 8M4 53c6-3 10 3 16 0s10 3 16 0 10 3 16 0 6 3 8 0M30 20c0-4 2-8 0-12M30 13c-3-2-5 0-6 2M30 13c3-2 5 0 6 2"/><circle cx="18" cy="29" r="1.5" pathLength="1"/>',
  reel: '<circle cx="32" cy="32" r="26" pathLength="1"/><circle cx="32" cy="32" r="4" pathLength="1"/><circle cx="32" cy="16" r="6" pathLength="1"/><circle cx="32" cy="48" r="6" pathLength="1"/><circle cx="16" cy="32" r="6" pathLength="1"/><circle cx="48" cy="32" r="6" pathLength="1"/>',
  lens: '<circle cx="26" cy="26" r="16" pathLength="1"/><path pathLength="1" d="M38 38l20 20M18 22c2-4 6-6 10-6"/>',
  pixel: '<path pathLength="1" d="M12 16h12v4h4v4h8v-4h4v-4h12v4h4v16h-4v4h-4v4h-4v4h-4v4h-4v4h-4v-4h-4v-4h-4v-4h-4v-4h-4v-4H8V20h4z"/>',
  shuriken: '<path pathLength="1" d="M32 4l6 22 22 6-22 6-6 22-6-22-22-6 22-6z"/><circle cx="32" cy="32" r="4" pathLength="1"/>',
  rocket: '<path pathLength="1" d="M32 4c10 8 12 22 8 36H24c-4-14-2-28 8-36zM24 40l-8 10 10-2M40 40l8 10-10-2M28 48c0 6 4 10 4 12 0-2 4-6 4-12"/><circle cx="32" cy="22" r="5" pathLength="1"/>',
  robot: '<rect x="14" y="18" width="36" height="28" rx="4" pathLength="1"/><circle cx="25" cy="31" r="4" pathLength="1"/><circle cx="39" cy="31" r="4" pathLength="1"/><path pathLength="1" d="M26 40h12M32 18V8M28 8h8M14 28H8v8h6M50 28h6v8h-6M22 46v10M42 46v10"/>',
  mai: '<circle cx="32" cy="18" r="9" pathLength="1"/><circle cx="45" cy="28" r="9" pathLength="1"/><circle cx="40" cy="44" r="9" pathLength="1"/><circle cx="24" cy="44" r="9" pathLength="1"/><circle cx="19" cy="28" r="9" pathLength="1"/><circle cx="32" cy="32" r="4" pathLength="1"/>',
  heart: '<path pathLength="1" d="M32 54C14 42 6 32 6 22c0-8 6-14 13-14 6 0 10 4 13 9 3-5 7-9 13-9 7 0 13 6 13 14 0 10-8 20-26 32z"/>',
  moon: '<path pathLength="1" d="M40 8a24 24 0 1 0 16 36A20 20 0 0 1 40 8z"/><path pathLength="1" d="M14 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>',
  book: '<path pathLength="1" d="M32 16c-8-6-18-6-26-4v40c8-2 18-2 26 4 8-6 18-6 26-4V12c-8-2-18-2-26 4zM32 16v40M12 22c5-1 10-1 14 1M12 30c5-1 10-1 14 1M38 23c4-2 9-2 14-1M38 31c4-2 9-2 14-1"/>',
  pumpkin: '<path pathLength="1" d="M32 18c-14 0-24 8-24 20s10 18 24 18 24-6 24-18-10-20-24-20zM32 18c-6 0-10 10-10 19s4 19 10 19 10-10 10-19-4-19-10-19zM32 18v-8c2-2 6-2 8 0"/>',
  snow: '<path pathLength="1" d="M32 4v56M8 18l48 28M8 46l48-28M26 8l6 6 6-6M26 56l6-6 6 6M8 26l8-2-2-8M56 38l-8 2 2 8M8 38l8 2-2 8M56 26l-8-2 2-8"/>',
  balloon: '<path pathLength="1" d="M32 6c-10 0-18 8-18 18 0 12 10 22 18 22s18-10 18-22c0-10-8-18-18-18zM29 46h6l-3 4zM32 50c-4 4 4 6 0 10M22 18c2-4 5-6 8-6"/>',
  rose: '<path pathLength="1" d="M32 30c-4 0-6-3-4-6 3-3 9-1 9 4 0 6-8 8-12 4-5-5-1-14 7-14 9 0 13 9 9 16-4 6-14 8-20 3M32 34v26M32 46c-6-6-14-4-16 0 6 2 12 2 16 0M32 52c6-6 12-6 14-2-4 2-10 4-14 2"/>',
};

export function skinMotif(slug) {
  return MOTIFS[MOTIF_OF[slug] || 'check'];
}
