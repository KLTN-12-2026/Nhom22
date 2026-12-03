const normalize = value => (value || '')
  .normalize('NFC')
  .replace(/[\u2018\u2019\u0060\u00B4]/g, "'")
  .replace(/[\u2010\u2011]/g, '-')
  .replace(/\s+/g, ' ')
  .trim()
  .toLowerCase()
  .replace(/[\s.!?]+$/, '');

const variants = expected => [expected, ...(expected || '').split(/[/;]/)]
  .flatMap(value => [value, (value || '').replace(/\([^)]*\)/g, ' ')])
  .map(normalize)
  .filter(Boolean);

function withinOneEdit(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
  return a.slice(i + 1) === b.slice(i + 1)
    || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

export function matchesAnswer(expected, given) {
  const got = normalize(given);
  return !!got && variants(expected).includes(got);
}

export function allowedRatings(expected, given) {
  const got = normalize(given);
  if (matchesAnswer(expected, given)) return ['QUEN', 'KHO', 'NHO', 'DE'];
  const typo = value => value.length >= 5 && value[0] === got[0] && withinOneEdit(got, value);
  return got && variants(expected).some(typo) ? ['QUEN', 'KHO'] : ['QUEN'];
}

export function letterHint(word) {
  const text = (word || '').trim();
  return text.split(' ').map(part => part.slice(0, 1) + part.slice(1).replace(/\p{L}/gu, ' _')).join('   ');
}

export function dueLabel(seconds) {
  if (!Number.isFinite(seconds)) return '';
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} giờ`;
  return `${Math.round(hours / 24)} ngày`;
}
