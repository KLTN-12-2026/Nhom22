'use client';
import { SpeakButton } from '@/components/content/SpeakButton';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { SoundToggle } from '@/components/ui/SoundToggle';
import { useState, useEffect, useEffectEvent, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { Button, ConfirmDialog, EmptyState, Icon } from '@/components/ui';
import { WaitReview } from '@/components/learning/WaitReview';
import { fx, RATE_SOUND, nextReviewText, isScheduleKept } from '@/lib/fx';
import { mucContext, mucReview } from '@/lib/mascot.mjs';
import { useRealtimeEvent } from '@/hooks/useEventStream';
import { isLeech, nextOpenAt, pickStudyItem, reviewWhileWaiting, sessionProgress } from '@/lib/study-queue.mjs';
import { allowedRatings, letterHint, dueLabel } from '@/lib/answer-check.mjs';
import { hideQueued, keepForRetry, mergeReview, readOutbox, sendOutbox, writeOutbox } from '@/lib/review-outbox.mjs';
import { useMe } from '@/hooks/useMe';
import { CardMedia } from '@/components/content/CardMedia';
import { ExplainSentence } from '@/components/ai/ExplainSentence';

const currentTime = () => Date.now();

function generateClientEventId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'ev_' + currentTime() + '_' + Math.random().toString(36).substring(2, 9);
}

function FlashcardSessionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const { data: me } = useMe();
  const flipButton = useRef(null);
  const rateButtons = useRef([]);
  const faceRef = useRef(null);
  const cardStartTimeRef = useRef(0);
  const finishStarted = useRef(false);

  const [otherSession, setOtherSession] = useState(false);
  useRealtimeEvent('PHIEN_HOC_MOI', sessionId => {
    if (sessionId && sessionId !== String(id)) setOtherSession(true);
  });
  const [flippedKey, setFlippedKey] = useState(null);
  const [queueDraft, setQueue] = useState(null);
  const [notice, setNotice] = useState('');
  const [typed, setTyped] = useState({ key: null, text: '', hint: false });
  const [now, setNow] = useState(currentTime);
  const [pickedAt, setPickedAt] = useState(currentTime);
  const [outbox, setOutbox] = useState(() => (typeof window === 'undefined' || !id ? [] : readOutbox(id)));
  const [stopped, setStopped] = useState(false);
  const [graded, setGraded] = useState(() => new Set());
  const [sending, setSending] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [known, setKnown] = useState(null);
  const flushing = useRef(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['session', id],
    queryFn: () => apiFetch(`/api/v1/learning/sessions/${id}`),
    enabled: !!id
  });

  const session = data;
  const queue = hideQueued(queueDraft ?? data?.hangDoi ?? [], outbox);

  const reviewMutation = useMutation({
    mutationFn: (body) => apiFetch(`/api/v1/learning/sessions/${id}/reviews`, { method: 'POST', body: JSON.stringify(body) }),
  });

  const knownMutation = useMutation({
    mutationFn: item => apiFetch(`/api/v1/learning/sessions/${id}/known`, { method: 'POST', body: JSON.stringify({ theId: item.theId }) }),
    onSuccess: (res, item) => {
      setKnown(item);
      setQueue(current => (current ?? data?.hangDoi ?? []).map(q => (q.theId === item.theId ? { ...q, trangThai: 'DA_TRA_LOI', tienDo: res.tienDo } : q)));
      setFlippedKey(null);
      setPickedAt(currentTime());
    },
    onError: err => setNotice(err.message)
  });

  const undoMutation = useMutation({
    mutationFn: item => apiFetch(`/api/v1/learning/sessions/${id}/known/${item.theId}`, { method: 'DELETE' }),
    onSuccess: (res, item) => {
      setKnown(null);
      setQueue(current => (current ?? data?.hangDoi ?? []).map(q => (q.theId === item.theId ? { ...q, trangThai: 'CHUA_TRA_LOI', tienDo: res.tienDo } : q)));
      setFlippedKey(null);
      setPickedAt(currentTime());
    },
    onError: err => { setKnown(null); setNotice(err.message); }
  });

  const suspendMutation = useMutation({
    mutationFn: item => apiFetch(`/api/v1/cards/${item.theId}/progress/suspend`, { method: 'PUT', body: JSON.stringify({ tamNgung: true }) }),
    onSuccess: (res, item) => {
      setQueue(current => (current ?? data?.hangDoi ?? []).map(q => (q.theId === item.theId ? { ...q, trangThai: 'BO_QUA' } : q)));
      setFlippedKey(null);
      setPickedAt(currentTime());
      setNotice('');
    },
    onError: err => setNotice(err.message)
  });

  const finishMutation = useMutation({
    mutationFn: () => apiFetch(`/api/v1/learning/sessions/${id}/finish`, { method: 'POST' }),
    onSuccess: () => router.replace(`/hoc-tong-ket?id=${id}`),
    onError: () => { finishStarted.current = false; }
  });

  const startFinish = () => {
    if (finishStarted.current) return;
    finishStarted.current = true;
    finishMutation.mutate();
  };

  useEffect(() => {
    function onKeyDown(event) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey ||
        event.target.closest('input, textarea, select, button, a, [contenteditable="true"], dialog') || document.querySelector('dialog[open]')) return;
      if (event.key.toLowerCase() === 'p') {
        const card = faceRef.current;
        const speak = card?.querySelector(card.dataset.flipped ? '.flipcard-back .flipcard-word button' : '.flipcard-front .flipcard-word button')
          ?? (card?.dataset.flipped ? card.querySelector('.flipcard-front .flipcard-word button') : null);
        if (speak && !speak.disabled) { event.preventDefault(); speak.click(); }
        return;
      }
      const button = event.code === 'Space' ? flipButton.current : rateButtons.current[Number(event.key) - 1];
      if (button && !button.disabled) { event.preventDefault(); button.click(); }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const active = session?.trangThai === 'DANG_HOC';
  const pending = queue.filter(q => q.trangThai === 'CHUA_TRA_LOI' && q.the);
  const currentItem = stopped ? null : pickStudyItem(pending, pickedAt, session?.hetGioAt);
  const { total: cardCount, done: doneCount, learning: learningCount, percent: progressPercent } = sessionProgress(queue);
  const waitUntil = active && !stopped && !currentItem ? nextOpenAt(pending, pickedAt, session?.hetGioAt) : null;
  const waitSeconds = waitUntil ? Math.max(1, Math.ceil((waitUntil - now) / 1000)) : 0;
  const timeUp = !!session?.hetGioAt && Date.parse(session.hetGioAt) <= now;
  const holdingForUndo = !!known && !currentItem && !waitUntil;
  const shouldFinish = active && !currentItem && !waitUntil && !holdingForUndo && !knownMutation.isPending && !undoMutation.isPending && outbox.length === 0;
  const currentKey = currentItem ? `${currentItem.theId}:${currentItem.thuTu}` : null;
  const flipped = flippedKey !== null && flippedKey === currentKey;
  const typing = session?.chieuHoc === 'VI_EN';
  const answer = typed.key === currentKey ? typed.text : '';
  const checkedRatings = typing ? allowedRatings(currentItem?.the?.tu, answer) : ['QUEN', 'KHO', 'NHO', 'DE'];
  const selfAccepted = typing && typed.key === currentKey && !!typed.self && !!answer.trim() && !checkedRatings.includes('KHO');
  const allowed = selfAccepted ? ['QUEN', 'KHO'] : checkedRatings;
  const keepsInterval = selfAccepted && currentItem?.tienDo?.trangThai === 'ON_TAP' && Date.parse(currentItem.tienDo.hanOnAt) <= pickedAt + 43200000;
  const previewSeconds = rate => (keepsInterval && rate === 'KHO' ? currentItem.tienDo.khoangOnNgay * 86400 : currentItem?.duKien?.[rate]);
  const answerRight = allowed.includes('NHO');

  useEffect(() => {
    cardStartTimeRef.current = currentTime();
    if (currentKey) fx.turn(faceRef.current);
  }, [currentKey]);

  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(() => setNow(currentTime()), 1000);
    return () => clearInterval(timer);
  }, [active]);

  useEffect(() => {
    if (!waitUntil) return undefined;
    const timer = setTimeout(() => { const at = currentTime(); setNow(at); setPickedAt(at); }, Math.max(0, waitUntil - currentTime()));
    return () => clearTimeout(timer);
  }, [waitUntil]);

  useEffect(() => {
    if (session?.trangThai === 'KET_THUC') router.replace(`/hoc-tong-ket?id=${id}`);
  }, [session?.trangThai, router, id]);

  useEffect(() => {
    if (shouldFinish && finishMutation.isIdle) startFinish();
  });

  const resultRef = useRef(null);
  useEffect(() => {
    if (flipped && typing) resultRef.current?.focus();
  }, [flipped, typing]);

  const contextCard = flipped ? currentItem?.the : null;
  useEffect(() => {
    mucContext(contextCard?.tu ? { tu: contextCard.tu, nghiaVi: contextCard.nghiaVi, cau: contextCard.viDuEn, nguon: 'the' } : null);
  }, [contextCard?.tu, contextCard?.nghiaVi, contextCard?.viDuEn]);

  const ratings = [['QUEN', 'Quên'], ['KHO', 'Khó'], ['NHO', 'Nhớ'], ['DE', 'Dễ']];

  const advance = () => {
    const at = currentTime();
    setKnown(null);
    setFlippedKey(null);
    setNow(at);
    setPickedAt(at);
    if (session?.hetGioAt && Date.parse(session.hetGioAt) <= at) setStopped(true);
  };

  const changeOutbox = entries => {
    writeOutbox(id, entries);
    setOutbox(entries);
  };

  const mergeResult = (theId, res) => setQueue(current => mergeReview(current ?? data?.hangDoi ?? [], theId, res));

  const markGraded = theId => setGraded(current => new Set(current).add(theId));

  const celebrate = (item, rate, res) => {
    markGraded(item.theId);
    mucReview(rate !== 'QUEN', { tu: item.the?.tu, theId: item.theId });
    fx.play(RATE_SOUND[rate]);
    const button = rateButtons.current[ratings.findIndex(([value]) => value === rate)];
    const text = !res ? 'Đã giữ trên máy' : res.laiTrongPhien ? 'Gặp lại trong phiên này' : isScheduleKept(res) ? 'Ôn sớm, giữ lịch cũ' : nextReviewText(res.tienDo?.hanOnAt);
    if (button) fx.floatText(button, text, RATE_SOUND[rate]);
  };

  const keepOffline = (item, rate, body) => {
    changeOutbox([...readOutbox(id), { rate, body, userId: me?.id }]);
    celebrate(item, rate, null);
    advance();
  };

  const submitReview = async (item, rate, body) => {
    setNotice('');
    try {
      const res = await reviewMutation.mutateAsync(body);
      celebrate(item, rate, res);
      mergeResult(item.theId, res);
      advance();
    } catch (err) {
      const queueNow = queueDraft ?? data?.hangDoi ?? [];
      if (keepForRetry(err.status)) {
        keepOffline(item, rate, body);
      } else if (err.code === 'VERSION_CONFLICT') {
        setQueue(null);
        await refetch();
        setFlippedKey(null);
        setNotice('Thẻ này vừa được chấm ở phiên khác nên lịch ôn đã đổi. Đã tải lại phiên theo trạng thái mới; nếu thẻ còn đến hạn, bạn chấm lại theo trí nhớ của mình.');
      } else if (err.code === 'CONFLICT') {
        router.replace(`/hoc-tong-ket?id=${id}`);
      } else if (err.status === 404) {
        router.replace('/luyen-tap');
      } else if ((err.data?.message || '').includes('suất từ mới')) {
        const isNew = q => q.trangThai === 'CHUA_TRA_LOI' && (!q.tienDo || q.tienDo.trangThai === 'MOI');
        const skipped = queueNow.filter(isNew).length;
        setQueue(queueNow.map(q => (isNew(q) ? { ...q, trangThai: 'BO_QUA' } : q)));
        setFlippedKey(null);
        setNotice(`Hôm nay bạn đã học đủ số từ mới theo thiết lập. ${skipped} từ mới còn lại được để dành cho ngày mai, phiên tiếp tục với các thẻ ôn.`);
      } else if (err.status === 422 && (err.data?.message || '').includes('đã được trả lời')) {
        setQueue(null);
        await refetch();
        setFlippedKey(null);
        setNotice('Thẻ này đã được chấm ở tab hoặc thiết bị khác. Đã tải lại phiên, kết quả đó được giữ nguyên.');
      } else if (err.status === 422) {
        setQueue(queueNow.map(q => (q.theId === item.theId && q.thuTu === item.thuTu ? { ...q, trangThai: 'BO_QUA' } : q)));
        setNotice(err.data?.message || 'Thẻ này không còn trong phiên, chuyển sang thẻ tiếp theo.');
      } else {
        setNotice(err.message || 'Lỗi khi lưu kết quả ôn');
      }
    }
  };

  const handleRate = async (rate) => {
    if (!currentItem || !flipped || reviewMutation.isPending || !allowed.includes(rate)) return;
    const item = currentItem;
    const body = {
      clientEventId: generateClientEventId(),
      theId: item.theId,
      chieuHoc: session.chieuHoc,
      danhGia: rate,
      expectedVersion: item.tienDo?.version ?? 0,
      thoiGianTraLoiMs: Math.min(120000, Math.max(100, currentTime() - cardStartTimeRef.current)),
      ...(typing ? { cauTraLoi: answer.trim() } : {}),
      ...(selfAccepted && rate === 'KHO' ? { tuNhanDung: true } : {})
    };
    if (outbox.length || !navigator.onLine) keepOffline(item, rate, body);
    else await submitReview(item, rate, body);
  };

  const flushOutbox = async () => {
    if (flushing.current) return;
    flushing.current = true;
    setSending(true);
    try {
      const { rejected } = await sendOutbox(id, {
        userId: me?.id,
        send: (sessionId, body) => apiFetch(`/api/v1/learning/sessions/${sessionId}/reviews`, { method: 'POST', body: JSON.stringify(body) }),
        onSent: (body, res) => {
          mergeResult(body.theId, res);
          setOutbox(current => current.filter(entry => entry.body.clientEventId !== body.clientEventId));
        }
      });
      setOutbox(readOutbox(id));
      if (rejected) {
        setQueue(null);
        refetch();
        setNotice(`${rejected} kết quả chấm lúc mất mạng không còn hợp lệ (thẻ đã chấm ở nơi khác, hết suất từ mới hoặc phiên đã kết thúc). Đã tải lại phiên.`);
      }
    } finally {
      flushing.current = false;
      setSending(false);
    }
  };

  const sessionReady = active && !!data;
  const hasOutbox = outbox.length > 0;
  const onRetry = useEffectEvent(() => { if (navigator.onLine) flushOutbox(); });

  useEffect(() => {
    if (!hasOutbox || !sessionReady) return undefined;
    const run = () => onRetry();
    const first = setTimeout(run, 1500);
    const timer = setInterval(run, 10000);
    window.addEventListener('online', run);
    return () => { clearTimeout(first); clearInterval(timer); window.removeEventListener('online', run); };
  }, [hasOutbox, sessionReady]);

  if (!id) return (
      <EmptyState className="page sheet missing-session" role="alert" heading="h1" title="Thiếu mã phiên học." action={{ href: '/hom-nay', label: 'Về trang Hôm nay' }} />
  );
  if (isLoading) return <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>Đang tải phiên học...</div>;
  if (error || !session) {
    return (
      <div style={{ padding: 'var(--space-8)' }}>
        <p className="notice notice-danger" role="alert">
          {error?.status === 404 ? 'Không tìm thấy phiên học.' : 'Lỗi tải phiên học.'} <Link href="/luyen-tap">Chọn bài học khác</Link>
        </p>
      </div>
    );
  }

  const handleFlip = () => {
    fx.play('flip');
    setFlippedKey(currentKey);
  };

  const handleExit = () => {
    if (hasOutbox) {
      setNotice('Còn kết quả chấm chưa gửi được. Hãy kết nối mạng và gửi lại trước khi kết thúc phiên để không mất kết quả.');
      return;
    }
    setLeaving(true);
  };

  const the = currentItem?.the;
  const englishFront = session.chieuHoc === 'EN_VI';
  const finishing = finishMutation.isPending || finishMutation.isSuccess || (shouldFinish && !finishMutation.isError);

  return (
    <div className="session">
      <header className="session-bar">
        <Button variant="ghost" className="btn-icon" aria-label="Kết thúc phiên học" onClick={handleExit} disabled={finishing}><Icon name="x" /></Button>
        <div className="grow">
          <p className="bar-title">{session.boTheTen || 'Tất cả bộ thẻ'}</p>
          <p className="bar-sub">{englishFront ? 'Anh → Việt' : 'Việt → Anh'}<span>{doneCount} / {cardCount} thẻ xong{learningCount ? ` · ${learningCount} đang nhớ dần` : ''}</span></p>
        </div>
        <span className="stamp" role="status">{reviewMutation.isPending ? 'Đang lưu…' : hasOutbox ? `Chờ gửi ${outbox.length}` : finishing ? 'Đang kết thúc…' : 'Đã lưu'}</span>
        <SoundToggle />
        <ThemeToggle className="theme-session" />
      </header>
      <div className="meter is-progress session-meter" role="progressbar" aria-label="Tiến độ phiên học" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(cardCount ? (doneCount * 100) / cardCount : 0)}>
        <span className="is-partial" style={{ '--v': progressPercent / 100 }} />
        <span style={{ '--v': cardCount ? doneCount / cardCount : 0 }} />
      </div>
      <main className="session-main" id="main">
        <div className="sheet flash">
          {otherSession && <p className="notice notice-warning study-error" role="status">Bạn vừa mở một phiên học khác ở tab hoặc thiết bị khác. Phiên này vẫn lưu từng thẻ đã chấm, nhưng nên học tiếp ở một nơi để tránh chấm trùng.</p>}
          {hasOutbox && (
            <div className="notice notice-warning study-error" role="status">
              <p>Chưa gửi được lên máy chủ. {outbox.length} kết quả chấm được giữ trên máy và tự gửi khi kết nối lại. Bạn cứ học tiếp; thẻ cần học lại sẽ quay lại sau khi gửi xong. Đừng tải lại trang khi chưa có mạng.</p>
              <Button variant="secondary" className="btn-sm" onClick={flushOutbox} disabled={sending}>{sending ? 'Đang gửi lại…' : 'Gửi lại ngay'}</Button>
            </div>
          )}
          {notice && <p className={`notice ${notice.startsWith('Hôm nay bạn đã học đủ') ? '' : 'notice-danger'} study-error`} role="alert">{notice}</p>}
          {finishMutation.isError && (
            <p className="notice notice-danger study-error" role="alert">{finishMutation.error.message || 'Chưa kết thúc được phiên. Hãy thử lại.'}</p>
          )}
          {known && !finishing && (
            <div className="notice study-error" role="status">
              <p>Đã hẹn ôn lại “{known.the?.tu}” sau 30 ngày. Lượt này không tính vào điểm, chuỗi hay số từ mới.</p>
              <Button variant="secondary" className="btn-sm" onClick={() => undoMutation.mutate(known)} disabled={undoMutation.isPending}>{undoMutation.isPending ? 'Đang hoàn tác…' : 'Hoàn tác'}</Button>
            </div>
          )}
          {currentItem && the && !finishing ? (
            <>
              {timeUp && <p className="flash-note" role="status">Đã hết {session.quyThoiGian} phút. Chấm nốt thẻ này rồi phiên sẽ kết thúc.</p>}
              <div className="form-head" style={{ marginBottom: 0, paddingBottom: 0, borderBottom: 0 }}>
                <div className="form-code"><span>Thẻ {doneCount + 1}</span><span>{englishFront ? 'Anh → Việt' : 'Việt → Anh'}</span></div>
              </div>
              <div key={currentKey} className="flipcard" ref={faceRef} data-flipped={flipped || undefined}
                onClick={event => { if (!typing && !flipped && !event.target.closest('button, a')) handleFlip(); }}>
                <div className="flipcard-inner">
                  <div className="flipcard-face flipcard-front" aria-hidden={flipped || undefined} inert={flipped || undefined}>
                    <p className="face-label">{englishFront ? 'Mặt trước · nhớ lại nghĩa' : 'Mặt trước · nhớ lại từ tiếng Anh'}</p>
                    <div className="flipcard-word">
                      <span className={englishFront ? 'flash-word' : 'flash-mean'} lang={englishFront ? 'en' : 'vi'}>{englishFront ? the.tu : the.nghiaVi}</span>
                      {englishFront && <SpeakButton text={the.tu} cardId={currentItem.theId} compact />}
                    </div>
                    {englishFront && the.phienAm && <p className="ipa">{the.phienAm}</p>}
                    {the.tuLoai && <p className="pos">{the.tuLoai}</p>}
                    <p className="flipcard-hint"><Icon name={typing ? 'edit' : 'refresh'} />{typing ? 'Gõ từ tiếng Anh vào ô bên dưới' : 'Chạm vào thẻ hoặc nhấn Space để lật'}</p>
                  </div>
                  <div className="flipcard-face flipcard-back" role="region" aria-label="Mặt sau" aria-hidden={!flipped || undefined} inert={!flipped || undefined}>
                    <p className="face-label">Mặt sau</p>
                    <div className="flipcard-word">
                      <span className={englishFront ? 'flash-mean' : 'flash-word'} lang={englishFront ? 'vi' : 'en'}>{englishFront ? the.nghiaVi : the.tu}</span>
                      {!englishFront && <SpeakButton text={the.tu} cardId={currentItem.theId} compact />}
                    </div>
                    {englishFront ? <p className="flipcard-sub" lang="en">{the.tu}</p> : the.phienAm && <p className="ipa">{the.phienAm}</p>}
                    {flipped && the.anhId && <CardMedia deckId={the.boTheId} cardId={the.id} role="ANH" autoShow eager />}
                    {the.viDuEn && (
                      <div className="flipcard-example">
                        <p className="example en" lang="en">“{the.viDuEn}”</p>
                        <SpeakButton sentence text={the.viDuEn} cardId={currentItem.theId} compact />
                      </div>
                    )}
                    {the.viDuEn && the.dichVi && <p className="flipcard-sub">{the.dichVi}</p>}
                    {the.viDuThem?.length > 0 && (
                      <ul className="flipcard-more" role="list" aria-label="Ví dụ khác">
                        {the.viDuThem.map(item => (
                          <li key={item.viDuEn}><span className="en" lang="en">{item.viDuEn}</span>{item.dichVi && <small>{item.dichVi}</small>}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
              {flipped && the.viDuEn && <ExplainSentence key={`explain-${currentKey}`} tu={the.tu} cau={the.viDuEn} />}
              {!flipped && !hasOutbox && !graded.has(currentItem.theId) && currentItem.tienDo?.trangThai !== 'TAM_NGUNG' && !(currentItem.tienDo?.khoangOnNgay >= 30) && (
                <Button type="button" variant="quiet" className="session-known" onClick={() => knownMutation.mutate(currentItem)} disabled={knownMutation.isPending || reviewMutation.isPending}>
                  <Icon name="check" />{knownMutation.isPending ? 'Đang lưu…' : 'Tôi biết từ này rồi'}
                </Button>
              )}
              <div className="actions">
                {!flipped && typing ? (
                  <form className="type-answer" onSubmit={event => { event.preventDefault(); if (answer.trim()) handleFlip(); }}>
                    <label className="field-label" htmlFor="type-answer">Từ tiếng Anh</label>
                    <input key={currentKey} id="type-answer" className="input" lang="en" autoFocus autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={255}
                      value={answer} onChange={event => setTyped({ key: currentKey, text: event.target.value, hint: typed.key === currentKey && typed.hint, self: false })} />
                    {typed.key === currentKey && typed.hint && <p className="type-hint" lang="en" role="status">{letterHint(the.tu)}</p>}
                    <div className="type-actions">
                      <Button type="submit" variant="primary" disabled={!answer.trim()}>Kiểm tra</Button>
                      <Button type="button" variant="secondary" onClick={() => setTyped({ key: currentKey, text: answer, hint: true })}>Gợi ý chữ cái</Button>
                      <Button type="button" variant="quiet" onClick={() => { setTyped({ key: currentKey, text: '', hint: false }); handleFlip(); }}>Hiện đáp án</Button>
                    </div>
                  </form>
                ) : !flipped ? (
                  <Button ref={flipButton} data-tour="flip" variant="primary" className="flip" onClick={handleFlip}>
                    Lật thẻ <span className="kbd">Space</span>
                  </Button>
                ) : (
                  <div>
                    {typing && (
                      <p ref={resultRef} tabIndex={-1} className={`notice ${answerRight ? 'notice-success' : 'notice-warning'} study-error`} role="status">
                        {answerRight ? 'Bạn gõ đúng.' : !answer.trim() ? 'Bạn chưa nhớ ra từ này. Chọn Quên để gặp lại sớm.' : selfAccepted ? 'Bạn tự nhận từ vừa gõ cũng đúng nghĩa: mức cao nhất là Khó và khoảng ôn không dài thêm.' : allowed.includes('KHO') ? `Bạn gõ “${answer.trim()}”, lệch một chữ. Chọn Quên hoặc Khó.` : `Bạn gõ “${answer.trim()}”, chưa đúng. Chọn Quên để gặp lại sớm.`}
                      </p>
                    )}
                    {typing && !!answer.trim() && !checkedRatings.includes('KHO') && !selfAccepted && (
                      <Button type="button" variant="quiet" className="btn-sm" onClick={() => setTyped(current => ({ ...current, self: true }))}>Từ tôi gõ cũng đúng nghĩa</Button>
                    )}
                    {isLeech(currentItem) && (
                      <div className="notice notice-warning study-error" role="status">
                        <div className="stack-sm">
                          <p>Bạn đã quên từ này {currentItem.tienDo.soLanQuen} lần. Thử sửa thẻ cho dễ nhớ hơn (thêm ví dụ, mẹo liên tưởng) hoặc tạm ngưng thẻ.</p>
                          <div className="row">
                            <a className="btn btn-secondary btn-sm" href={`/bo-the/${the.boTheId}?the=${the.id}`} target="_blank" rel="noopener">Sửa thẻ (tab mới)</a>
                            <Button type="button" variant="quiet" className="btn-sm" onClick={() => suspendMutation.mutate(currentItem)} disabled={suspendMutation.isPending || hasOutbox}>{suspendMutation.isPending ? 'Đang tạm ngưng…' : 'Tạm ngưng thẻ'}</Button>
                          </div>
                        </div>
                      </div>
                    )}
                    <p className="rate-caption">Đánh giá khả năng nhớ</p>
                    <div className="rates" data-tour="rates" role="group" aria-label="Bạn nhớ từ này thế nào?">
                      {ratings.map(([rate, label], index) => (
                        <button
                          type="button"
                          className="rate"
                          key={rate}
                          ref={element => { rateButtons.current[index] = element; }}
                          onClick={() => handleRate(rate)}
                          disabled={reviewMutation.isPending || !allowed.includes(rate)}
                        >
                          <span className="rate-top"><span className="kbd">{index + 1}</span>{label}</span>
                          {previewSeconds(rate) != null && <span className="rate-when">{dueLabel(previewSeconds(rate))}</span>}
                        </button>
                      ))}
                    </div>
                    {allowed.includes('KHO') && allowed.includes('NHO') && previewSeconds('KHO') != null && previewSeconds('KHO') === previewSeconds('NHO') && (
                      <p className="small muted">Với thẻ này, Khó và Nhớ đang hẹn cùng lúc. Khi thẻ ôn theo ngày, hai mức sẽ giãn khác nhau.</p>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : waitUntil && !finishing ? (
            <div className="wait" style={{ textAlign: 'center', padding: 'var(--space-6) var(--space-4)' }}>
              <h2 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-2)' }}>Nghỉ một chút trước khi hỏi lại</h2>
              <p role="status" className="sr-only">Phiên đang chờ đến lượt hỏi lại.</p>
              <p style={{ marginBottom: 'var(--space-4)' }}>Từ này vừa được chấm nên cần giãn ra một chút. Từ tiếp theo mở sau {waitSeconds} giây.</p>
              <WaitReview items={reviewWhileWaiting(pending)} />
              <Button variant="secondary" onClick={startFinish}>Kết thúc phiên</Button>
            </div>
          ) : holdingForUndo && !finishing ? (
            <div className="wait" style={{ textAlign: 'center', padding: 'var(--space-6) var(--space-4)' }}>
              <h2>Hết thẻ trong phiên</h2>
              <Button variant="primary" onClick={() => setKnown(null)}>Xem tổng kết</Button>
            </div>
          ) : (
            <div className="wait" role="status" style={{ textAlign: 'center', padding: 'var(--space-6) var(--space-4)' }}>
              <h2 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-2)' }}>
                {finishMutation.isError ? 'Chưa kết thúc được phiên học' : hasOutbox ? 'Đã chấm hết thẻ, đang chờ mạng để gửi kết quả' : 'Đang kết thúc phiên học…'}
              </h2>
              {finishMutation.isError && <Button variant="primary" onClick={startFinish}>Thử kết thúc lại</Button>}
            </div>
          )}
        </div>
      </main>
      <ConfirmDialog isOpen={leaving} onClose={() => setLeaving(false)} onConfirm={() => { setLeaving(false); startFinish(); }}
        title="Kết thúc phiên học?" description="Các thẻ đã chấm vẫn được lưu. Thẻ chưa chấm sẽ quay lại ở phiên sau."
        confirmLabel="Kết thúc phiên" cancelLabel="Học tiếp" variant="primary" />
    </div>
  );
}

export default function FlashcardSessionPage() {
  return (
    <Suspense fallback={<div className="flash-note" role="status">Đang tải phiên học…</div>}>
      <FlashcardSessionContent />
    </Suspense>
  );
}
