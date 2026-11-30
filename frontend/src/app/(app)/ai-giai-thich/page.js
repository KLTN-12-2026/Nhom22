'use client';

import { useEffect, useState } from 'react';
import { useAiRequest } from '@/hooks/useAiRequest';
import { AI_STATUS } from '@/lib/remote-contract.mjs';
import { Icon } from '@/components/ui';
import { GuardedAction } from '@/components/billing/PlanAccess';
import { AiShell } from '@/components/ai/AiShell';
import { EXPLAIN_PATH, explanationCard, explanationResult } from '@/components/ai/ExplainSentence';
import { AddToDeckDialog } from '@/components/dictionary/AddToDeckDialog';
import { ReportDialog } from '@/components/content/ReportDialog';
import styles from '@/components/personal/Personal.module.css';

export default function AiContextPage() {
  const [word, setWord] = useState('');
  const [context, setContext] = useState('');
  const [card, setCard] = useState(null);
  const [reporting, setReporting] = useState(false);
  const request = useAiRequest();
  const r = explanationResult(request.data);
  const { resume } = request;
  useEffect(() => { const id = new URLSearchParams(window.location.search).get('requestId'); if (id && /^[1-9][0-9]*$/.test(id)) resume(id); }, [resume]);
  const submit = event => {
    event.preventDefault();
    request.start(EXPLAIN_PATH, { tu: word.trim(), nguCanh: context.trim() || null });
  };
  const speak = text => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    }
  };

  return (
    <AiShell title="Giải thích theo ngữ cảnh" description="Hiểu nghĩa của từ trong đúng câu bạn đang đọc." quota="AI_GIAI_THICH">
      <div className={styles.grid}>
        <form className={styles.panel} onSubmit={submit}>
          <div className="field">
            <label className="field-label" htmlFor="word">Từ hoặc cụm từ</label>
            <input id="word" className="input" lang="en" maxLength={100} required value={word} onChange={e => setWord(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="context">Câu hoặc đoạn chứa từ (không bắt buộc)</label>
            <textarea id="context" className="textarea" lang="en" rows={6} maxLength={2000} value={context} onChange={e => setContext(e.target.value)} />
            <p className="field-hint">Có ngữ cảnh, AI chọn đúng nghĩa trong câu thay vì nghĩa phổ biến nhất.</p>
          </div>
          <GuardedAction feature="AI_GIAI_THICH" type="submit" disabled={request.busy}>
            {request.busy ? 'Đang giải thích…' : 'Giải thích'}
          </GuardedAction>
        </form>

        <section className={styles.panel} aria-live="polite">
          {request.error && <p role="alert" className="notice">{request.error}</p>}
          {request.data && !r && <p role="status">{AI_STATUS[request.data.trangThai]}</p>}
          {!r ? (
            <div className="empty"><h2>Nghĩa trong ngữ cảnh</h2><p>Kết quả hiện ở đây sau khi bạn gửi từ.</p></div>
          ) : (
            <>
              <div className={styles.spread}>
                <span className={styles.word} lang="en">{r.tu}</span>
                <span className="small muted">{[r.tuLoai, r.phienAm].filter(Boolean).join(' · ')}{request.data.moPhong ? ' · mô phỏng' : ''}</span>
              </div>
              <p><strong>{r.nghiaVi}</strong></p>
              <p>{r.giaiThich}</p>
              {r.doanLienQuan && <blockquote className={styles.item} lang="en">{r.doanLienQuan}</blockquote>}
              <div className={styles.item}>
                <p lang="en">{r.viDuEn}</p>
                <p className="small muted">{r.dichVi}</p>
                <button type="button" className="btn btn-media btn-sm" onClick={() => speak(r.viDuEn)}><Icon name="volume" /> Đọc ví dụ</button>
              </div>
              {r.meoNho && <p className="notice notice-info">{r.meoNho}</p>}
              <div className="row">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setCard(explanationCard(r))}><Icon name="plus" />Tạo thẻ từ kết quả</button>
                <button type="button" className="btn btn-quiet btn-sm" onClick={() => setReporting(true)}><Icon name="flag" />Báo cáo đầu ra</button>
              </div>
            </>
          )}
        </section>
      </div>
      {card && <AddToDeckDialog key={request.id} card={card} title="Tạo thẻ từ giải thích AI" onClose={() => setCard(null)} />}
      {reporting && request.id && <ReportDialog loaiDoiTuong="YEU_CAU_AI" doiTuongId={String(request.id)} name={`Giải thích “${r?.tu || word}”`} onClose={() => setReporting(false)} />}
    </AiShell>
  );
}
