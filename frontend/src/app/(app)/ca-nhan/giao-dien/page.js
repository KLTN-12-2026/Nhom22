'use client';
import { useSyncExternalStore } from 'react';
import { fx } from '@/lib/fx';
import { resetLook, setLook, useLook } from '@/lib/look';
import styles from './page.module.css';

const MODES = [
  { value: 'light', label: 'Sáng' },
  { value: 'dark', label: 'Tối' },
  { value: 'system', label: 'Tự động', hint: 'Theo thiết bị' },
];
const PAPERS = [
  { value: 'giay', label: 'Giấy thi', hint: 'Giấy ngà, mực chàm. Gọn, dễ đọc.' },
  { value: 'bang', label: 'Bảng xanh', hint: 'Ô ly mờ như bảng phấn, mực xanh rêu.' },
];
const ACCENTS = [
  { value: '', label: 'Theo nền' },
  { value: 'cham', label: 'Chàm' },
  { value: 'reu', label: 'Rêu' },
  { value: 'dat', label: 'Đất nung' },
  { value: 'man', label: 'Mận' },
  { value: 'bien', label: 'Biển' },
  { value: 'than', label: 'Than chì' },
];
const WORD_FONTS = [
  { value: 'serif', label: 'Có chân', hint: 'Gentium, như từ điển in' },
  { value: 'sans', label: 'Không chân', hint: 'Archivo, gọn và hiện đại' },
  { value: 'readable', label: 'Dễ đọc', hint: 'Atkinson, phân biệt rõ I/l/1, b/d' },
];
const UI_FONTS = [
  { value: 'archivo', label: 'Archivo', hint: 'Mặc định' },
  { value: 'readable', label: 'Dễ đọc', hint: 'Atkinson Hyperlegible' },
  { value: 'system', label: 'Của thiết bị', hint: 'Phông hệ thống' },
];
const SIZES = [
  { value: 's', label: 'Nhỏ' },
  { value: 'm', label: 'Vừa' },
  { value: 'l', label: 'Lớn' },
  { value: 'xl', label: 'Rất lớn' },
];
const SPACINGS = [
  { value: 'compact', label: 'Gọn' },
  { value: 'normal', label: 'Vừa' },
  { value: 'airy', label: 'Thoáng' },
];
const IPA = [
  { value: 'show', label: 'Hiện' },
  { value: 'hide', label: 'Ẩn', hint: 'Tự nhớ cách đọc trước khi nghe' },
];
const MOTIONS = [
  { value: 'full', label: 'Đầy đủ' },
  { value: 'reduce', label: 'Giảm', hint: 'Tắt hoạt ảnh lật thẻ, pháo giấy' },
];
const SOUNDS = [
  { value: 'on', label: 'Bật' },
  { value: 'off', label: 'Tắt' },
];

const themeSubscribe = listener => {
  window.addEventListener('vocab-theme-change', listener);
  return () => window.removeEventListener('vocab-theme-change', listener);
};
const themeSnapshot = () => { try { return localStorage.getItem('vocab:theme') || 'system'; } catch { return 'system'; } };
const soundSubscribe = listener => {
  window.addEventListener('vl-sound', listener);
  return () => window.removeEventListener('vl-sound', listener);
};
const soundSnapshot = () => { try { return localStorage.getItem('vl-sound') !== 'off'; } catch { return true; } };

