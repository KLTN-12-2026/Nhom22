'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { Icon } from '@/components/ui';
import styles from './CardMedia.module.css';

export function CardMedia({ deckId, cardId, role, publicDeck = false, autoShow = false, compact = false, eager = false }) {
  if (compact && role !== 'ANH') return <CompactAudio deckId={deckId} cardId={cardId} role={role} publicDeck={publicDeck} />;
  return <FullMedia deckId={deckId} cardId={cardId} role={role} publicDeck={publicDeck} autoShow={autoShow} eager={eager} />;
}

function CompactAudio({ deckId, cardId, role, publicDeck }) {
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const audio = useRef(null);
  useEffect(() => () => audio.current?.pause(), []);
  const label = role === 'AM_TU' ? 'Nghe từ' : 'Nghe câu ví dụ';
  const play = async () => {
    if (playing) { audio.current?.pause(); setPlaying(false); return; }
    setError('');
    try {
      if (!audio.current) {
        const file = await apiFetch(`/api/v1/${publicDeck ? 'library/' : ''}decks/${encodeURIComponent(deckId)}/cards/${encodeURIComponent(cardId)}/files/${role}`);
        audio.current = new Audio(file.downloadUrl);
        audio.current.onended = () => setPlaying(false);
      }
      setPlaying(true);
      await audio.current.play();
    } catch (e) {
      audio.current = null;
      setPlaying(false);
      setError(e.message || 'Không phát được âm thanh');
    }
  };
  return <span className="speak-compact">
    <button type="button" className="btn btn-quiet btn-icon btn-sm" aria-pressed={playing} aria-label={label} title={label} onClick={play}><Icon name={playing ? 'pause' : 'volume'} /></button>
    {error && <span className="field-error" role="alert">{error}</span>}
  </span>;
}

function CardImage({ src, eager }) {
  const [preview, setPreview] = useState('idle');
  const dialog = useRef(null);
  const previewOpen = preview === 'open';

  useEffect(() => {
    if (previewOpen && !dialog.current.open) dialog.current.showModal();
    if (!previewOpen && dialog.current?.open) dialog.current.close();
  }, [previewOpen]);

  const closePreview = () => setPreview('closed');

  return <>
    <button
      type="button"
      className={styles.imageButton}
      data-eager={eager || undefined}
      aria-label="Phóng to ảnh minh họa từ vựng"
      aria-haspopup="dialog"
      onClick={() => setPreview('open')}
    >
      <Image unoptimized fill sizes="(max-width: 480px) 90vw, 320px" loading={eager ? 'eager' : undefined}
        className={styles.image} src={src} alt="Ảnh minh họa từ vựng" />
    </button>
    {preview !== 'idle' && createPortal(
      <dialog
        ref={dialog}
        className={styles.preview}
        aria-label="Ảnh minh họa từ vựng phóng to"
        onCancel={event => {
          event.preventDefault();
          closePreview();
        }}
        onClick={event => {
          if (event.target === event.currentTarget) closePreview();
        }}
      >
        <div className={styles.previewFrame} onPointerLeave={event => {
          if (event.pointerType === 'mouse') closePreview();
        }}>
          <Image unoptimized fill sizes="(max-width: 640px) 90vw, 640px" loading="eager" src={src} alt="Ảnh minh họa từ vựng phóng to" />
          <button type="button" className={`btn btn-secondary btn-icon ${styles.previewClose}`} aria-label="Đóng ảnh" onClick={closePreview}>
            <Icon name="x" />
          </button>
        </div>
      </dialog>,
      document.body,
    )}
  </>;
}

function FullMedia({ deckId, cardId, role, publicDeck, autoShow, eager }) {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const container = useRef(null);
  const automatic = role === 'ANH' && autoShow;
  useEffect(() => {
    if (!automatic || eager) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: '200px' });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, [automatic, eager]);
  const { data, isFetching, error, refetch } = useQuery({
    queryKey: ['card-media', publicDeck, deckId, cardId, role],
    queryFn: () => apiFetch(`/api/v1/${publicDeck ? 'library/' : ''}decks/${encodeURIComponent(deckId)}/cards/${encodeURIComponent(cardId)}/files/${role}`),
    enabled: enabled || (automatic && (eager || visible)), staleTime: 0, gcTime: 0,
  });
  const label = role === 'ANH' ? 'Xem ảnh' : role === 'AM_TU' ? 'Đọc từ' : 'Đọc câu ví dụ';
  return <div ref={container} className={`${styles.media}${role === 'ANH' && (automatic || enabled) ? ` ${styles.imageMedia}` : ''}`}>
    {(!automatic || error) && <button type="button" className="btn btn-media btn-sm" disabled={isFetching} aria-busy={isFetching} onClick={() => enabled || automatic ? refetch() : setEnabled(true)}><Icon name={role === 'ANH' ? 'image' : 'volume'} />{isFetching ? 'Đang tải…' : error && automatic ? 'Tải lại ảnh' : label}</button>}
    {automatic && isFetching && !data && <p className="muted" role="status">Đang tải ảnh…</p>}
    {error && <p className="notice notice-danger" role="alert">{error.message}</p>}
    {data && (role !== 'ANH' || automatic || enabled) && (role === 'ANH' ? <CardImage key={cardId} src={data.downloadUrl} eager={eager} /> : <audio controls src={data.downloadUrl} aria-label={label} />)}
  </div>;
}
