export const MUC_EVENT = 'vocab:muc';
export const NAME_KEY = 'vocab:mascot:name';
export const DEFAULT_NAME = 'Mực';

function emit(detail) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(MUC_EVENT, { detail }));
}

export function mucSay(text, mood = 'wave', ttl = 5200, opts = {}) {
  emit({ type: 'say', text, mood, ttl, ...opts });
}

export function mucCelebrate(text, ttl = 5200, opts = {}) {
  emit({ type: 'say', text, mood: 'success', ttl, priority: 'high', ...opts });
}

export function mucSuggest({ text, mood = 'wave', ttl = 12000, topic, priority = 'normal', actions = [], once = false }) {
  emit({ type: 'say', text, mood, ttl, topic, priority, actions, once });
}

export function mucOpen() {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(MUC_EVENT, { detail: { type: 'open' } }));
}

export function mucMood(mood) {
  emit({ type: 'mood', mood });
}

export function mucTip(text) {
  emit({ type: 'tip', text: text || null });
}

export function mucReview(correct, info = {}) {
  emit({ type: 'review', correct: !!correct, tu: info.tu || null, theId: info.theId || null });
}

export function mucContext(context) {
  emit({ type: 'context', context: context || null });
}

export function mucAsk(tu, focus = 'explain', cau = null) {
  emit({ type: 'ask', tu, focus, cau });
}

export function mucActivity(kind) {
  emit({ type: 'activity', kind });
}

export function readMucName() {
  try {
    const stored = localStorage.getItem(NAME_KEY);
    return stored?.trim() ? stored.trim().slice(0, 24) : DEFAULT_NAME;
  } catch {
    return DEFAULT_NAME;
  }
}

export function saveMucName(value) {
  const name = (value || '').trim().replace(/\s+/gu, ' ').slice(0, 24);
  localStorage.setItem(NAME_KEY, name || DEFAULT_NAME);
  emit({ type: 'name', name: name || DEFAULT_NAME });
  return name || DEFAULT_NAME;
}

export const SELECT_KEY = 'vocab:muc:select-lookup';
export const COLLAPSED_KEY = 'vocab:mascot:collapsed';

export function readMucSettings() {
  try {
    const stored = localStorage.getItem(COLLAPSED_KEY);
    const mid = window.innerWidth >= 640 && window.innerWidth < 1100;
    return { selectLookup: localStorage.getItem(SELECT_KEY) !== 'false', collapsed: stored === null ? mid : stored === 'true' };
  } catch {
    return { selectLookup: true, collapsed: false };
  }
}

export function saveMucSettings(patch) {
  if ('selectLookup' in patch) localStorage.setItem(SELECT_KEY, String(!!patch.selectLookup));
  if ('collapsed' in patch) localStorage.setItem(COLLAPSED_KEY, String(!!patch.collapsed));
  emit({ type: 'settings' });
}

export const SKIN_KEY = 'vocab:mascot:skin';
export const SKIN_AUTO_KEY = 'vocab:mascot:skin-auto';

export const MUC_SKINS = [
  { id: 'muc', label: 'Mực gốc', note: 'Bút chì và trang giấy', group: 'Hằng ngày' },
  { id: 'gau-truc', label: 'Gấu trúc', note: 'Mũ tai gấu tròn xoe', group: 'Hằng ngày' },
  { id: 'tham-tu', label: 'Thám tử', note: 'Kính lúp săn từ khó', group: 'Hằng ngày' },
  { id: 'rap-chieu', label: 'Đạo diễn', note: 'Cầm máy quay', group: 'Hằng ngày' },
  { id: 'khung-long', label: 'Nhà thám hiểm', note: 'Mũ rừng và ống nhòm', group: 'Phiêu lưu' },
  { id: 'dai-duong', label: 'Thợ lặn', note: 'Kính lặn biển sâu', group: 'Phiêu lưu' },
  { id: 'phi-hanh-gia', label: 'Phi hành gia', note: 'Bộ đồ vũ trụ', group: 'Phiêu lưu' },
  { id: 'pixel', label: 'Pixel 8-bit', note: 'Mực kiểu game cổ điển', group: 'Phong cách' },
  { id: 'robot', label: 'Robot', note: 'Mực phiên bản máy', group: 'Phong cách' },
  { id: 'nha-giao', label: 'Áo dài', note: 'Dịp 20/11', group: 'Dịp lễ' },
  { id: 'tet', label: 'Áo dài Tết', note: 'Đỏ thắm ngày Tết', group: 'Dịp lễ' },
  { id: 'phu-nu', label: 'Hoa hồng', note: 'Dịp 8/3 và 20/10', group: 'Dịp lễ' },
  { id: 'thieu-nhi', label: 'Bóng bay', note: 'Dịp 1/6', group: 'Dịp lễ' },
  { id: 'noel', label: 'Noel', note: 'Mũ ông già Noel', group: 'Dịp lễ' }
];

