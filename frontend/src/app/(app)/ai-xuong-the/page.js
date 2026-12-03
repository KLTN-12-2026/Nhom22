'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAiRequest } from '@/hooks/useAiRequest';
import { useMe } from '@/hooks/useMe';
import { apiFetch } from '@/lib/api-client';
import { fetchAllPages } from '@/lib/fetch-all-pages';
import { draftCommit, AI_STATUS } from '@/lib/remote-contract.mjs';
import { RemoteState } from '@/components/remote/Remote';
import { Icon } from '@/components/ui';
import { GuardedAction } from '@/components/billing/PlanAccess';
import { AiShell } from '@/components/ai/AiShell';
import styles from './page.module.css';

function highlight(sentence, word) {
  const text = String(sentence || '');
  const term = String(word || '').trim();
  if (!term) return text;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'i'));
  return parts.map((part, i) => (part.toLowerCase() === term.toLowerCase() ? <mark key={i} className={styles.mark}>{part}</mark> : part));
}

export default function AiCardWorkshopPage() {
  return <Suspense fallback={<p className="page" role="status">Đang tải xưởng thẻ…</p>}><AiCardWorkshop /></Suspense>;
}

function AiCardWorkshop() {
  const [passage, setPassage] = useState('');
  const [deck, setDeck] = useState('');
  const [cards, setCards] = useState([]);
  const [status, setStatus] = useState('');
  const resumeId = useSearchParams().get('requestId');
  const request = useAiRequest(/^[1-9][0-9]*$/.test(resumeId || '') ? resumeId : null);
  const isGenerating = request.busy;
  const client = useQueryClient();
  const { data: user } = useMe();
  const decks = useQuery({ queryKey: ['all-my-decks'], queryFn: () => fetchAllPages('/api/v1/decks') });
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(null);
  const [seeded, setSeeded] = useState(null);
  useEffect(() => { if (request.id) { const url = new URL(window.location.href); url.searchParams.set('requestId', request.id); window.history.replaceState(null, '', url); } }, [request.id]);
  const storageKey = user?.id && request.id ? `vocab:ai-commit:${user.id}:${request.id}` : null;
  if (storageKey && request.data?.trangThai === 'HOAN_TAT' && seeded !== request.id) {
    setSeeded(request.id);
    setCards((request.data.banNhap || []).map(c => ({ id:c.id, word:c.tu, part:c.tuLoai, ipa:c.phienAm, meaning:c.nghiaVi, sentence:c.viDuEn, translation:c.dichVi, duplicate:c.trung, selected:!c.trung && c.trangThaiDuyet==='CHO_DUYET', saved:c.trangThaiDuyet==='DA_LUU' })));
    try { const saved = JSON.parse(sessionStorage.getItem(storageKey)); if (typeof saved?.key === 'string' && Array.isArray(saved.body?.banNhapIds) && Array.isArray(saved.body?.sua) && typeof saved.body.boTheId === 'string') {
      setAttempt(saved); setDeck(saved.body.boTheId);
      setCards(current => current.map(card => { const edit = saved.body.sua.find(row => row.banNhapId === card.id); return { ...card, selected:saved.body.banNhapIds.includes(card.id), ...(edit ? {word:edit.tu,meaning:edit.nghiaVi,part:edit.tuLoai,sentence:edit.viDuEn,translation:edit.dichVi} : {}) }; }));
    } } catch {}
  }
  const [isSaved, setIsSaved] = useState(false);

  const selectedCount = cards.filter(card => card.selected).length;
  const selectable = cards.filter(card => !card.saved);
  const allSelected = selectable.length > 0 && selectable.every(card => card.selected);
  const [editing, setEditing] = useState({});
  const toggleAll = () => {
    if (attempt || saving) return;
    setCards(current => current.map(card => (card.saved ? card : { ...card, selected: !allSelected })));
    setIsSaved(false);
  };
  const toggleEdit = id => setEditing(current => ({ ...current, [id]: !current[id] }));

  const generateDraft = event => {
    event.preventDefault();
    if (attempt || saving) return;
    setIsSaved(false); setCards([]); setStatus('');
    request.start('/api/v1/ai/card-drafts', { doanVan: passage.trim(), boTheId: deck || null });
  };
  const toggleCard = (index) => {
    if (attempt || saving) return;
    setCards(current => current.map((card, cardIndex) => (
      cardIndex === index ? { ...card, selected: !card.selected } : card
    )));
    setIsSaved(false);
  };

  const updateCard = (index, field, value) => {
    if (attempt || saving) return;
    setCards(current => current.map((card, cardIndex) => (
      cardIndex === index ? { ...card, [field]: value } : card
    )));
    setIsSaved(false);
  };

  const saveCards = async () => {
    if (saving || isSaved) return;
    setSaving(true); setStatus('');
    try {
      const submission = attempt || { key: crypto.randomUUID(), body: draftCommit(cards, deck) };
      if (!attempt) {
        if (!storageKey) throw new Error('Chưa xác định được tài khoản hoặc yêu cầu.');
        sessionStorage.setItem(storageKey, JSON.stringify(submission));
        setAttempt(submission);
      }
      const result = await apiFetch(`/api/v1/ai/card-drafts/${request.id}/commit`, { method:'POST', headers:{'Idempotency-Key':submission.key}, body:JSON.stringify(submission.body) });
      setIsSaved(true); setStatus(`Đã lưu ${result.soTheDaLuu} thẻ vào bộ thẻ.`);
      await Promise.all([client.invalidateQueries({queryKey:['my-decks']}),client.invalidateQueries({queryKey:['all-my-decks']}),client.invalidateQueries({queryKey:['deck',result.boTheId]})]);
    } catch(error) {
      if ([400, 422].includes(error.status)) { try { sessionStorage.removeItem(storageKey); } catch {} setAttempt(null); }
      setStatus(error.message);
    }
    finally { setSaving(false); }
  };
  const speak = (text) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
    }
  };

  return (
    <AiShell title="Xưởng thẻ" description="Từ một đoạn văn đến thẻ nháp bạn đã kiểm tra." quota="AI_TAO_THE" wide>

        <p className={styles.status} role="status" aria-live="polite">{status || request.error || (request.data ? `${AI_STATUS[request.data.trangThai]}${request.data.moPhong ? " · Bản mô phỏng" : ""}` : "")}</p>

        <RemoteState queries={[decks]}><div className={styles.workspace}>
          <form className={styles.form} onSubmit={generateDraft}>
            <div className="field">
              <label className="field-label" htmlFor="passage">Đoạn văn tiếng Anh</label>
              <textarea
                className="textarea"
                id="passage"
                value={passage}
                onChange={event => setPassage(event.target.value)}
                maxLength={5000}
                required
                rows={7}
              />
              <p className="field-hint">Tối đa 5.000 ký tự. Số thẻ phụ thuộc nội dung và kết quả từ dịch vụ soạn thẻ.</p>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="deck">Bộ thẻ nhận bản nháp</label>
              <select className="select" id="deck" required disabled={!!attempt || saving || isGenerating} value={deck} onChange={event => setDeck(event.target.value)}>
                <option value="">Chọn bộ thẻ</option>
                {decks.data?.map(d => <option key={d.id} value={d.id}>{d.ten}</option>)}
              </select>
            </div>

            <GuardedAction feature="AI_TAO_THE" className="btn btn-primary" type="submit" disabled={isGenerating || !!attempt || saving}>
              {isGenerating ? 'Đang tạo bản nháp…' : 'Tạo bản nháp'}
            </GuardedAction>
            <p className="muted small">Nội dung gốc không bị thay đổi. Thẻ chưa được lưu tự động.</p>
            <Link className="btn btn-quiet" href="/ai-lich-su">Lịch sử và hạn mức</Link>
            {isSaved && <button type="button" className="btn btn-secondary" onClick={() => { request.resume(null); setSeeded(null); setAttempt(null); setIsSaved(false); setCards([]); setStatus(''); const url=new URL(window.location.href); url.searchParams.delete('requestId'); window.history.replaceState(null,'',url); }}>Tạo lượt mới</button>}
          </form>

          <section className={styles.output} aria-labelledby="output-title" tabIndex="-1">
            {!cards.length ? (
              <div className="empty">
                <h2 id="output-title">Thẻ nháp sẽ nằm ở đây</h2>
                <p>Gửi một đoạn văn để nhận đề xuất từ vựng, nghĩa và câu ví dụ.</p>
              </div>
            ) : (
              <>
                <div className={styles.notice}>
                  <Icon name="info" />
                  <span>Đọc từng thẻ rồi chọn thẻ muốn lưu. Thẻ có thể trùng được bỏ chọn mặc định. Bấm “Sửa” để đổi từ, nghĩa hoặc ví dụ.</span>
                </div>
                <div className={styles.toolbar}>
                  <label className="choice">
                    <input type="checkbox" disabled={!!attempt || saving || !selectable.length} checked={allSelected} onChange={toggleAll} />
                    <span className="bubble" aria-hidden="true"></span>
                    <span>{allSelected ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}</span>
                  </label>
                  <span className={styles.count}>{selectedCount}/{cards.length} thẻ được chọn</span>
                </div>
                <ol className={styles.drafts}>
                  {cards.map((card, index) => {
                    const open = !!editing[card.id] && !attempt;
                    return (
                      <li className={`${styles.card} ${card.selected ? styles.selected : ''}`} key={card.id}>
                        <div className={styles.cardHead}>
                          <label className={`choice ${styles.pick}`}>
                            <input type="checkbox" disabled={!!attempt || saving || card.saved} checked={card.selected} onChange={() => toggleCard(index)} />
                            <span className="bubble" aria-hidden="true"></span>
                            <span className="sr-only">Chọn thẻ {index + 1}: {card.word}</span>
                          </label>
                          <span className={styles.no}>{index + 1}</span>
                          <div className={styles.term}>
                            <strong className={styles.word} lang="en">{card.word}</strong>
                            {card.ipa ? <span className={styles.ipa}>{card.ipa}</span> : <span className={styles.noIpa}>chưa có phiên âm</span>}
                            {card.part && <span className={styles.part}>{card.part}</span>}
                          </div>
                          <button className="btn btn-media btn-sm" type="button" aria-label={`Đọc từ ${card.word}`} onClick={() => speak(card.word)}><Icon name="volume" /></button>
                          <button className="btn btn-edit btn-sm" type="button" aria-expanded={open} disabled={!!attempt || saving || card.saved} onClick={() => toggleEdit(card.id)}><Icon name="edit" />{open ? 'Xong' : 'Sửa'}</button>
                        </div>
                        {open ? (
                          <div className={styles.editor}>
                            <div className="field"><label className="field-label" htmlFor={`word-${index}`}>Từ tiếng Anh</label><input className="input" id={`word-${index}`} maxLength={100} value={card.word} onChange={event => updateCard(index, 'word', event.target.value)} /></div>
                            <div className="field"><label className="field-label" htmlFor={`meaning-${index}`}>Nghĩa tiếng Việt</label><textarea className="textarea" id={`meaning-${index}`} maxLength={500} rows={2} value={card.meaning} onChange={event => updateCard(index, 'meaning', event.target.value)} /></div>
                            <div className="field"><label className="field-label" htmlFor={`sentence-${index}`}>Câu ví dụ (tiếng Anh)</label><textarea className="textarea" id={`sentence-${index}`} maxLength={300} rows={2} value={card.sentence || ''} onChange={event => updateCard(index, 'sentence', event.target.value)} /></div>
                            <div className="field"><label className="field-label" htmlFor={`translation-${index}`}>Dịch câu ví dụ</label><textarea className="textarea" id={`translation-${index}`} maxLength={300} rows={2} value={card.translation || ''} onChange={event => updateCard(index, 'translation', event.target.value)} /></div>
                          </div>
                        ) : (
                          <div className={styles.body}>
                            <p className={styles.meaning}>{card.meaning}</p>
                            {card.sentence ? (
                              <div className={styles.example}>
                                <p lang="en">{highlight(card.sentence, card.word)}</p>
                                {card.translation && <p className={styles.translation}>{card.translation}</p>}
                              </div>
                            ) : <p className={styles.noIpa}>Chưa có câu ví dụ</p>}
                          </div>
                        )}
                        {card.duplicate && <span className="stamp stamp-warning">Có thể trùng · chưa được chọn</span>}
                        {card.saved && <span className="stamp">Đã lưu</span>}
                      </li>
                    );
                  })}
                </ol>
                <div className={styles.footer}>
                  <span>{request.data?.moPhong ? 'Kết quả mô phỏng nên không lưu thành thẻ được.' : `${selectedCount} thẻ đang chọn`}</span>
                  <button className="btn btn-primary" type="button" disabled={Boolean(request.data?.moPhong) || (!selectedCount && !attempt) || isSaved || saving} onClick={saveCards}>
                    {saving ? 'Đang lưu…' : isSaved ? 'Đã lưu thẻ' : attempt ? 'Thử lại yêu cầu lưu' : `Lưu ${selectedCount} thẻ đã chọn`}
                  </button>
                </div>
              </>
            )}
          </section>
        </div></RemoteState>
    </AiShell>
  );
}
