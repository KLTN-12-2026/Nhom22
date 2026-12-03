const ALWAYS_DUE = ['MOI', 'ON_TAP'];

export const LEECH_LAPSES = 8;

export const isLeech = item => (item?.tienDo?.soLanQuen ?? 0) >= LEECH_LAPSES;

export function isDue(item, at) {
  const hanOnAt = item.tienDo?.hanOnAt;
  return !hanOnAt || ALWAYS_DUE.includes(item.tienDo?.trangThai) || Date.parse(hanOnAt) <= at;
}

const STEP_EARLY_MS = 539000;

const opensAt = item => Date.parse(item.tienDo.hanOnAt) - STEP_EARLY_MS;

const timeIsUp = (at, endsAt) => !!endsAt && Date.parse(endsAt) <= at;

export function pickStudyItem(pending, pickedAt, endsAt) {
  const due = pending.find(item => isDue(item, pickedAt));
  if (due) return due;
  if (timeIsUp(pickedAt, endsAt)) return null;
  return pending
    .filter(item => opensAt(item) <= pickedAt)
    .reduce((best, item) => (!best || item.thuTu < best.thuTu ? item : best), null);
}

export function nextOpenAt(pending, pickedAt, endsAt) {
  if (!pending.length || timeIsUp(pickedAt, endsAt) || pickStudyItem(pending, pickedAt, endsAt)) return null;
  const first = Math.min(...pending.map(opensAt));
  return timeIsUp(first, endsAt) ? null : first;
}

const STEP_SHARE = [0.4, 0.75];

const LEARNING = ['DANG_HOC', 'HOC_LAI'];

export function sessionProgress(queue) {
  const cards = new Map();
  queue.filter(item => item.the).forEach(item => {
    const id = String(item.theId);
    const waiting = item.trangThai === 'CHUA_TRA_LOI';
    const learning = waiting && LEARNING.includes(item.tienDo?.trangThai);
    cards.set(id, { done: !waiting, learning, share: waiting ? (learning ? STEP_SHARE[item.tienDo.buocHoc] ?? 0 : 0) : 1 });
  });
  const list = [...cards.values()];
  return {
    total: list.length,
    done: list.filter(card => card.done).length,
    learning: list.filter(card => card.learning).length,
    percent: list.length ? (list.reduce((sum, card) => sum + card.share, 0) * 100) / list.length : 0
  };
}

export const reviewWhileWaiting = pending => pending.filter(item => LEARNING.includes(item.tienDo?.trangThai));
