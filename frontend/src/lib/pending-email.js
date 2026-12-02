const KEY = 'vocab:pending-email';

export function readPendingEmail() {
  try { return window.sessionStorage.getItem(KEY) || ''; } catch { return ''; }
}

export function writePendingEmail(email) {
  try { window.sessionStorage.setItem(KEY, email || ''); } catch {}
}
