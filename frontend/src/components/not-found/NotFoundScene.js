'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LostMuc } from './LostMuc';
import { ANSWERS, DIZZY_LINE, GREETING, LOST_WORDS } from './not-found-copy';
import styles from './NotFound.module.css';

/* ----- Hằng số tương tác ----- */
const PUPIL_MAX_X = 4.5;        // biên độ con ngươi (đơn vị viewBox SVG)
const PUPIL_MAX_Y = 5.5;
const LEAN_MAX_DEG = 6;         // Mực nghiêng người theo con trỏ
const EYE_CENTER = { x: 80, y: 66 };           // tâm hai mắt trong viewBox
const VIEWBOX = { x: -8, y: -18, w: 190, h: 180 };
const IDLE_AFTER_MS = 4500;     // không có con trỏ bao lâu thì Mực tự nhìn quanh
const DIZZY_CLICKS = 5;         // số lần chạm liên tiếp để Mực chóng mặt
const DIZZY_WINDOW_MS = 2400;
const INK_DROPS = 9;            // số giọt mực bắn ra mỗi lần chạm

/** Hook theo dõi prefers-reduced-motion (cập nhật khi người dùng đổi cài đặt hệ thống). */
function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);
  return reduced;
}

/** Tạo một loạt giọt mực với hướng bay ngẫu nhiên; mỗi loạt có id riêng để React mount lại animation. */
function makeInkBurst(id) {
  return {
    id,
    drops: Array.from({ length: INK_DROPS }, (_, i) => {
      const angle = (Math.PI * 2 * i) / INK_DROPS + (Math.random() - 0.5) * 0.6;
      const dist = 48 + Math.random() * 46;
      return {
        dx: Math.round(Math.cos(angle) * dist),
        dy: Math.round(Math.sin(angle) * dist * 0.8 + 18), // hơi rơi xuống như có trọng lực
        size: Math.round(6 + Math.random() * 9),
        delay: Math.round(Math.random() * 60),
      };
    }),
  };
}