const SKIN_IDS = new Set(MUC_SKINS.map(skin => skin.id));

const SEASONS = [
  { skin: 'noel', from: [12, 15], to: [12, 31] },
  { skin: 'tet', from: [1, 20], to: [2, 20] },
  { skin: 'phu-nu', from: [3, 5], to: [3, 9] },
  { skin: 'thieu-nhi', from: [5, 29], to: [6, 3] },
  { skin: 'phu-nu', from: [10, 17], to: [10, 21] },
  { skin: 'nha-giao', from: [11, 15], to: [11, 21] }
];

export function seasonalSkin(date = new Date()) {
  const key = (date.getMonth() + 1) * 100 + date.getDate();
  const hit = SEASONS.find(season => key >= season.from[0] * 100 + season.from[1] && key <= season.to[0] * 100 + season.to[1]);
  return hit ? hit.skin : null;
}

export function seasonInfo(date = new Date()) {
  const key = (date.getMonth() + 1) * 100 + date.getDate();
  const start = season => season.from[0] * 100 + season.from[1];
  const fmt = ([m, d]) => `${d}/${m}`;
  const now = SEASONS.find(season => key >= start(season) && key <= season.to[0] * 100 + season.to[1]);
  if (now) return { active: true, skin: now.skin, range: `${fmt(now.from)}–${fmt(now.to)}` };
  const upcoming = [...SEASONS].sort((x, y) => start(x) - start(y)).find(season => start(season) > key) || [...SEASONS].sort((x, y) => start(x) - start(y))[0];
  return { active: false, skin: upcoming.skin, range: `${fmt(upcoming.from)}–${fmt(upcoming.to)}` };
}

export function readMucSkin(date = new Date()) {
  let chosen = 'muc';
  let auto = true;
  try {
    const stored = localStorage.getItem(SKIN_KEY);
    if (SKIN_IDS.has(stored)) chosen = stored;
    auto = localStorage.getItem(SKIN_AUTO_KEY) !== 'false';
  } catch {}
  const season = auto ? seasonalSkin(date) : null;
  return { skin: season || chosen, chosen, auto, season };
}

export function saveMucSkin(patch) {
  if ('skin' in patch && SKIN_IDS.has(patch.skin)) localStorage.setItem(SKIN_KEY, patch.skin);
  if ('auto' in patch) localStorage.setItem(SKIN_AUTO_KEY, String(!!patch.auto));
  emit({ type: 'settings' });
}

