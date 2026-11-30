export const GOAL_REVIEWS = 5;

export function parseClock(value) {
  const [h, m] = String(value || '').split(':').map(Number);
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

export function localMinutes(date, zone) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
    const get = (type) => Number(parts.find((p) => p.type === type)?.value);
    return get('hour') * 60 + get('minute');
  } catch {
    return date.getHours() * 60 + date.getMinutes();
  }
}

export function span(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} phút`;
  return m ? `${h} tiếng ${m} phút` : `${h} tiếng`;
}

export function studyCountdown({ gioNhac, nowMinutes, done }) {
  const target = parseClock(gioNhac);
  if (target == null || nowMinutes == null) return null;
  const at = String(gioNhac).slice(0, 5);
  if (done) return { state: 'done', at, title: 'Hôm nay đã giữ chuỗi', detail: `Không còn lời nhắc nào cho giờ học ${at}.` };
  const diff = target - nowMinutes;
  if (diff > 0) return { state: diff <= 10 ? 'soon' : 'before', at, minutes: diff, title: `Còn ${span(diff)} đến giờ học`, detail: `Giờ học hôm nay: ${at}.` };
  if (diff === 0) return { state: 'now', at, minutes: 0, title: 'Đến giờ học rồi', detail: `Giờ học hôm nay: ${at}.` };
  return { state: 'late', at, minutes: -diff, title: `Đã trễ ${span(-diff)}`, detail: `Giờ học hôm nay: ${at}.` };
}

export function msToNextMinute(date) {
  return 60000 - (date.getSeconds() * 1000 + date.getMilliseconds()) + 50;
}
