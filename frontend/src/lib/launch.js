import { fx } from '@/lib/fx';

export const LAUNCH_EVENT = 'vocab:launch';
export const LAUNCH_KEY = 'vocab:launch-anim';
const SEEN_KEY = 'vocab:launch-seen';
const MIN_MS = { full: 1000, short: 560, reduce: 280 };

let active = false;
let readyAt = 0;
let pendingGo = null;
let goTimer = null;

function emit(detail) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(LAUNCH_EVENT, { detail }));
}

export function launchEnabled() {
  try { return localStorage.getItem(LAUNCH_KEY) !== 'off'; } catch { return true; }
}

export function setLaunchEnabled(on) {
  localStorage.setItem(LAUNCH_KEY, on ? 'on' : 'off');
}

function pickMode() {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce';
  if (reduce) return 'reduce';
  let seen = false;
  try {
    seen = sessionStorage.getItem(SEEN_KEY) === '1';
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {}
  return seen ? 'short' : 'full';
}

export function startLaunch({ kind = 'learn', title, detail } = {}) {
  if (typeof window === 'undefined' || !launchEnabled()) return false;
  const mode = pickMode();
  active = true;
  pendingGo = null;
  clearTimeout(goTimer);
  readyAt = performance.now() + MIN_MS[mode];
  emit({ type: 'start', kind, title, detail, mode, minMs: MIN_MS[mode] });
  fx.play(mode === 'full' ? 'launch' : 'launchShort');
  return true;
}

export function launchTo(go) {
  if (!active) { go(); return; }
  pendingGo = go;
  clearTimeout(goTimer);
  goTimer = setTimeout(flush, Math.max(0, readyAt - performance.now()));
}

function flush() {
  const go = pendingGo;
  pendingGo = null;
  if (!go) return;
  emit({ type: 'go' });
  go();
}

export function skipLaunch() {
  if (!active) return;
  readyAt = 0;
  if (pendingGo) { clearTimeout(goTimer); flush(); }
}

export function cancelLaunch() {
  if (!active) return;
  active = false;
  pendingGo = null;
  clearTimeout(goTimer);
  emit({ type: 'cancel' });
}

export function endLaunch() {
  active = false;
  pendingGo = null;
  clearTimeout(goTimer);
}
