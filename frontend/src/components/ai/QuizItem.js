'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import styles from './QuizItem.module.css';

export function QuizItem({ requestId, index, item }) {
  const client = useQueryClient();
  const [text, setText] = useState('');
  const [graded, setGraded] = useState(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [showVi, setShowVi] = useState(false);
  const result = graded || (typeof item.dung === 'boolean' ? item : null);
  const inputId = `quiz-${requestId}-${index}`;

  async function answer(traLoi) {
    if (sending || !traLoi.trim()) return;
    setSending(true); setError('');
    try {
      setGraded(await apiFetch(`/api/v1/practice/ai-quizzes/${encodeURIComponent(requestId)}/answers`, { method: 'POST', body: JSON.stringify({ viTri: index, traLoi: traLoi.trim() }) }));
      client.invalidateQueries({ queryKey: ['ai-request', requestId] });
      client.invalidateQueries({ queryKey: ['personal-review'], exact: true });
    } catch (e) { setError(e.message); }
    finally { setSending(false); }
  }

  return (
    <li className={styles.item}>
      {item.dichVi ? (
        <div className={styles.question}>
          <button type="button" id={`${inputId}-q`} className={styles.ask} lang="en" aria-expanded={showVi} aria-controls={`${inputId}-vi`}
            title={showVi ? 'Ẩn bản dịch' : 'Bấm để xem bản dịch tiếng Việt'} onClick={() => setShowVi(v => !v)}>
            {index + 1}. {item.cauHoi}
          </button>
          <p id={`${inputId}-vi`} className={styles.vi} hidden={!showVi}>{item.dichVi}</p>
          {!showVi && <span className={styles.hint} aria-hidden="true">Bí quá? Bấm vào câu hỏi để xem tiếng Việt</span>}
        </div>
      ) : (
        <p id={`${inputId}-q`} className={styles.question}>{index + 1}. {item.cauHoi}</p>
      )}
      {item.luaChon ? (
        <div className={styles.choices} role="group" aria-labelledby={`${inputId}-q`}>
          {item.luaChon.map(choice => (
            <button key={choice} type="button" className={styles.choice} disabled={sending || !!result} onClick={() => answer(choice)}
              data-state={result ? choice === result.dapAn ? 'right' : choice === result.traLoi ? 'wrong' : undefined : undefined}>
              {choice}
            </button>
          ))}
        </div>
      ) : !result && (
        <form className={styles.form} onSubmit={event => { event.preventDefault(); answer(text); }}>
          <input id={inputId} className="input" lang="en" autoComplete="off" maxLength={200} required value={text} onChange={e => setText(e.target.value)} aria-labelledby={`${inputId}-q`} />
          <button type="submit" className="btn btn-secondary" disabled={sending}>Chấm câu này</button>
        </form>
      )}
      {error && <p role="alert" className="notice notice-danger">{error}</p>}
      {result && (
        <div className={styles.result} role="status">
          <strong>{result.dung ? 'Đúng' : 'Chưa đúng'}</strong>
          {!item.luaChon && <span>{result.dung ? '' : `Bạn viết “${result.traLoi}”. `}Đáp án: <strong lang="en">{result.dapAn}</strong></span>}
          <span>{result.giaiThich}</span>
          {graded?.daGhiLoi && <span className="small muted">Đã ghi vào hồ sơ lỗi{graded.daKeoLich ? ', lịch ôn của từ này kéo về ngày mai' : ''}.</span>}
        </div>
      )}
    </li>
  );
}
