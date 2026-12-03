const ALWAYS_DUE = ['MOI', 'ON_TAP'];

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
