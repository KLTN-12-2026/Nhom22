'use client';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { SkinMotif } from './SkinMotif';

const subscribe = listener => {
  window.addEventListener('vocab-skin-change', listener);
  return () => window.removeEventListener('vocab-skin-change', listener);
};
const snapshot = () => document.documentElement.dataset.skin || '';
const serverSnapshot = () => '';

const MOODS = { correct: 'happy', good: 'happy', easy: 'happy', wrong: 'sad', forget: 'sad', complete: 'party', streak: 'party' };

export function useSkin() {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}

export function SkinLayer() {
  const slug = useSkin();
  const layerRef = useRef(null);

  useEffect(() => {
    if (!slug) return;
    let timer = 0;
    const onFx = event => {
      const mood = MOODS[event.detail];
      const layer = layerRef.current;
      if (!mood || !layer) return;
      clearTimeout(timer);
      layer.dataset.mood = '';
      void layer.offsetWidth;
      layer.dataset.mood = mood;
      timer = setTimeout(() => { if (layer) layer.dataset.mood = ''; }, mood === 'party' ? 2400 : 1500);
    };
    window.addEventListener('vl-fx', onFx);
    return () => { window.removeEventListener('vl-fx', onFx); clearTimeout(timer); };
  }, [slug]);

  if (!slug) return null;

  return (
    <div ref={layerRef} className="skin-layer" data-for={slug} data-mood="" aria-hidden="true">
      <SkinMotif slug={slug} className="skin-motif" />
      <span className="skin-stamp">Hoàn thành ✓</span>
    </div>
  );
}
