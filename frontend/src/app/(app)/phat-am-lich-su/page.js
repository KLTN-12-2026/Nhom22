'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { dateTime } from '@/lib/remote-contract.mjs';
import { RemoteState, EmptyData } from '@/components/remote/Remote';
import { PronunciationResult } from '@/components/remote/PronunciationResult';
import { Pagination, Modal, useToast, Icon } from '@/components/ui';
import styles from './page.module.css';
export default function PronunciationHistoryPage() {
  const [page,setPage]=useState(1),[word,setWord]=useState(null),[ids,setIds]=useState([]),[compareIds,setCompareIds]=useState([]),[confirm,setConfirm]=useState(null),[deleting,setDeleting]=useState(false);
  const {toast}=useToast();const client=useQueryClient();
  const query=useQuery({queryKey:['pronunciation-history',page,word?.theId],queryFn:()=>apiFetch(`/api/v1/pronunciation/history?page=${page-1}&size=20${word ? `&theId=${encodeURIComponent(word.theId)}` : ''}`)});
  const details=useQuery({queryKey:['pronunciation-comparison',compareIds],enabled:compareIds.length===2,queryFn:()=>Promise.all(compareIds.map(id=>apiFetch(`/api/v1/pronunciation/assessments/${encodeURIComponent(id)}`)))});
  const rows=query.data?.items||[];
  const sameWord=ids.length===2 && rows.filter(r=>ids.includes(r.id)).length===2 && new Set(rows.filter(r=>ids.includes(r.id)).map(r=>r.theId)).size===1;
  async function remove() {
    setDeleting(true);
    try{await apiFetch(`/api/v1/pronunciation/recordings/${encodeURIComponent(confirm.tepGhiAmId)}`,{method:'DELETE'});setConfirm(null);setCompareIds([]);await client.invalidateQueries({queryKey:['pronunciation-history']});toast('Đã xóa bản ghi âm.',{variant:'success'});}catch(e){toast(e.message,{variant:'error'});}finally{setDeleting(false);}
  }
  const filterBy=next=>{setWord(next);setPage(1);setIds([]);setCompareIds([]);};
  const tone=v=>v==null?'':v>=80?styles.good:v>=60?styles.mid:styles.low;
  return <div className={`page ${styles.page}`}><article className="sheet"><div className={`form-head ${styles.head}`}><div><h1>Lịch sử phát âm</h1><p>Nghe lại các lượt đã chấm. Chọn hai lượt của cùng một thẻ để so sánh.</p></div><Link href="/phat-am" className="btn btn-primary btn-sm"><Icon name="mic" />Ghi lượt mới</Link></div>
    <div className={styles.toolbar}><p className={styles.filterField} role="status">{word ? <>Đang xem từ <strong lang="en">{word.vanBanMau}</strong> <button type="button" className="btn btn-quiet btn-sm" onClick={()=>filterBy(null)}>Xem tất cả</button></> : <span className="small muted">Đang xem mọi từ.</span>}</p><div className={styles.compareBar}><span className="small muted">Đã chọn {ids.length}/2</span><button type="button" className="btn btn-secondary btn-sm" disabled={!sameWord} onClick={()=>setCompareIds([...ids])}>So sánh hai lượt</button></div></div>
    <RemoteState queries={[query]}>{!rows.length && <EmptyData>Chưa có lượt phát âm.</EmptyData>}<ul className={styles.list}>{rows.map(r=>{const score=r.tongDiem==null?null:Math.round(r.tongDiem);const on=ids.includes(r.id);return <li className={`${styles.record} ${on?styles.selected:''}`} key={r.id}><label className={styles.pick}><input type="checkbox" checked={on} onChange={()=>{setCompareIds([]);setIds(old=>old.includes(r.id)?old.filter(id=>id!==r.id):[...old.slice(-1),r.id]);}} /><span className="sr-only">Chọn lượt {r.vanBanMau}</span></label><span className={`${styles.score} ${tone(score)}`}>{score ?? '–'}</span><div className={styles.recordMain}><h2 lang="en">{r.vanBanMau}</h2><p>{dateTime(r.createdAt)}{r.moPhong?' · Mô phỏng':''}</p></div><div className={styles.actions}>{!word && r.theId && <button type="button" className="btn btn-quiet btn-sm" onClick={()=>filterBy({theId:r.theId,vanBanMau:r.vanBanMau})}>Chỉ xem từ này</button>}{r.tepGhiAmId && <button type="button" className="btn btn-quiet btn-sm" onClick={()=>setConfirm(r)}><Icon name="trash" />Xóa bản ghi</button>}</div></li>;})}</ul><Pagination page={page} totalPages={query.data?.totalPages||0} onPageChange={p=>{setPage(p);setIds([]);setCompareIds([]);}} /></RemoteState>{compareIds.length===2 && <RemoteState queries={[details]}>{details.data && <section className={styles.comparison}><h2>So sánh hai lượt</h2>{(details.data[0].nhaCungCap!==details.data[1].nhaCungCap || details.data[0].moPhong!==details.data[1].moPhong) && <p className="notice">Hai lượt khác nguồn đánh giá, không nên so sánh trực tiếp điểm.</p>}<div className={styles.compareGrid}>{[...details.data].sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt)).map((d,i)=><PronunciationResult key={d.id} data={d} title={i===0?'Lượt trước':'Lượt sau'} />)}</div></section>}</RemoteState>}</article><Modal isOpen={!!confirm} onClose={()=>{if(!deleting)setConfirm(null);}} loading={deleting} title="Xóa bản ghi âm"><p>Bạn muốn xóa âm thanh của lượt {confirm?.vanBanMau}? Chỉ số đánh giá vẫn được giữ.</p><button type="button" className="btn btn-danger" disabled={deleting} onClick={remove}>{deleting?'Đang xóa…':'Xóa bản ghi'}</button></Modal></div>;
}
