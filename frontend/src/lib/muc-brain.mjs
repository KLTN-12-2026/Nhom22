export const TALK_KEY = 'vocab:muc:talk';
export const TALK_LEVELS = [
  { id: 'it', label: 'Ít', note: 'Chỉ chúc mừng và nhắc việc quan trọng' },
  { id: 'vua', label: 'Vừa', note: 'Gợi ý khi cần, không quá 1 lời mỗi 2–3 phút' },
  { id: 'nhieu', label: 'Nhiều', note: 'Hay trò chuyện, gợi ý thường xuyên' }
];

const COOLDOWN_MS = { it: 6 * 60000, vua: 150000, nhieu: 45000 };
const RANK = { low: 0, normal: 1, high: 2 };
const MIN_RANK = { it: 2, vua: 1, nhieu: 0 };
const MUTE_KEY = 'vocab:muc:muted';
const SAID_KEY = 'vocab:muc:said';
const LAST_KEY = 'vocab:muc:last';
const MUTE_AFTER = 3;
const MUTE_DAYS = 7;

function readJson(storage, key, fallback) {
  try { return JSON.parse(storage.getItem(key)) ?? fallback; } catch { return fallback; }
}

function writeJson(storage, key, value) {
  try { storage.setItem(key, JSON.stringify(value)); } catch {}
}

export function readTalkLevel() {
  try {
    const value = localStorage.getItem(TALK_KEY);
    return COOLDOWN_MS[value] ? value : 'vua';
  } catch {
    return 'vua';
  }
}

export function saveTalkLevel(level) {
  if (COOLDOWN_MS[level]) localStorage.setItem(TALK_KEY, level);
}

export function isBusy(doc = document) {
  if (doc.body?.classList.contains('focus-mode')) return true;
  const el = doc.activeElement;
  if (el && el.matches?.('input:not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]')) return true;
  if (typeof window !== 'undefined' && window.speechSynthesis?.speaking) return true;
  return false;
}

export function isMuted(topic, now = Date.now()) {
  if (!topic) return false;
  const entry = readJson(localStorage, MUTE_KEY, {})[topic];
  return !!entry && entry.until > now;
}

export function noteDismiss(topic, now = Date.now()) {
  if (!topic) return false;
  const all = readJson(localStorage, MUTE_KEY, {});
  const entry = all[topic] || { count: 0, until: 0 };
  entry.count += 1;
  let muted = false;
  if (entry.count >= MUTE_AFTER) {
    entry.until = now + MUTE_DAYS * 86400000;
    entry.count = 0;
    muted = true;
  }
  all[topic] = entry;
  writeJson(localStorage, MUTE_KEY, all);
  return muted;
}

export function noteAccept(topic) {
  if (!topic) return;
  const all = readJson(localStorage, MUTE_KEY, {});
  if (all[topic]) { all[topic].count = 0; writeJson(localStorage, MUTE_KEY, all); }
}

export function shouldSpeak({ topic, text, priority = 'normal', once = false }, { level = readTalkLevel(), now = Date.now(), busy = isBusy() } = {}) {
  const rank = RANK[priority] ?? 1;
  if (rank < MIN_RANK[level]) return false;
  if (isMuted(topic, now)) return false;
  if (busy && rank < RANK.high) return false;
  const said = readJson(sessionStorage, SAID_KEY, []);
  const key = once ? `${topic}` : `${topic}|${text}`;
  if (said.includes(key)) return false;
  const last = Number(sessionStorage.getItem(LAST_KEY) || 0);
  if (rank < RANK.high && now - last < COOLDOWN_MS[level]) return false;
  return true;
}

export function markSpoken({ topic, text, once = false }, now = Date.now()) {
  const said = readJson(sessionStorage, SAID_KEY, []);
  const key = once ? `${topic}` : `${topic}|${text}`;
  writeJson(sessionStorage, SAID_KEY, [...said.filter(item => item !== key), key].slice(-80));
  try { sessionStorage.setItem(LAST_KEY, String(now)); } catch {}
}

export function idleLine(path) {
  if (path.startsWith('/hoc-phien')) return 'Kẹt ở thẻ này à? Cứ lật thẻ xem nghĩa, chấm "Quên" cũng không sao, {ten} sẽ nhắc lại sớm.';
  return null;
}

export function comboLine(right) {
  if (right === 5) return 'Đúng 5 thẻ liền! Đang vào phong độ đó 🔥';
  if (right === 10) return '10 thẻ liền không vấp, {ten} phục bạn luôn! 🎉';
  if (right > 10 && right % 10 === 0) return `${right} thẻ liền! Trí nhớ đang cực tốt.`;
  return null;
}

export function stumbleLine(tu) {
  return `“${tu}” vấp 2 lần rồi. Thử tự đặt một câu có từ này, nhớ lâu hơn hẳn đó.`;
}
