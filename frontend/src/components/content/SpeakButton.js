'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Icon } from '@/components/ui';
import { apiFetch } from '@/lib/api-client';
import '../../../public/speech.js';
const subscribe = () => () => {};
const supported = () => window.VocabSpeech.supported();
const serverSupported = () => false;
const audioCache = new Map();
const mascot = state => window.dispatchEvent(new CustomEvent('vocab:mascot', { detail: { state } }));
async function cardAudio(cardId, loai) {
  const key = `${cardId}:${loai}`;
  const hit = audioCache.get(key);
  if (hit && (!hit.expiresAt || new Date(hit.expiresAt).getTime() - 30000 > Date.now())) return hit;
  const file = await apiFetch(`/api/v1/cards/${encodeURIComponent(cardId)}/audio?loai=${loai}`);
  audioCache.set(key, file);
  return file;
}
export function SpeakButton({ text, sentence = false, compact = false, cardId = null }) {
  const browser = useSyncExternalStore(subscribe, supported, serverSupported);
  const available = browser || !!cardId;
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState('');
  const cancel = useRef(() => {});
  useEffect(() => () => cancel.current(), [text, cardId]);
  const speakBrowser = () => {
    if (!browser) { setSpeaking(false); setError('Chưa phát được giọng đọc mẫu. Thử lại sau.'); return; }
    cancel.current = window.VocabSpeech.speak(text, (state, message) => {
      setSpeaking(state === 'speaking' || state === 'loading'); setError(message || '');
    });
  };
  const speakServer = async () => {
    const loai = sentence ? 'CAU' : 'TU';
    let stopped = false;
    cancel.current = () => { stopped = true; setSpeaking(false); };
    setSpeaking(true);
    try {
      const file = await cardAudio(cardId, loai);
      if (stopped) return;
      if (file?.moPhong || !file?.downloadUrl) { speakBrowser(); return; }
      const audio = new Audio(file.downloadUrl);
      audio.playbackRate = window.VocabSpeech?.preference?.().rate || 1;
      const done = () => { mascot('quiet'); setSpeaking(false); };
      cancel.current = () => { audio.pause(); done(); };
      audio.onended = done;
      audio.onerror = () => { audioCache.delete(`${cardId}:${loai}`); done(); speakBrowser(); };
      mascot('speaking');
      await audio.play();
    } catch {
      audioCache.delete(`${cardId}:${loai}`);
      if (!stopped) speakBrowser();
    }
  };
  const speak = () => {
    if (speaking) { cancel.current(); return; }
    setError('');
    if (cardId) speakServer();
    else speakBrowser();
  };
  if (compact) {
    const name = speaking ? 'Dừng đọc' : sentence ? 'Đọc câu ví dụ' : 'Đọc từ';
    return <span className="speak-compact">
      <button type="button" className="btn btn-quiet btn-icon btn-sm" disabled={!available || !text?.trim()} aria-pressed={speaking} aria-label={name} title={available ? name : 'Trình duyệt này chưa hỗ trợ giọng đọc'} onClick={speak}><Icon name={speaking ? 'pause' : 'volume'} /></button>
      {error && <span className="field-error" role="alert">{error}</span>}
    </span>;
  }
  return <div className="browser-speech">
    <button type="button" className="btn btn-media btn-sm" disabled={!available || !text?.trim()} aria-pressed={speaking} onClick={speak}><Icon name="volume" />{speaking ? 'Dừng đọc' : sentence ? 'Đọc câu ví dụ' : 'Đọc từ'}</button>
    {!available && <p className="muted">Trình duyệt này chưa hỗ trợ giọng đọc.</p>}
    {error && <p className="field-error" role="alert">{error}</p>}
  </div>;
}