export function NotFoundScene() {
  const pathname = usePathname() || '';
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const sceneRef = useRef(null);      // khung chứa Mực, nhận biến CSS --lean
  const svgWrapRef = useRef(null);    // dùng để quy đổi tọa độ màn hình -> viewBox
  const pupilsRef = useRef(null);
  const bodyRef = useRef(null);       // phần tử chạy animation nhún/xoay bằng WAAPI

  const lookTarget = useRef(null);    // {x, y} toạ độ màn hình Mực đang nhìn, null = nhìn thẳng
  const frame = useRef(0);
  const clickTimes = useRef([]);
  const timers = useRef(new Set());

  const [mood, setMood] = useState('idle');
  const [blinking, setBlinking] = useState(false);
  const [wordIndex, setWordIndex] = useState(-1);   // -1 = đang hiện lời chào
  const [speech, setSpeech] = useState(GREETING);
  const [hoverKey, setHoverKey] = useState(null);
  const [ink, setInk] = useState(null);
  const [taps, setTaps] = useState(0);

  /** setTimeout có quản lý: tự huỷ khi unmount để tránh setState trên component đã gỡ. */
  const later = useCallback((fn, ms) => {
    const id = window.setTimeout(() => { timers.current.delete(id); fn(); }, ms);
    timers.current.add(id);
    return id;
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => { pending.forEach(id => window.clearTimeout(id)); pending.clear(); };
  }, []);

  /**
   * Áp vị trí con ngươi + độ nghiêng theo lookTarget.
   * Ghi thẳng vào DOM (style) thay vì setState để không re-render 60 lần/giây.
   */
  const applyLook = useCallback(() => {
    frame.current = 0;
    const wrap = svgWrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    if (!rect.width) return;

    let ox = 0;
    let oy = 0;
    let lean = 0;
    const target = lookTarget.current;
    if (target) {
      // Quy đổi tâm mắt từ viewBox sang toạ độ màn hình
      const cx = rect.left + ((EYE_CENTER.x - VIEWBOX.x) / VIEWBOX.w) * rect.width;
      const cy = rect.top + ((EYE_CENTER.y - VIEWBOX.y) / VIEWBOX.h) * rect.height;
      const dx = target.x - cx;
      const dy = target.y - cy;
      const dist = Math.hypot(dx, dy) || 1;
      // Càng xa thì con ngươi càng chạm mép tròng; gần thì nhìn gần thẳng
      const reach = Math.min(dist / (rect.width * 0.9), 1);
      ox = (dx / dist) * PUPIL_MAX_X * reach;
      oy = (dy / dist) * PUPIL_MAX_Y * reach;
      lean = Math.max(-1, Math.min(1, dx / (window.innerWidth / 2))) * LEAN_MAX_DEG;
    }
    if (pupilsRef.current) pupilsRef.current.style.transform = `translate(${ox.toFixed(2)}px, ${oy.toFixed(2)}px)`;
    sceneRef.current?.style.setProperty('--lean', `${lean.toFixed(2)}deg`);
  }, []);

  const lookAt = useCallback((point) => {
    lookTarget.current = point;
    if (!frame.current) frame.current = window.requestAnimationFrame(applyLook);
  }, [applyLook]);

  /* Theo dõi con trỏ / ngón tay trên toàn cửa sổ; khi đứng yên lâu thì tự nhìn quanh. */
  useEffect(() => {
    let idleTimer = 0;
    let wanderTimer = 0;

    const wander = () => {
      if (document.hidden) { wanderTimer = window.setTimeout(wander, 1600); return; }
      const rect = svgWrapRef.current?.getBoundingClientRect();
      if (rect) {
        // Nhìn một điểm ngẫu nhiên quanh Mực, như đang tìm trang bị lạc
        lookAt({
          x: rect.left + rect.width / 2 + (Math.random() - 0.5) * rect.width * 2.4,
          y: rect.top + rect.height / 2 + (Math.random() - 0.5) * rect.height * 1.4,
        });
      }
      wanderTimer = window.setTimeout(wander, 1300 + Math.random() * 1200);
    };

    const onPointer = (event) => {
      window.clearTimeout(idleTimer);
      window.clearTimeout(wanderTimer);
      lookAt({ x: event.clientX, y: event.clientY });
      idleTimer = window.setTimeout(wander, IDLE_AFTER_MS);
    };
    const onLeave = () => lookAt(null);

    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('pointerdown', onPointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    idleTimer = window.setTimeout(wander, IDLE_AFTER_MS);

    return () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.clearTimeout(idleTimer);
      window.clearTimeout(wanderTimer);
      if (frame.current) window.cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [lookAt]);

  /* Chớp mắt ngẫu nhiên 2.5–5.5s; bỏ qua khi tab đang ẩn hoặc người dùng giảm chuyển động. */
  useEffect(() => {
    if (reducedMotion) return undefined;
    let timer = 0;
    let open = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        if (!document.hidden) {
          setBlinking(true);
          open = window.setTimeout(() => setBlinking(false), 140);
        }
        schedule();
      }, 2500 + Math.random() * 3000);
    };
    schedule();
    return () => { window.clearTimeout(timer); window.clearTimeout(open); };
  }, [reducedMotion]);

  /** Chạy animation một lần bằng Web Animations API (dễ restart hơn class CSS). */
  const play = useCallback((keyframes, options) => {
    const el = bodyRef.current;
    if (!el || reducedMotion || typeof el.animate !== 'function') return;
    try {
      el.getAnimations?.().forEach(a => a.cancel());
      el.animate(keyframes, options);
    } catch {
      // Trình duyệt cũ không hỗ trợ một số keyframe: bỏ qua, tương tác vẫn hoạt động
    }
  }, [reducedMotion]);

  /** Chạm/click vào Mực: phun mực, đổi biểu cảm, dạy một từ mới; chạm dồn dập thì chóng mặt. */
  const pokeMuc = useCallback(() => {
    if (mood === 'dizzy') return; // đang chóng mặt thì bỏ qua để animation chạy trọn

    const now = Date.now();
    clickTimes.current = [...clickTimes.current.filter(t => now - t < DIZZY_WINDOW_MS), now];
    setTaps(n => n + 1);
    if (!reducedMotion) setInk(makeInkBurst(now));

    if (clickTimes.current.length >= DIZZY_CLICKS) {
      clickTimes.current = [];
      setMood('dizzy');
      setSpeech(DIZZY_LINE);
      play(
        [{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(380deg)' }, { transform: 'rotate(360deg)' }],
        { duration: 1100, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
      );
      later(() => setMood('idle'), 2200);
      return;
    }

    const next = (wordIndex + 1) % LOST_WORDS.length;
    setWordIndex(next);
    setSpeech(LOST_WORDS[next].line);
    setMood('surprised');
    // Nhún kiểu "squash & stretch"
    play(
      [
        { transform: 'translateY(0) scale(1, 1)' },
        { transform: 'translateY(6px) scale(1.12, 0.86)', offset: 0.22 },
        { transform: 'translateY(-22px) scale(0.92, 1.1)', offset: 0.55 },
        { transform: 'translateY(0) scale(1.04, 0.96)', offset: 0.82 },
        { transform: 'translateY(0) scale(1, 1)' },
      ],
      { duration: 620, easing: 'ease-out' },
    );
    later(() => setMood(m => (m === 'surprised' ? 'idle' : m)), 700);
  }, [mood, wordIndex, reducedMotion, play, later]);

  /** Rê chuột / focus vào một đáp án: Mực nhìn về phía đó, cười và nói lời gợi ý. */
  const onAnswerEnter = useCallback((answer, event) => {
    setHoverKey(answer.key);
    if (mood !== 'dizzy') setMood('happy');
    const rect = event.currentTarget.getBoundingClientRect();
    lookAt({ x: rect.left + 24, y: rect.top + rect.height / 2 });
  }, [mood, lookAt]);

  const onAnswerLeave = useCallback(() => {
    setHoverKey(null);
    setMood(m => (m === 'happy' ? 'idle' : m));
  }, []);

  /** Đáp án D: quay lại; nếu mở thẳng link 404 (không có lịch sử) thì về trang chủ. */
  const goBack = useCallback(() => {
    if (typeof window !== 'undefined' && window.history.length > 1) router.back();
    else router.push('/');
  }, [router]);

  const hovered = ANSWERS.find(a => a.key === hoverKey);
  const word = wordIndex >= 0 ? LOST_WORDS[wordIndex] : null;
  const bubbleText = hovered ? hovered.say : speech;

  return (
    <main id="main" className={styles.card} aria-labelledby="nf-title">
      {/* ===== Cột trái: số 404 với Mực làm số 0 ===== */}
      <section className={styles.stage} aria-label="Minh hoạ lỗi 404">
        <div className={styles.bubble} aria-live="polite" aria-atomic="true">
          <p className={styles.bubbleLine}>{bubbleText}</p>
          {word && !hovered && mood !== 'dizzy' && (
            <p className={styles.bubbleWord} lang="en">
              <strong>{word.word}</strong>{' '}
              <span className={styles.ipa}>{word.ipa}</span>{' '}
              <em className={styles.pos}>{word.pos}</em>
              <span className={styles.meaning} lang="vi">{word.vi}</span>
            </p>
          )}
        </div>

        <div className={styles.digits} ref={sceneRef}>
          <span className={styles.digit} aria-hidden="true">4</span>

          <div className={styles.zero}>
            {/* Vòng bút chì đỏ khoanh "đáp án sai" quanh Mực, vẽ dần khi tải trang */}
            <svg className={styles.ring} viewBox="0 0 200 200" aria-hidden="true">
              <path d="M100 12c52 0 86 36 86 86 0 55-40 92-90 90C44 186 12 150 14 98 16 46 50 10 106 14" pathLength="1" />
            </svg>

            <button
              type="button"
              className={styles.mucButton}
              onClick={pokeMuc}
              aria-label={`Chạm vào Mực để học một từ mới (đã chạm ${taps} lần)`}
            >
              <span className={styles.float}>
                <span className={styles.lean}>
                  <span ref={bodyRef} className={styles.body}>
                    <span ref={svgWrapRef} className={styles.svgWrap}>
                      <LostMuc mood={mood} blinking={blinking} pupilsRef={pupilsRef} />
                    </span>
                  </span>
                </span>
              </span>
              <span className={styles.shadow} aria-hidden="true" />
            </button>

            {/* Giọt mực bắn ra khi chạm; key đổi mỗi lần => animation chạy lại */}
            {ink && (
              <span key={ink.id} className={styles.ink} aria-hidden="true">
                {ink.drops.map((d, i) => (
                  <span
                    key={i}
                    className={styles.drop}
                    style={{ '--dx': `${d.dx}px`, '--dy': `${d.dy}px`, '--size': `${d.size}px`, '--delay': `${d.delay}ms` }}
                  />
                ))}
              </span>
            )}
          </div>

          <span className={styles.digit} aria-hidden="true">4</span>
        </div>

        <p className={styles.tapHint}>Mẹo: chạm vào Mực, liên tục 5 lần thì… thử xem.</p>
      </section>

      {/* ===== Cột phải: thông điệp + "phiếu trả lời" điều hướng ===== */}
      <section className={styles.content}>
        <p className={styles.stamp}><span>Lỗi 404</span></p>
        <h1 id="nf-title" className={styles.title}>Trang này không có trong đề</h1>
        <p className={styles.lede}>
          Mực đã lật hết từng phiếu mà vẫn chưa thấy trang bạn cần. Có thể địa chỉ bị gõ nhầm,
          hoặc trang đã được chuyển sang chỗ khác.
        </p>

        {pathname && (
          <p className={styles.path}>
            <span className={styles.pathLabel}>Địa chỉ bạn mở</span>
            <code className={styles.pathCode} title={pathname}>{pathname}</code>
          </p>
        )}

        <nav className={styles.answers} aria-labelledby="nf-question">
          <p id="nf-question" className={styles.question}>
            <span className={styles.qNum} aria-hidden="true">404</span>
            Bạn muốn đi đâu tiếp?
          </p>
          <ol className={styles.answerList}>
            {ANSWERS.map(answer => {
              const inner = (
                <>
                  <span className={styles.bubbleMark} aria-hidden="true"><span>{answer.key}</span></span>
                  <span className={styles.answerText}>
                    <span className={styles.answerLabel}>{answer.label}</span>
                    <span className={styles.answerHint}>{answer.hint}</span>
                  </span>
                  <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </>
              );
              const handlers = {
                onPointerEnter: e => onAnswerEnter(answer, e),
                onPointerLeave: onAnswerLeave,
                onFocus: e => onAnswerEnter(answer, e),
                onBlur: onAnswerLeave,
              };
              return (
                <li key={answer.key}>
                  {answer.href
                    ? <Link className={styles.answer} href={answer.href} {...handlers}>{inner}</Link>
                    : <button type="button" className={styles.answer} onClick={goBack} {...handlers}>{inner}</button>}
                </li>
              );
            })}
          </ol>
        </nav>
      </section>
    </main>
  );
}
