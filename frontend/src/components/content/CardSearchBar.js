'use client';
import { useEffect, useId, useState } from 'react';
import { Icon } from '@/components/ui';
import { CARD_SORTS } from '@/lib/card-list.mjs';
import styles from './CardSearchBar.module.css';

export function CardSearchBar({ search, sort, tag = '', tags = [], onChange }) {
  return <CardSearchBarInner key={search === '' ? 'empty' : 'set'} search={search} sort={sort} tag={tag} tags={tags} onChange={onChange} />;
}

function CardSearchBarInner({ search, sort, tag, tags, onChange }) {
  const [text, setText] = useState(search);
  const inputId = useId();
  const sortId = useId();
  const tagId = useId();
  useEffect(() => {
    const value = text.trim();
    if (value === search) return undefined;
    const timer = setTimeout(() => onChange({ search: value, sort, tag }), 300);
    return () => clearTimeout(timer);
  }, [text, search, sort, tag, onChange]);
  return (
    <div className={styles.bar} role="search">
      <div className={`input-with-icon ${styles.search}`}>
        <Icon name="search" />
        <label className="sr-only" htmlFor={inputId}>Tìm từ trong bộ thẻ</label>
        <input id={inputId} className="input" type="search" autoComplete="off" maxLength={100}
          placeholder="Tìm từ, nghĩa hoặc phiên âm…" value={text} onChange={event => setText(event.target.value)} />
      </div>
      {tags.length > 0 && <div className={styles.sort}>
        <label htmlFor={tagId}>Nhãn</label>
        <select id={tagId} className="select" value={tag} onChange={event => onChange({ search: text.trim(), sort, tag: event.target.value })}>
          <option value="">Tất cả nhãn</option>
          {tags.map(item => <option key={item.id} value={item.id}>{item.ten}</option>)}
        </select>
      </div>}
      <div className={styles.sort}>
        <label htmlFor={sortId}>Sắp xếp</label>
        <select id={sortId} className="select" value={sort} onChange={event => onChange({ search: text.trim(), sort: event.target.value, tag })}>
          {Object.entries(CARD_SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
    </div>
  );
}
