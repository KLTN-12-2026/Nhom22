import { AI_STATUS, AI_TYPE, dateTime } from '@/lib/remote-contract.mjs';

const TEXT_KEYS = ['cauSua', 'nhanXet', 'cachDungTu', 'nghiaVi', 'giaiThich', 'viDuEn', 'dichVi', 'meoNho', 'viDu', 'traLoi', 'loiKhuyen'];

export function AiResult({ data }) {
  if (!data) return null;
  const result = data.ketQua;
  return (
    <section className="stack">
      <h2>{AI_TYPE[data.loai] || 'Kết quả yêu cầu'}</h2>
      <p className="small muted">{AI_STATUS[data.trangThai]} · {dateTime(data.createdAt)}{data.moPhong ? ' · Nhà cung cấp mô phỏng' : ''}</p>
      {data.anKiemDuyet && <p className="notice notice-warning" role="status">Nội dung đã được ẩn bởi kiểm duyệt.</p>}
      {data.maLoi && <p role="alert" className="notice notice-danger">{data.maLoi}</p>}
      {data.banNhap?.map(c => <article key={c.id}><h3 lang="en">{c.tu}</h3><p>{c.nghiaVi}</p><p lang="en">{c.viDuEn}</p></article>)}
      {result && <div className="stack">
        {TEXT_KEYS.map(k => result[k] && <p key={k}>{result[k]}</p>)}
        {result.loi?.map((e, i) => <p key={i}>{e.doanGoc} → {e.doanSua}: {e.giaiThich}</p>)}
        {result.loiLapLai?.length > 0 && <div className="notice notice-warning"><strong>Lỗi hay lặp lại</strong><ul>{result.loiLapLai.map(t => <li key={t}>{t}</li>)}</ul></div>}
        {result.trongTam?.map(t => <p key={t.tu}><strong lang="en">{t.tu}</strong>: {t.vanDe} {t.cachOn}</p>)}
        {result.doanVan && <><h3 lang="en">{result.tieuDe}</h3><p lang="en">{result.doanVan}</p></>}
        {[result.baiTap, result.cauHoi].map((list, k) => Array.isArray(list) && list.length > 0 && <ol key={k}>{list.map((b, i) => <li key={i}>{b.cauHoi} {b.dapAn ? <>→ <strong>{b.dapAn}</strong>. {b.giaiThich}</> : <span className="muted">(chưa trả lời)</span>}</li>)}</ol>)}
        {result.tuDaDung?.length > 0 && <p className="small">Từ đã dùng đúng: {result.tuDaDung.join(', ')}</p>}
      </div>}
    </section>
  );
}
