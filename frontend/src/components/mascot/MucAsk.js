'use client';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { aiPending } from '@/lib/remote-contract.mjs';
import { MUC_EVENT, mucMood, mucSuggest } from '@/lib/mascot.mjs';
import { usePlanAccess } from '@/hooks/usePlanAccess';
import { requestUpgrade } from '@/components/billing/PlanAccess';
import { Icon } from '@/components/ui';
import { MucQuiz } from './MucQuiz';

const FEATURE = 'AI_GIAI_THICH';
const FOCUS = {
  explain: { label: 'Giải thích', ask: tu => `“${tu}” nghĩa là gì, dùng sao?` },
  example: { label: 'Cho ví dụ', ask: tu => `Cho mình ví dụ với “${tu}”.` },
  tip: { label: 'Mẹo nhớ', ask: tu => `Có mẹo nào nhớ “${tu}” không?` },
  free: { label: 'Hỏi', ask: (_, question) => question }
};
const CHIP_FOCUS = ['explain', 'example', 'tip'];
const WORD_ONLY = /^[a-z][a-z'\-]*( [a-z][a-z'\-]*){0,3}$/i;
const FAIL = ['LOI', 'KHONG_XAC_DINH'];

const keyOf = (tu, cau) => `${tu.toLowerCase()}|${cau || ''}`;

function speak(text) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  window.speechSynthesis.speak(utterance);
}

function Answer({ item, name, onDone, onFollow, isOpen }) {
  const query = useQuery({
    queryKey: ['ai-request', item.requestId],
    enabled: !!item.requestId,
    queryFn: () => apiFetch(`/api/v1/ai/requests/${encodeURIComponent(item.requestId)}`),
    refetchInterval: q => (aiPending(q.state.data?.trangThai) || !q.state.data ? 2500 : false),
    staleTime: Infinity
  });
  const data = query.data;
  const done = data?.trangThai === 'HOAN_TAT';
  const failed = FAIL.includes(data?.trangThai) || query.isError;
  const reported = useRef(false);

  useEffect(() => {
    if (reported.current || (!done && !failed)) return;
    reported.current = true;
    onDone(item, done);
  }, [done, failed, item, onDone]);

  if (item.error) return <div className="muc-ask-msg is-muc"><p>{item.error}</p></div>;
  if (!done && !failed) return <>
    <div className="muc-ask-msg is-muc is-wait" role="status"><span className="muc-ask-dots" aria-hidden="true"><i /><i /><i /></span>{name} đang nghĩ…</div>
    <MucQuiz name={name} className="is-inline" />
  </>;
  if (failed) return <div className="muc-ask-msg is-muc"><p>{name} chưa trả lời được{data?.maLoi ? ` (${data.maLoi})` : ''}. Lượt đã được hoàn lại, bạn hỏi lại sau nhé.</p></div>;

  const r = data.ketQua || {};
  let body;
  if (item.focus === 'free') {
    return <div className="muc-ask-msg is-muc">
      <p>{r.traLoi}</p>
      {(r.viDu || []).map(example => <div key={example.viDuEn} className="muc-ask-example">
        <p lang="en" className="muc-ask-en">{example.viDuEn}</p>
        <p className="muc-ask-sub">{example.dichVi}</p>
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => speak(example.viDuEn)}><Icon name="volume" />Đọc câu</button>
      </div>)}
      {data.moPhong && <p className="muc-ask-sub">Câu trả lời mô phỏng</p>}
      {isOpen && (r.tuLienQuan || []).length > 0 && <div className="muc-ask-chips" aria-label="Từ liên quan">
        {r.tuLienQuan.map(word => <button key={word} type="button" className="muc-ask-chip" lang="en" onClick={() => onFollow({ ...item, tu: word, cau: null }, 'explain')}>{word}</button>)}
      </div>}
    </div>;
  }
  if (item.focus === 'example') {
    body = <>
      <p lang="en" className="muc-ask-en">{r.viDuEn}</p>
      {r.dichVi && <p className="muc-ask-sub">{r.dichVi}</p>}
      {r.viDuEn && <button type="button" className="btn btn-quiet btn-sm" onClick={() => speak(r.viDuEn)}><Icon name="volume" />Đọc câu</button>}
    </>;
  } else if (item.focus === 'tip') {
    body = <>
      <p>{r.meoNho || r.giaiThich}</p>
      {r.nghiaVi && <p className="muc-ask-sub"><span lang="en">{r.tu}</span> = {r.nghiaVi}</p>}
    </>;
  } else {
    body = <>
      <p><strong lang="en">{r.tu}</strong>{[r.tuLoai, r.phienAm].filter(Boolean).length > 0 && <span className="muc-ask-sub"> · {[r.tuLoai, r.phienAm].filter(Boolean).join(' · ')}</span>}</p>
      {r.nghiaVi && <p><strong>{r.nghiaVi}</strong></p>}
      {r.giaiThich && <p>{r.giaiThich}</p>}
    </>;
  }
  const rest = CHIP_FOCUS.filter(focus => focus !== item.focus);
  return <div className="muc-ask-msg is-muc">
    {body}
    {data.moPhong && <p className="muc-ask-sub">Câu trả lời mô phỏng</p>}
    {isOpen && <div className="muc-ask-chips">
      {rest.map(focus => <button key={focus} type="button" className="muc-ask-chip" onClick={() => onFollow(item, focus)}>{FOCUS[focus].label}</button>)}
    </div>}
  </div>;
}

