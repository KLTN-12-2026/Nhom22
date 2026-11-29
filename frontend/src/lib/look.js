'use client';
import { useSyncExternalStore } from 'react';

export const DEFAULT_LOOK = { paper: 'giay', accent: '', wordFont: 'serif', uiFont: 'archivo', size: 'm', spacing: 'normal', motion: 'full', ipa: 'show' };

let cache = DEFAULT_LOOK;
let cacheKey = '';

const subscribe = listener => {
  window.addEventListener('vocab-look-change', listener);
  return () => window.removeEventListener('vocab-look-change', listener);
};

const snapshot = () => {
  const next = window.VocabLook?.get() || DEFAULT_LOOK;
  const key = JSON.stringify(next);
  if (key !== cacheKey) { cache = next; cacheKey = key; }
  return cache;
};

export function useLook() {
  return useSyncExternalStore(subscribe, snapshot, () => DEFAULT_LOOK);
}

export function setLook(patch) {
  window.VocabLook?.set(patch);
}

export function resetLook() {
  window.VocabLook?.reset();
}
