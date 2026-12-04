'use client';
import { useState } from 'react';
import Link from 'next/link';
import { CARD_INTERVAL_MS, DEMO_CARDS as QUIZ } from '@/lib/demo-cards.mjs';
import { useCardCycle } from '@/hooks/useCardCycle';
import { useMe } from '@/hooks/useMe';
import styles from './page.module.css';

export default function HomePage() {
  const [quizState, setQuizState] = useState(null);
  const [hover, setHover] = useState(false);
  const { data: me } = useMe();
  const { index: quizIdx, tick, go, restart } = useCardCycle(QUIZ.length, { interval: CARD_INTERVAL_MS, paused: hover });

  const q = QUIZ[quizIdx];
  const shown = quizState?.idx === quizIdx ? quizState : null;

  const handleQuizSelect = (idx) => {
    if (shown) return;
    setQuizState({ idx: quizIdx, selected: idx, isCorrect: idx === q.answer });
    restart();
  };

  const nextQuiz = () => go(current => current + 1);

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.wrap}>
          <div className={`sheet ${styles.heroSheet}`}>
            <div className={styles.sheetTop}><strong>Phiếu học từ vựng tiếng Anh</strong><span>Mẫu dành cho người học Giao tiếp và TOEIC</span></div>
            <div className={styles.heroGrid}>
              <div>
                <h1>Học từ vựng tiếng Anh, ôn đúng lúc sắp quên.</h1>
                <p className={styles.lead}>Chọn bộ Giao tiếp hoặc TOEIC, học vài phút mỗi ngày. Mỗi từ có hai lịch ôn riêng: Anh → Việt và Việt → Anh, để bạn vừa hiểu nghĩa vừa nhớ được cách dùng.</p>

                <div className={styles.ctaRow}>
                  <Link href={me ? '/hom-nay' : '/dang-ky'} className="btn btn-primary btn-lg">{me ? 'Vào học ngay' : 'Bắt đầu học miễn phí'}</Link>
                  {me
                    ? <Link href="/thu-vien" className="btn btn-secondary btn-lg">Xem thư viện</Link>
                    : <Link href="/hoc-thu" className="btn btn-secondary btn-lg">Học thử 5 từ</Link>}
                </div>

                <form className={styles.fillGrid} id="plan" aria-label="Điền thử kế hoạch của bạn">
                  <div className={styles.fillRow}>
                    <span>Mục tiêu</span>
                    <fieldset>
                      <legend>Mục tiêu</legend>
                      <label className="choice"><input type="radio" name="goal" value="GIAO_TIEP" /><span className="bubble" aria-hidden="true">A</span><span>Giao tiếp</span></label>
                      <label className="choice"><input type="radio" name="goal" value="TOEIC" defaultChecked /><span className="bubble" aria-hidden="true">B</span><span>TOEIC</span></label>
                    </fieldset>
                  </div>
                  <div className={styles.fillRow}>
                    <span>Mỗi ngày</span>
                    <fieldset>
                      <legend>Thời gian mỗi ngày</legend>
                      <label className="choice"><input type="radio" name="minutes" value="5" /><span className="bubble" aria-hidden="true"></span><span>5 phút</span></label>
                      <label className="choice"><input type="radio" name="minutes" value="10" defaultChecked /><span className="bubble" aria-hidden="true"></span><span>10 phút</span></label>
                      <label className="choice"><input type="radio" name="minutes" value="20" /><span className="bubble" aria-hidden="true"></span><span>20 phút</span></label>
                    </fieldset>
                  </div>
                </form>
                <p className="muted small" id="plan-note" aria-live="polite" style={{ marginTop: 'var(--sp-2)' }}>Tô thử hai ô trên. Bạn có thể lưu kế hoạch trong phần thiết lập học sau khi đăng nhập.</p>
              </div>

              <section className={styles.quiz} aria-labelledby="quiz-title" aria-live="polite"
                onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
                <div className={styles.quizHead}>
                  <span id="quiz-title">Thử một câu</span>
                  <span id="quiz-code">Câu {quizIdx + 1}/{QUIZ.length} ({q.dir})</span>
                </div>
                <div className={styles.quizTimer} aria-hidden="true"><span key={`${tick}-${hover}`} data-paused={hover || undefined} style={{ animationDuration: `${CARD_INTERVAL_MS}ms` }} /></div>
                <div className={styles.quizStage}>
                <div key={quizIdx} className={`${styles.quizBody} ${styles.quizBodySwap}`}>
                  <p className={`${styles.quizPrompt} ${!q.en ? styles.quizPromptVi : ''}`}>{q.prompt}</p>
                  <p className={styles.quizSub}>{q.sub}{q.pos ? `  ${q.pos}` : ''}</p>
                  <ul className={styles.quizOptions} role="list">
                    {q.options.map((opt, i) => {
                      let dataResult = undefined;
                      if (shown) {
                        if (i === q.answer) dataResult = shown.isCorrect ? 'correct' : 'answer';
                        else if (i === shown.selected && !shown.isCorrect) dataResult = 'wrong';
                      }
                      return (
                        <li key={i}>
                          <button
                            type="button"
                            onClick={() => handleQuizSelect(i)}
                            disabled={shown !== null}
                            data-result={dataResult}
                          >
                            <span className={`bubble ${dataResult === 'correct' || dataResult === 'wrong' ? 'is-filled' : ''}`} aria-hidden="true">{['A','B','C','D'][i]}</span>
                            <span className={q.en ? '' : 'en'}>{opt}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                </div>
                <div className={styles.quizFoot}>
                  <p className={`${styles.verdict} verdict`} role="status" data-kind={shown ? (shown.isCorrect ? 'ok' : 'no') : undefined}>
                    {shown ? (shown.isCorrect ? `Đúng. ${q.note}` : `Chưa đúng, đáp án là ${['A','B','C','D'][q.answer]}. ${q.note}`) : 'Chọn một đáp án. Thẻ tự đổi sau 10 giây.'}
                  </p>
                  <button type="button" className="btn btn-secondary" onClick={nextQuiz}>Câu tiếp</button>
                </div>
              </section>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section} style={{ background: 'var(--field)' }}>
        <div className={styles.wrap}>
          <h2>Một vòng học khép kín</h2>
          <p className={styles.intro}>Mỗi bước dùng kết quả của bước trước. Sai ở bài luyện thì từ đó quay lại sớm trong lịch ôn.</p>
          <ol className={styles.loop} role="list">
            <li><span className={styles.no}>1</span><h3>Chọn hoặc tạo bộ thẻ</h3><p>Sao chép bộ mẫu Giao tiếp, TOEIC, hoặc tự tạo và nhập từ tệp Excel.</p></li>
            <li><span className={styles.no}>2</span><h3>Học từ mới</h3><p>Lật thẻ, nghe phát âm, xem ví dụ. Số từ mới mỗi ngày do bạn đặt.</p></li>
            <li><span className={styles.no}>3</span><h3>Ôn đúng lúc</h3><p>Chiều Việt → Anh bạn phải gõ từ, gõ sai thì không được tính là đã nhớ. Từ hay quên quay lại sớm, từ đã chắc giãn dần.</p></li>
            <li><span className={styles.no}>4</span><h3>Luyện kỹ năng</h3><p>Chọn nghĩa, nghe viết, điền chỗ trống, phân biệt từ dễ nhầm.</p></li>
            <li><span className={styles.no}>5</span><h3>Xem tiến độ</h3><p>Thống kê từ dữ liệu thật; chưa đủ dữ liệu thì hiện là chưa đủ, không đoán.</p></li>
          </ol>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.wrap}>
          <h2>Mỗi mặt thẻ là một câu hỏi</h2>
          <p className={styles.intro}>Ví dụ với từ <em>recipe</em>, bạn có thể nhớ nghĩa rất chắc nhưng vẫn viết sai. Hai chiều có lịch riêng: từ đã ôn theo ngày mà trả lời sai ở bài luyện thì chiều đó được hỏi lại trong 24 giờ, chiều kia giữ nguyên.</p>
          <div className={styles.schedGrid}>
            <div className={styles.sched}>
              <div className={styles.schedHead}>
                <div className="stack-sm"><span className={styles.word}>recipe</span><span className="muted">Anh → Việt</span></div>
                <span className="badge badge-success">Nhớ chắc</span>
              </div>
              <table>
                <caption>Ví dụ: bạn nhớ đúng nghĩa nhiều lần liền, lịch ôn giãn ra 2 tuần.</caption>
                <thead><tr><th>Câu trả lời gần nhất</th><th>Lần học trước</th><th>Lần ôn tới</th></tr></thead>
                <tbody><tr><td>Đúng</td><td>Hôm qua</td><td className={styles.when}>Sau 2 tuần</td></tr></tbody>
              </table>
            </div>
            <div className={styles.sched}>
              <div className={styles.schedHead}>
                <div className="stack-sm"><span className={styles.word}>công thức (nấu ăn)</span><span className="muted">Việt → Anh</span></div>
                <span className="badge badge-warning">Hay quên</span>
              </div>
              <table>
                <caption>Ví dụ: bạn nhầm với receipt khi gõ từ, lịch ôn kéo về trong 24 giờ.</caption>
                <thead><tr><th>Câu trả lời gần nhất</th><th>Lần học trước</th><th>Lần ôn tới</th></tr></thead>
                <tbody><tr><td>Gõ “receipt”</td><td>Hôm nay</td><td className={styles.when}>Ngày mai</td></tr></tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.close}`}>
        <div className={styles.wrap}>
          <h2>Bắt đầu từ số 0</h2>
          <p>Tạo tài khoản bằng email của bạn và xác thực qua liên kết trong thư để lưu thiết lập học và quản lý bộ thẻ.</p>
          <div><Link href={me ? '/hom-nay' : '/hoc-thu'} className={`btn btn-lg ${styles.btnOnDark}`}>{me ? 'Vào học ngay' : 'Học thử không cần tài khoản'}</Link></div>
        </div>
      </section>
    </>
  );
}
