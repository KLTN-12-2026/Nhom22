const ALWAYS_DUE = ['MOI', 'ON_TAP'];

export function isDue(item, at) {
  const hanOnAt = item.tienDo?.hanOnAt;
  return !hanOnAt || ALWAYS_DUE.includes(item.tienDo?.trangThai) || Date.parse(hanOnAt) <= at;
}

export function pickStudyItem(pending, pickedAt, endsAt) {
  const due = pending.find(item => isDue(item, pickedAt));
  if (due) return due;
  if (endsAt && Date.parse(endsAt) <= pickedAt) return null;
  return pending.reduce(
    (best, item) => (!best || Date.parse(item.tienDo.hanOnAt) < Date.parse(best.tienDo.hanOnAt) ? item : best),
    null
  );
}
