'use client';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { MUC_EVENT, readMucSkin } from '@/lib/mascot.mjs';
import { PixelMuc } from './PixelMuc';
import { RobotMuc } from './RobotMuc';

let svgPromise = null;

export function loadMucSvg() {
  if (!svgPromise) {
    svgPromise = fetch('/mascot.svg')
      .then(res => (res.ok ? res.text() : ''))
      .catch(() => '')
      .then(text => { if (!text) svgPromise = null; return text; });
  }
  return svgPromise;
}

export function useMucSvg() {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let alive = true;
    loadMucSvg().then(text => { if (alive) setSvg(text); });
    return () => { alive = false; };
  }, []);
  return svg;
}

function subscribe(callback) {
  window.addEventListener(MUC_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => { window.removeEventListener(MUC_EVENT, callback); window.removeEventListener('storage', callback); };
}

export function useMucSkin() {
  return useSyncExternalStore(subscribe, () => readMucSkin().skin, () => 'muc');
}

export function MucFigure({ skin, svg, tier = null }) {
  if (skin === 'pixel') return <PixelMuc tier={tier} />;
  if (skin === 'robot') return <RobotMuc />;
  return <span className="muc-svg muc-svg-smooth" dangerouslySetInnerHTML={{ __html: svg }} />;
}

export function MucArtwork({ className }) {
  const svg = useMucSvg();
  return <span className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}
