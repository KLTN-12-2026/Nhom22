'use client';
import { useEffect, useId, useRef, useState } from 'react';
import styles from './MobileFold.module.css';

export function MobileFold({ label, always = false, children }) {
  const [open, setOpen] = useState(false);
  const body = useRef(null);
  const id = useId();

  useEffect(() => {
    const revealHash = () => {
      const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target && body.current?.contains(target)) {
        setOpen(true);
        requestAnimationFrame(() => target.scrollIntoView());
      }
    };
    revealHash();
    window.addEventListener('hashchange', revealHash);
    const reveal = event => {
      const link = event.target.closest?.('a[href^="#"]');
      const target = link && document.getElementById(link.getAttribute('href').slice(1));
      if (target && body.current?.contains(target)) {
        setOpen(true);
        requestAnimationFrame(() => target.scrollIntoView());
      }
    };
    document.addEventListener('click', reveal);
    return () => {
      document.removeEventListener('click', reveal);
      window.removeEventListener('hashchange', revealHash);
    };
  }, []);

  return (
    <>
      <button type="button" className={`btn btn-secondary ${styles.toggle} ${always ? styles.always : ''}`} aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)}>
        {open ? `Ẩn ${label}` : `Xem ${label}`}
      </button>
      <div id={id} ref={body} className={`${styles.body} ${always ? styles.always : ''}`} data-open={open || undefined}>{children}</div>
    </>
  );
}