export function MucAsk({ name, open, onWant }) {
  const client = useQueryClient();
  const { of } = usePlanAccess();
  const access = of(FEATURE);
  const [context, setContext] = useState(null);
  const [items, setItems] = useState([]);
  const [asked, setAsked] = useState({});
  const [word, setWord] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);
  const openRef = useRef(open);
  const askRef = useRef(null);

  useEffect(() => { openRef.current = open; }, [open]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [items]);

  const ask = async (tu, focus = 'explain', cau = null) => {
    const clean = (tu || '').trim().slice(0, 100);
    if (!clean || sending) return;
    const question = { id: `${Date.now()}-${Math.random()}`, tu: clean, cau, focus, from: 'me', text: FOCUS[focus].ask(clean) };
    const key = keyOf(clean, cau);
    await send(question, key, '/api/v1/ai/context-explanations', { tu: clean, nguCanh: cau ? String(cau).slice(0, 1000) : null });
  };

  const askFree = async (text, context) => {
    const cauHoi = (text || '').trim().slice(0, 500);
    if (!cauHoi || sending) return;
    const tu = context?.tu || null;
    const question = { id: `${Date.now()}-${Math.random()}`, tu, cau: context?.cau || null, focus: 'free', from: 'me', text: cauHoi };
    const key = `free|${cauHoi.toLowerCase()}|${tu || ''}`;
    await send(question, key, '/api/v1/ai/muc-questions', { cauHoi, tu, nguCanh: context?.cau ? String(context.cau).slice(0, 1000) : null });
  };

  const send = async (question, key, path, body) => {
    if (asked[key]) {
      setItems(list => [...list, question, { ...question, id: `${question.id}-a`, from: 'muc', requestId: asked[key] }].slice(-12));
      return;
    }
    if (access && (access.locked || access.exhausted)) {
      setItems(list => [...list, question, { ...question, id: `${question.id}-a`, from: 'muc', error: access.locked ? `Gói hiện tại chưa có AI giải thích. Nâng gói để hỏi ${name} không giới hạn ý tưởng nhé.` : `Hôm nay hết lượt hỏi rồi. Mai ${name} lại trả lời tiếp, hoặc nâng gói để có thêm lượt.` }].slice(-12));
      requestUpgrade(FEATURE, access.locked ? 'KHONG_CO_QUYEN' : 'HET_LUOT');
      return;
    }
    setSending(true);
    mucMood('thinking');
    setItems(list => [...list, question].slice(-12));
    try {
      const result = await apiFetch(path, { method: 'POST', body: JSON.stringify(body) });
      setAsked(map => ({ ...map, [key]: result.requestId }));
      setItems(list => [...list, { ...question, id: `${question.id}-a`, from: 'muc', requestId: result.requestId }].slice(-12));
      client.invalidateQueries({ queryKey: ['service-quota'] });
    } catch (error) {
      setItems(list => [...list, { ...question, id: `${question.id}-a`, from: 'muc', error: error.message || `${name} chưa hỏi được, thử lại sau nhé.` }].slice(-12));
    } finally {
      setSending(false);
    }
  };
  askRef.current = ask;

  useEffect(() => {
    const onMuc = event => {
      const detail = event.detail || {};
      if (detail.type === 'context') setContext(detail.context);
      else if (detail.type === 'ask' && detail.tu) {
        onWant();
        askRef.current?.(detail.tu, detail.focus || 'explain', detail.cau || null);
      }
    };
    window.addEventListener(MUC_EVENT, onMuc);
    return () => window.removeEventListener(MUC_EVENT, onMuc);
  }, [onWant]);

  const onDone = (item, ok) => {
    mucMood(ok ? 'success' : 'error');
    if (!openRef.current && ok) {
      mucSuggest({ text: item.tu ? `${name} trả lời xong câu hỏi về “${item.tu}” rồi nè.` : `${name} trả lời xong câu hỏi của bạn rồi nè.`, topic: 'ask-done', priority: 'high', ttl: 10000, actions: [{ label: 'Xem ngay', open: true }] });
    }
  };

  const follow = (item, focus) => ask(item.tu, focus, item.cau);

  const submit = event => {
    event.preventDefault();
    const text = word.trim();
    if (!text) return;
    if (WORD_ONLY.test(text)) {
      const cau = context?.tu && context.tu.toLowerCase() === text.toLowerCase() ? context.cau : null;
      ask(text, 'explain', cau);
    } else {
      askFree(text, context);
    }
    setWord('');
  };

  const left = access && !access.locked && access.remaining != null ? access.remaining : null;

  return <section className="muc-sec muc-ask" aria-label={`Hỏi ${name}`}>
    <div className="muc-row">
      <span className="muc-label">Hỏi {name}</span>
      {left != null && <span className="muc-num" title="Lượt AI giải thích còn lại hôm nay">còn {left} lượt</span>}
    </div>
    {items.length > 0 && <div ref={listRef} className="muc-ask-list" aria-live="polite">
      {items.map(item => item.from === 'me'
        ? <div key={item.id} className="muc-ask-msg is-me"><p>{item.text}</p></div>
        : <Answer key={item.id} item={item} name={name} onDone={onDone} onFollow={follow} isOpen={open} />)}
    </div>}
    {context?.tu && <div className="muc-ask-context">
      <p className="small">Đang xem: <strong lang="en">{context.tu}</strong>{context.nghiaVi ? <span className="muted"> · {context.nghiaVi}</span> : null}</p>
      <div className="muc-ask-chips">
        {CHIP_FOCUS.map(focus => [focus, FOCUS[focus]]).map(([focus, info]) => <button key={focus} type="button" className="muc-ask-chip" disabled={sending} onClick={() => ask(context.tu, focus, context.cau)}>{info.label}</button>)}
      </div>
    </div>}
    <form className="muc-ask-form" onSubmit={submit}>
      <input className="input" maxLength={500} value={word} onChange={event => setWord(event.target.value)} placeholder={context?.tu ? `Hỏi về “${context.tu}” hoặc từ khác…` : 'Gõ một từ, hoặc hỏi bất cứ điều gì về tiếng Anh…'} aria-label={`Câu hỏi cho ${name}`} />
      <button type="submit" className="btn btn-primary btn-sm" disabled={sending || !word.trim()}>Hỏi</button>
    </form>
    {items.length === 0 && <p className="small muted">Gõ một từ để {name} giải thích, hoặc hỏi tự do như “affect khác effect thế nào?”. Hỏi lại cùng một từ không tốn thêm lượt.</p>}
  </section>;
}
