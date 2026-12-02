'use client';
import styles from './PronunciationResult.module.css';

const METRICS = [['doChinhXac', 'Độ chính xác'], ['doTroiChay', 'Độ trôi chảy'], ['doDayDu', 'Độ đầy đủ']];
const ERRORS = { SAI: 'Phát âm sai', BO_SOT: 'Bỏ sót', THUA: 'Thừa', KHAC: 'Chưa rõ' };

const round = v => (v == null ? null : Math.round(Number(v)));
const tone = v => (v == null ? '' : v >= 80 ? styles.good : v >= 60 ? styles.mid : styles.low);
const verdict = v => (v == null ? 'Chưa đủ dữ liệu để chấm' : v >= 85 ? 'Rất tốt, giữ nhịp này' : v >= 70 ? 'Khá ổn, luyện thêm vài âm' : v >= 50 ? 'Cần luyện thêm' : 'Nghe mẫu và thử lại chậm hơn');

export function PronunciationResult({ data, title = 'Kết quả phát âm' }) {
  if (!data) return null;
  const chiSo = data.chiSo || {};
  const total = round(chiSo.tongDiem);
  const words = chiSo.tu || [];
  const change = data.soSanh?.cungThangDo ? round(data.soSanh.tongDiem) : null;
  return (
    <section className={styles.result} aria-label={title}>
      <div className={styles.head}>
        <div className={`${styles.ring} ${tone(total)}`} style={{ '--value': total ?? 0 }} role="img" aria-label={total == null ? 'Chưa có tổng điểm' : `Tổng điểm ${total} trên 100`}>
          <div className={styles.ringValue}><strong>{total ?? '–'}</strong><span>/100</span></div>
        </div>
        <div className={styles.headText}>
          <h2>{title}</h2>
          <p className={styles.verdict}>{verdict(total)}</p>
          <p className={styles.meta} lang="en">{data.vanBanMau}</p>
          <p className={styles.meta}>{data.moPhong ? 'Chấm bằng nhà cung cấp mô phỏng' : `Chấm bởi ${data.nhaCungCap}`}</p>
          {change != null && <span className={`${styles.delta} ${change > 0 ? styles.up : change < 0 ? styles.down : ''}`}>{change > 0 ? `+${change}` : change} so với lần trước</span>}
        </div>
      </div>
      <dl className={styles.metrics}>
        {METRICS.map(([key, label]) => {
          const v = round(chiSo[key]);
          return (
            <div key={key} className={`${styles.metric} ${tone(v)}`}>
              <dt>{label}</dt>
              <div className={styles.bar} aria-hidden="true"><span style={{ width: `${v ?? 0}%` }} /></div>
              <dd>{v == null ? '–' : v}</dd>
            </div>
          );
        })}
      </dl>
      {words.length > 0 && (
        <div className={styles.section}>
          <h3>Từng từ</h3>
          <ul className={styles.words}>
            {words.map((w, i) => {
              const v = round(w.doChinhXac);
              return (
                <li key={`${w.tu}-${i}`} className={`${styles.word} ${tone(v)}`}>
                  <b lang="en">{w.tu}</b>
                  <small>{v == null ? 'Chưa có điểm' : `${v}/100`}{w.loi && ERRORS[w.loi] ? ` · ${ERRORS[w.loi]}` : ''}</small>
                  {w.amVi?.length > 0 && <span className={styles.phonemes}>{w.amVi.map((a, j) => <span key={`${a.amVi}-${j}`} className={`${styles.phoneme} ${tone(round(a.doChinhXac))}`} title={a.doChinhXac == null ? '' : `${round(a.doChinhXac)}/100`}>/{a.amVi}/</span>)}</span>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {chiSo.vanBanNhanDien && (
        <div className={styles.section}>
          <h3>Hệ thống nghe được</h3>
          <p className={styles.heard} lang="en">{chiSo.vanBanNhanDien}</p>
        </div>
      )}
      {data.ghiAm?.downloadUrl && (
        <div className={styles.section}>
          <h3>Bản ghi của bạn</h3>
          <audio className={styles.audio} controls src={data.ghiAm.downloadUrl} aria-label="Bản ghi của bạn" />
        </div>
      )}
      {data.trangThai === 'KHONG_NHAN_DIEN' && <p className={styles.note}>Không nhận diện được giọng nói. Hãy nói rõ hơn, gần micro hơn.</p>}
    </section>
  );
}
