'use client';
import { useState } from 'react';
import Link from 'next/link';
import { SpeakButton } from '@/components/content/SpeakButton';
import { Button } from '@/components/ui';
import { useMe } from '@/hooks/useMe';
import { allowedRatings, letterHint } from '@/lib/answer-check.mjs';
import { TRIAL_WORDS, trialNext, trialStart } from '@/lib/trial-lesson.mjs';
import styles from './page.module.css';

const TOTAL = TRIAL_WORDS.length * 2;

export default function TrialPage() {
  const { data: me } = useMe();
  const [lesson, setLesson] = useState(trialStart);
  const [text, setText] = useState('');
  const [hint, setHint] = useState(false);
  const [checked, setChecked] = useState(null);
  const current = lesson.queue[0];
  const word = current && TRIAL_WORDS[current.index];
  const left = lesson.queue.length;

  const next = correct => {
    setLesson(trialNext(lesson, correct));
    setText('');
    setHint(false);
    setChecked(null);
  };
  const check = event => {
    event.preventDefault();
    if (checked !== null) next(checked);
    else if (text.trim()) setChecked(allowedRatings(word.tu, text).includes('NHO'));
  };

  return (
    <div className={styles.wrap}>
      <section className="sheet" aria-labelledby="trial-title">
        <div className="form-head">
          <div className="form-code"><span>Học thử</span><span>Không cần tài khoản</span></div>
          <h1 id="trial-title">Học thử 5 từ trong 3 phút</h1>
          <p>Xem từng từ, rồi tự gõ lại. Từ gõ sai sẽ được hỏi lại ngay trong bài.</p>
        </div>
        <div className="meter is-progress" role="progressbar" aria-label="Tiến độ học thử" aria-valuemin={0} aria-valuemax={TOTAL} aria-valuenow={Math.max(0, TOTAL - left)} style={{ '--v': Math.max(0, TOTAL - left) / TOTAL }}><span /></div>

        {!current ? (
          <div className={styles.body}>
            <h2>Bạn đã gõ đúng cả {TRIAL_WORDS.length} từ</h2>
            <p>{lesson.wrong.length
              ? `Từ cần gặp lại sớm: ${lesson.wrong.map(index => TRIAL_WORDS[index].tu).join(', ')}.`
              : 'Không từ nào phải hỏi lại.'}</p>
            <p>Nhớ được hôm nay chưa có nghĩa là còn nhớ tuần sau. Có tài khoản thì mỗi từ được xếp lịch ôn riêng. Kết quả học thử không được lưu.</p>
            <div className={styles.actions}>
              <Link className="btn btn-accent btn-lg" href={me ? '/hom-nay' : '/dang-ky'}>{me ? 'Vào học' : 'Tạo tài khoản miễn phí'}</Link>
              <Button type="button" variant="secondary" onClick={() => setLesson(trialStart())}>Học lại từ đầu</Button>
            </div>
          </div>
        ) : current.step === 'XEM' ? (
          <div className={styles.body}>
            <p className={styles.word} lang="en">{word.tu}<SpeakButton text={word.tu} compact /></p>
            <p className="ipa">{word.phienAm} {word.tuLoai}</p>
            <p className={styles.meaning}>{word.nghiaVi}</p>
            <p className="example en" lang="en">{word.viDuEn}</p>
            <p className="muted">{word.dichVi}</p>
            <Button type="button" variant="primary" size="lg" onClick={() => next()}>Đã xem, từ tiếp theo</Button>
          </div>
        ) : (
          <form className={styles.body} onSubmit={check}>
            <p className={styles.meaning}>{word.nghiaVi} <span className="pos">{word.tuLoai}</span></p>
            <label className="field-label" htmlFor="trial-answer">Từ tiếng Anh</label>
            <input key={`${left}-${current.index}`} id="trial-answer" className="input" lang="en" autoFocus autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={60} value={text} readOnly={checked !== null} onChange={event => setText(event.target.value)} />
            {hint && checked === null && <p className="type-hint" lang="en" role="status">{letterHint(word.tu)}</p>}
            {checked !== null && (
              <div className={`notice ${checked ? 'notice-success' : 'notice-warning'}`} role="status">
                <p>{checked ? 'Đúng.' : <>Chưa đúng. Đáp án là <strong lang="en">{word.tu}</strong>, sẽ hỏi lại ở cuối bài.</>}</p>
              </div>
            )}
            <div className={styles.actions}>
              <Button type="submit" variant="primary" size="lg" disabled={checked === null && !text.trim()}>{checked === null ? 'Kiểm tra' : 'Tiếp tục'}</Button>
              {checked === null && <Button type="button" variant="secondary" onClick={() => setHint(true)}>Gợi ý chữ cái</Button>}
              {checked === null && <Button type="button" variant="quiet" onClick={() => setChecked(false)}>Không nhớ</Button>}
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
