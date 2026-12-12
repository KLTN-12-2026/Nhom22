'use client';

import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { useAiRequest } from '@/hooks/useAiRequest';
import { AI_STATUS } from '@/lib/remote-contract.mjs';
import { splitStory } from '@/lib/story.mjs';
import { speakEnglish } from '@/lib/speech';
import { RemoteState } from '@/components/remote/Remote';
import { GuardedAction } from '@/components/billing/PlanAccess';
import { AiShell } from '@/components/ai/AiShell';
import { QuizItem } from '@/components/ai/QuizItem';
import { Icon } from '@/components/ui';
import styles from './page.module.css';

export default function TodayStoryPage() {
  const client = useQueryClient();
  const today = useQuery({ queryKey: ['ai-story-today'], queryFn: () => apiFetch('/api/v1/ai/stories/today') });
  const request = useAiRequest();
  const [picked, setPicked] = useState(null);
  const [translated, setTranslated] = useState(false);
  const story = request.data?.trangThai === 'HOAN_TAT' ? request.data.ketQua : null;

  useEffect(() => {
    if (today.data?.requestId && !request.id) request.resume(today.data.requestId);
  }, [today.data?.requestId]);

  async function write() {
    setPicked(null); setTranslated(false);
    await request.start('/api/v1/ai/stories');
    client.invalidateQueries({ queryKey: ['ai-story-today'] });
  }

  return (
    <AiShell title="Truyện hôm nay" description="Một truyện ngắn viết từ chính những từ bạn sắp đến hạn ôn. Chạm vào từ để xem nghĩa, rồi trả lời ba câu hỏi." quota="AI_GIAI_THICH" quotaUnit="lượt dùng chung với AI giải thích">
      <RemoteState queries={[today]}>
        <div className={styles.actions}>
          <GuardedAction feature="AI_GIAI_THICH" onClick={write} disabled={request.busy} aria-busy={request.busy}>
            {request.busy ? 'Đang viết truyện…' : story ? 'Viết truyện khác' : 'Viết truyện hôm nay'}
          </GuardedAction>
          {request.data && !story && <p role="status">{AI_STATUS[request.data.trangThai]}</p>}
        </div>
        {request.error && <p role="alert" className="notice notice-danger">{request.error}</p>}
        {story && (
          <div className={styles.layout}>
            <section className={styles.story} aria-labelledby="story-title">
              {request.data.moPhong && <p className="small muted">Nhà cung cấp mô phỏng</p>}
              <h2 id="story-title" lang="en">{story.tieuDe}</h2>
              <p className={styles.text} lang="en">
                {splitStory(story.doanVan, story.tu).map((part, i) => part.word
                  ? <span key={i} className={styles.keep}><button type="button" className={styles.word} aria-pressed={picked?.theId === part.word.theId} onClick={() => { setPicked(part.word); speakEnglish(part.word.tu); }}>{part.text}</button>{part.tail}</span>
                  : <span key={i}>{part.text}</span>)}
              </p>
              <p className={styles.meaning} aria-live="polite">
                {picked ? <><strong lang="en">{picked.tu}</strong>: {picked.nghiaVi}</> : 'Chạm vào từ được gạch chân để xem nghĩa.'}
              </p>
              <div className={styles.actions}>
                <button type="button" className="btn btn-media btn-sm" onClick={() => speakEnglish(story.doanVan)}><Icon name="volume" /> Nghe truyện</button>
                <button type="button" className="btn btn-quiet btn-sm" aria-expanded={translated} onClick={() => setTranslated(v => !v)}>{translated ? 'Ẩn bản dịch' : 'Xem bản dịch'}</button>
              </div>
              {translated && <p>{story.dichVi}</p>}
            </section>
            <section className={styles.questions} aria-labelledby="questions-title">
              <h2 id="questions-title">Bạn hiểu truyện chứ?</h2>
              <p className="small muted">Trả lời sai thì từ đó được ghi vào hồ sơ lỗi và ôn lại vào ngày mai.</p>
              <ol className={styles.list}>
                {story.cauHoi.map((q, i) => <QuizItem key={`${request.id}-${i}`} requestId={request.id} index={i} item={q} />)}
              </ol>
            </section>
          </div>
        )}
      </RemoteState>
    </AiShell>
  );
}