function Choice({ name, legend, note, options, value, onChange, variant }) {
  return (
    <fieldset className={styles.field}>
      <legend>{legend}</legend>
      {note && <p className={styles.note}>{note}</p>}
      <div className={styles.options} data-variant={variant}>
        {options.map(option => (
          <label key={option.value || 'default'} className={styles.option} data-value={option.value || 'default'}>
            <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} />
            {variant === 'swatch' && <i className={styles.swatch} data-accent={option.value || undefined} aria-hidden="true" />}
            {variant === 'paper' && <i className={styles.paper} data-paper={option.value} aria-hidden="true"><b /><b /><b /></i>}
            {variant === 'font' && <span className={styles.sample} data-font={option.value} aria-hidden="true">Ephemeral</span>}
            <span className={styles.optionText}>
              <strong>{option.label}</strong>
              {option.hint && <small>{option.hint}</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function AppearancePage() {
  const look = useLook();
  const mode = useSyncExternalStore(themeSubscribe, themeSnapshot, () => 'system');
  const sound = useSyncExternalStore(soundSubscribe, soundSnapshot, () => true);
  const change = patch => setLook(patch);

  return (
    <>
      <div className="form-head">
        <div className="form-code"><span>Tài khoản</span><span>Giao diện</span></div>
        <h1 id="page-title">Giao diện</h1>
        <p>Chỉnh màu, chữ và cách hiển thị cho dễ học. Cài đặt lưu trên thiết bị này và áp dụng ngay.</p>
      </div>

      <div className={styles.layout}>
        <div className={styles.form}>
          <section className={styles.section} aria-labelledby="look-color">
            <h2 id="look-color">Màu sắc</h2>
            <Choice name="mode" legend="Chế độ" options={MODES} value={mode} onChange={value => window.VocabTheme?.set(value)} />
            <Choice name="paper" legend="Nền" options={PAPERS} value={look.paper} onChange={value => change({ paper: value })} variant="paper" />
            <Choice name="accent" legend="Màu nhấn" note="Dùng cho nút chính, thanh tiến độ và mục đang chọn." options={ACCENTS} value={look.accent} onChange={value => change({ accent: value })} variant="swatch" />
          </section>

          <section className={styles.section} aria-labelledby="look-type">
            <h2 id="look-type">Chữ</h2>
            <Choice name="word-font" legend="Phông từ vựng và ví dụ" options={WORD_FONTS} value={look.wordFont} onChange={value => change({ wordFont: value })} variant="font" />
            <Choice name="ui-font" legend="Phông giao diện" options={UI_FONTS} value={look.uiFont} onChange={value => change({ uiFont: value })} />
            <Choice name="size" legend="Cỡ chữ" options={SIZES} value={look.size} onChange={value => change({ size: value })} />
            <Choice name="spacing" legend="Giãn dòng" options={SPACINGS} value={look.spacing} onChange={value => change({ spacing: value })} />
          </section>

          <section className={styles.section} aria-labelledby="look-study">
            <h2 id="look-study">Khi học</h2>
            <Choice name="ipa" legend="Phiên âm IPA" options={IPA} value={look.ipa} onChange={value => change({ ipa: value })} />
            <Choice name="motion" legend="Hiệu ứng chuyển động" options={MOTIONS} value={look.motion} onChange={value => change({ motion: value })} />
            <Choice name="sound" legend="Âm thanh hiệu ứng" options={SOUNDS} value={sound ? 'on' : 'off'} onChange={value => fx.setSound(value === 'on')} />
          </section>

          <div className={styles.footer}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetLook}>Khôi phục mặc định</button>
          </div>
        </div>

        <aside className={styles.preview} aria-label="Xem trước">
          <p className={styles.previewLabel}>Xem trước</p>
          <div className={styles.card}>
            <div className={styles.cardTop}><span>Thẻ 7 · Bộ IELTS 6.5</span><span>7 / 20</span></div>
            <div className={styles.bar}><span /></div>
            <p className={styles.word}>ephemeral</p>
            <p className={`ipa ${styles.ipa}`}>/ɪˈfem.ər.əl/ · tính từ</p>
            <p className={styles.meaning}>chóng tàn, chỉ tồn tại trong thời gian ngắn</p>
            <p className={styles.example}>Fame in the digital age is often ephemeral.</p>
            <div className={styles.answers}>
              <span>Quên</span><span>Khó</span><span data-main>Nhớ</span><span>Dễ</span>
            </div>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => fx.play('correct')}>Thử âm thanh và hiệu ứng</button>
        </aside>
      </div>
    </>
  );
}
