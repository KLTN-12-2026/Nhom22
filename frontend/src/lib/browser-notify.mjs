export const REMINDER_STEPS = [
  { phut: -60, nhan: 'Trước 1 tiếng' },
  { phut: -30, nhan: 'Trước 30 phút', email: true },
  { phut: -10, nhan: 'Trước 10 phút' },
  { phut: 0, nhan: 'Đúng giờ' },
  { phut: 10, nhan: 'Trễ 10 phút', email: true },
  { phut: 60, nhan: 'Trễ 1 tiếng' },
];

export const ALL_STEPS = REMINDER_STEPS.map((s) => s.phut);

export function chosenSteps(mocNhac) {
  return Array.isArray(mocNhac) ? ALL_STEPS.filter((p) => mocNhac.includes(p)) : ALL_STEPS;
}

export function toggleStep(mocNhac, phut) {
  const chosen = chosenSteps(mocNhac);
  return chosen.includes(phut) ? chosen.filter((p) => p !== phut) : ALL_STEPS.filter((p) => p === phut || chosen.includes(p));
}

export function emailSteps(mocNhac) {
  const chosen = chosenSteps(mocNhac);
  const mail = chosen.filter((p) => REMINDER_STEPS.find((s) => s.phut === p)?.email);
  return mail.length || !chosen.length ? mail : [chosen[0]];
}

export function stepTime(gioNhac, phut) {
  const [h, m] = String(gioNhac || '').split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return '';
  const total = h * 60 + m + phut;
  if (total < 0 || total >= 1440) return '';
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function browserNotifySupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function browserNotifyPermission() {
  return browserNotifySupported() ? Notification.permission : 'unsupported';
}

export async function requestBrowserNotify() {
  if (!browserNotifySupported()) return 'unsupported';
  if (Notification.permission !== 'default') return Notification.permission;
  return Notification.requestPermission();
}

export function showBrowserNotify({ title, body, tag, onClick }) {
  if (browserNotifyPermission() !== 'granted') return false;
  try {
    const note = new Notification(title, { body, tag, icon: '/favicon.ico', renotify: Boolean(tag) });
    note.onclick = () => {
      window.focus();
      note.close();
      onClick?.();
    };
    return true;
  } catch {
    return false;
  }
}