const VOICES = {
  muc: { sound: 'mucChirp', cheer: '', win: 'Tuyệt!', poke: ['Ơ, nhột!', 'Hihi, đừng chọc nữa mà!', 'Hứ, {ten} dỗi rồi 😤'], launch: null },
  'gau-truc': { sound: 'mucSoft', cheer: 'Ụm ụm… ', win: 'Gấu trúc vỗ tay!', poke: ['Gấu trúc đang nhai tre mà…', 'Ụm, đừng lay nữa!', 'Hứ, gấu trúc ngủ đông luôn 😤'], launch: 'Gấu trúc lăn vào bài nào!' },
  'tham-tu': { sound: 'mucChirp', cheer: 'Hừm… ', win: 'Vụ án đã được phá!', poke: ['Bạn đang xóa dấu vết à?', 'Đừng chọc thám tử khi đang phá án!', 'Hứ, bạn là nghi phạm số 1 😤'], launch: 'Bắt đầu điều tra vùng từ mới!' },
  'rap-chieu': { sound: 'mucGiggle', cheer: 'Action! ', win: 'Cắt! Cảnh này hoàn hảo!', poke: ['Đang quay mà!', 'Cắt cắt! Đừng chọc diễn viên!', 'Hứ, đạo diễn đình công 😤'], launch: 'Máy quay chạy… Action!' },
  'khung-long': { sound: 'mucChirp', cheer: 'Ồ, phát hiện mới! ', win: 'Kho báu từ vựng là đây!', poke: ['Suỵt, có khủng long gần đây!', 'Đừng làm rơi bản đồ!', 'Hứ, mình đi thám hiểm một mình 😤'], launch: 'Lên đường thám hiểm!' },
  'dai-duong': { sound: 'mucDive', cheer: 'Blub blub… ', win: 'Tìm được ngọc trai rồi!', poke: ['Blub? Ai gõ kính lặn thế?', 'Đừng làm lộ bong bóng khí!', 'Hứ, lặn sâu không lên nữa 😤'], launch: 'Lặn sâu vào bài học!' },
  'phi-hanh-gia': { sound: 'mucBell', cheer: 'Houston, ', win: 'Hạ cánh an toàn!', poke: ['Không trọng lực, chọc là trôi đó!', 'Trạm kiểm soát ơi, có người chọc!', 'Hứ, mình bay ra ngoài vũ trụ 😤'], launch: '3… 2… 1… Phóng!' },
  pixel: { sound: 'mucPixel', cheer: '', win: 'LEVEL UP!', poke: ['+1 HP… à không, -1 HP!', 'Combo chọc x3!', 'GAME OVER… mình dỗi 😤'], launch: 'PRESS START!' },
  robot: { sound: 'mucRobot', cheer: 'Bíp bíp. ', win: 'Bíp! Nhiệm vụ hoàn tất.', poke: ['Bíp? Phát hiện va chạm.', 'Cảnh báo: chọc quá nhiều lần.', 'Hệ thống chuyển sang chế độ dỗi 😤'], launch: 'Khởi động chế độ học tập!' },
  'nha-giao': { sound: 'mucBell', cheer: '', win: 'Thầy cô khen bạn đó!', poke: ['Áo dài nhăn mất!', 'Đứng nghiêm nào bạn ơi!', 'Hứ, phạt bạn chép 10 từ 😤'], launch: 'Vào lớp thôi!' },
  tet: { sound: 'mucBell', cheer: 'Năm mới, ', win: 'Lì xì một tràng pháo tay!', poke: ['Chưa tới giờ lì xì mà!', 'Đầu năm đừng chọc nha!', 'Hứ, không lì xì nữa 😤'], launch: 'Khai bút đầu năm nào!' },
  'phu-nu': { sound: 'mucSoft', cheer: '', win: 'Tặng bạn thêm một bông hồng!', poke: ['Cẩn thận gai hoa hồng!', 'Hoa rụng cánh mất!', 'Hứ, không tặng hoa nữa 😤'], launch: 'Học thật xinh nào!' },
  'thieu-nhi': { sound: 'mucGiggle', cheer: 'Yay! ', win: 'Bóng bay bay lên rồi!', poke: ['Hihi nhột quá!', 'Đừng làm nổ bóng bay!', 'Hứ, nghỉ chơi với bạn 😤'], launch: 'Đi chơi với từ mới nào!' },
  noel: { sound: 'mucBell', cheer: 'Ho ho ho, ', win: 'Quà Giáng sinh cho bạn đây!', poke: ['Ho ho? Ai kéo râu thế?', 'Coi chừng vào danh sách hư!', 'Hứ, năm nay không có quà 😤'], launch: 'Xe tuần lộc xuất phát!' }
};

