'use client';
import { useState } from 'react';
import styles from './WaitReview.module.css';

export function WaitReview({ items }) {
  const [shown, setShown] = useState([]);
  if (!items.length) return null;
  return (
    <section className={styles.review} aria-label="Xem lại từ vừa học">
      <p className="small muted">Trong lúc chờ, thử nhớ lại rồi chạm để xem. Việc này không tính lượt ôn.</p>
      <ul role="list">
        {items.map(item => {
          const open = shown.includes(item.theId);
          return (
            <li key={item.theId}>
              <button type="button" className={styles.row} aria-expanded={open}
                onClick={() => setShown(open ? shown.filter(value => value !== item.theId) : [...shown, item.theId])}>
                <strong lang="en">{item.the.tu}</strong>
                <span>{open ? item.the.nghiaVi : 'Xem nghĩa'}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
