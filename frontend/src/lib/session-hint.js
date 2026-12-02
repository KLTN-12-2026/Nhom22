const KEY = 'vocab:session';

export function readSessionHint() {
  try { return window.localStorage.getItem(KEY); } catch { return null; }
}

export function writeSessionHint(value) {
  try {
    if (value == null) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, value);
  } catch {}
}