export function skinVoice(id) {
  return VOICES[id] || VOICES.muc;
}

export function skinLabel(id) {
  return MUC_SKINS.find(skin => skin.id === id)?.label || 'Mực gốc';
}

export function greetsOn(pathname) {
  return pathname === '/hom-nay';
}

export function todayLine(plan, name = DEFAULT_NAME) {
  if (!plan) return null;
  const due = (plan.soQuaHan || 0) + (plan.soDenHan || 0);
  const streak = plan.chuoiNgay || 0;
  if (plan.phienDangDo?.soChuaTraLoi > 0) return `Bạn đang học dở “${plan.phienDangDo.boTheTen || 'một phiên'}”, còn ${plan.phienDangDo.soChuaTraLoi} thẻ. Học tiếp nhé!`;
  if (!plan.tongSoThe) return `Chưa có thẻ nào để học. Mở Thư viện chọn một bộ, ${name} học cùng bạn!`;
  if (streak >= 2 && !plan.homNayDaTinhChuoi) return `Chuỗi ${streak} ngày rồi, hôm nay chưa học đâu nhé!`;
  if (due > 0) return `Còn ${due} thẻ đến hạn, khoảng ${Math.max(1, plan.uocTinhPhut || 1)} phút là xong.`;
  if (plan.soMoiConLai > 0) return `Hôm nay còn ${plan.soMoiConLai} từ mới đang chờ bạn.`;
  return 'Hết thẻ hôm nay rồi, giỏi quá 🎉';
}

export function todoCount(plan) {
  if (!plan) return 0;
  const due = (plan.soQuaHan || 0) + (plan.soDenHan || 0);
  if (due > 0) return due;
  if (plan.phienDangDo?.soChuaTraLoi > 0) return plan.phienDangDo.soChuaTraLoi;
  if ((plan.chuoiNgay || 0) > 0 && !plan.homNayDaTinhChuoi) return 1;
  return 0;
}

export function hardWords(notebook, limit = 3) {
  return [...(notebook?.items || [])]
    .sort((a, b) => (b.soLanQuen || 0) - (a.soLanQuen || 0))
    .slice(0, limit);
}

const SELECTABLE = /^[A-Za-z][A-Za-z'’-]*(?: [A-Za-z][A-Za-z'’-]*){0,3}$/u;

export function lookupCandidate(text) {
  const value = (text || '').replace(/\s+/gu, ' ').trim().replace(/^[^A-Za-z]+|[^A-Za-z]+$/gu, '');
  if (value.length < 2 || value.length > 40) return null;
  return SELECTABLE.test(value) ? value : null;
}

export const NO_LOOKUP_ROUTES = ['/hoc-phien', '/luyen-tap-lam-bai', '/phat-am'];
export const HIDDEN_ROUTES = ['/quan-tri', '/dang-nhap', '/dang-ky', '/quen-mat-khau', '/dat-lai-mat-khau', '/xac-thuc-email', '/chon-khu-vuc', '/bat-dau', '/hoc-phien'];

export const ROUTE_TIPS = [
  ['/tu-dien', 'Mẹo: bôi đen một từ tiếng Anh ở bất kỳ trang nào, {ten} sẽ tra nghĩa giúp bạn.'],
  ['/thu-vien', 'Gặp từ lạ? Bôi đen nó, {ten} tra ngay cho.'],
  ['/so-tay', 'Đây là những từ bạn hay sai. Bấm Luyện để ôn đúng chỗ yếu nhé.'],
  ['/thong-ke', 'Kỹ năng nào thấp nhất thì luyện dạng bài đó trước nhé.'],
  ['/bo-the', 'Bấm Thêm thẻ rồi gõ từ, tiếng Việt cũng được. {ten} điền sẵn nghĩa cho.']
];

export function routeTip(path) {
  return ROUTE_TIPS.find(([route]) => path === route)?.[1] || null;
}

export function routeIn(path, list) {
  return list.some(route => path === route || path.startsWith(`${route}/`) || path.startsWith(`${route}?`));
}
