'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAiRequest } from '@/hooks/useAiRequest';
import { AI_STATUS } from '@/lib/remote-contract.mjs';
import { Icon } from '@/components/ui';
import { GuardedAction } from '@/components/billing/PlanAccess';
import { AiShell } from '@/components/ai/AiShell';
import styles from './page.module.css';

export default function AiSentencePage() {
  const [word, setWord] = useState('');
  const [sentence, setSentence] = useState('');
  const request = useAiRequest();
  const isChecking = request.busy;
  const result = request.data?.trangThai === 'HOAN_TAT' ? request.data.ketQua : null;
  const feedback = result ? { corrected: result.cauSua, explanation: result.nhanXet, note: result.cachDungTu, repeated: result.loiLapLai || [] } : null;
  const handleSubmit = event => { event.preventDefault(); request.start('/api/v1/ai/sentence-feedback', { tu: word.trim(), cau: sentence.trim() }); };
  const speak = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(feedback?.corrected || sentence));
    }
  };

  return (
    <AiShell title="Luyện viết câu" description="Dùng từ mới trong một câu của chính bạn. Gói Pro trở lên: hệ thống nhớ lỗi bạn hay lặp." quota="AI_SUA_CAU" wide>

        {request.error && <p role="alert" className="notice notice-danger">{request.error}{request.id && <button type="button" className="btn btn-quiet" onClick={() => request.refetch()}>Kiểm tra lại</button>}</p>}
        {request.data && <p role="status">{AI_STATUS[request.data.trangThai]}{request.data.moPhong ? ' · Bản mô phỏng' : ''}</p>}
        <div className={styles.workspace}>
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label" htmlFor="target-word">Từ muốn vận dụng</label>
              <input
                className="input"
                id="target-word"
                value={word}
                onChange={event => setWord(event.target.value)}
                maxLength={100}
                required
              />
              <p className="field-hint">Chọn một từ mới và thử đặt câu theo ngữ cảnh của bạn.</p>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="sentence">Câu tiếng Anh của bạn</label>
              <textarea
                className="textarea"
                id="sentence"
                value={sentence}
                onChange={event => setSentence(event.target.value)}
                maxLength={500}
                rows={6}
                required
              />
            </div>

            <GuardedAction feature="AI_SUA_CAU" className="btn btn-primary" type="submit" disabled={isChecking}>
              {isChecking ? 'Đang nhận phản hồi…' : 'Nhận phản hồi'}
            </GuardedAction>
            <p className="muted small">Giải thích bằng tiếng Việt. Phản hồi chỉ để tham khảo, không phải điểm kiểm tra cố định.</p>
          </form>

          <section className={styles.output} aria-live="polite">
            {!feedback ? (
              <div className="empty">
                <h2>Câu sửa và giải thích</h2>
                <p>Phản hồi sẽ xuất hiện sau khi bạn gửi câu muốn kiểm tra.</p>
              </div>
            ) : (
              <>
                <div className={styles.feedbackHeader}>
                  <span className="caption">Bài chấm</span>
                </div>
                <div className={styles.compare}>
                  <p className={styles.was} lang="en">{sentence}</p>
                  <p className={styles.quote} lang="en">{feedback.corrected}</p>
                  <button className="btn btn-media btn-sm" type="button" onClick={speak}>
                    <Icon name="volume" /> Đọc câu
                  </button>
                </div>
                <div className={styles.explanation}>
                  <h2>Nhận xét</h2>
                  <p>{feedback.explanation}</p>
                  {feedback.note && <p className={styles.usage}>{feedback.note}</p>}
                </div>
                {result.dungTuMucTieu && <p className="small">Bạn đã dùng đúng từ mục tiêu trong câu này.</p>}
                {result.tacDong?.tuGhiLoi?.length > 0 && (
                  <p className="notice notice-info" role="status">
                    Đã ghi “{result.tacDong.tuGhiLoi.join(', ')}” vào hồ sơ lỗi{result.tacDong.soTheKeoLich > 0 ? ' và kéo lịch ôn Việt → Anh về ngày mai' : ''}. Xem ở <Link href="/on-tap-ca-nhan">Ôn riêng từ lỗi</Link>.
                  </p>
                )}
                {feedback.repeated.length > 0 && (
                  <div className="notice notice-warning">
                    <strong>Lỗi bạn hay lặp lại</strong>
                    <ul>{feedback.repeated.map(item => <li key={item}>{item}</li>)}</ul>
                  </div>
                )}
                <div className="notice notice-info">
                  <Icon name="info" />
                  <span>Hãy tự viết lại câu một lần nữa để ghi nhớ cách dùng từ.</span>
                </div>
              </>
            )}
          </section>
        </div>
    </AiShell>
  );
}
