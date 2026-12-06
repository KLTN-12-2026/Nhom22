'use client';
import { ScrollableTable } from '@/components/ui/ScrollableTable';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { fetchAllPages } from '@/lib/fetch-all-pages';
import { SKILL, SKILL_PRACTICE, label } from '@/lib/practice-labels.mjs';
import { PlanTag, requestUpgrade } from '@/components/billing/PlanAccess';
import { usePlanAccess } from '@/hooks/usePlanAccess';
import styles from './page.module.css';

const MAX_DAYS = 90;
const pad = n => String(n).padStart(2, '0');
const localDay = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDay = value => {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const shiftDay = (value, n) => {
  const d = parseDay(value);
  d.setDate(d.getDate() + n);
  return localDay(d);
};
const todayLocal = () => localDay(new Date());
const inclusiveDays = (from, to) => Math.round((parseDay(to) - parseDay(from)) / 86400000) + 1;
const percent = value => (value === null || value === undefined ? '—' : `${value}%`);
const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

function formatDay(dateStr, includeYear = false) {
  if (!dateStr) return '';
  const d = parseDay(dateStr);
  if (includeYear) {
    return d.toLocaleDateString('vi-VN');
  } else {
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  }
}

function Meter({ value, label: aria }) {
  const v = Math.min(Math.max(Number(value) || 0, 0), 100);
  return (
    <div className="meter is-progress" role="img" aria-label={aria}>
      <span style={{ '--v': v / 100 }}></span>
    </div>
  );
}

function Tally({ title, note, value, unit, meter }) {
  const hasMeter = meter !== undefined && meter !== null;
  return (
    <div className={hasMeter ? styles.tallyMeter : undefined}>
      <dt>{title}<small>{note}</small></dt>
      <dd><span className="tally-n">{value}</span>{unit}</dd>
      {hasMeter && <dd className={styles.meterRow}><Meter value={meter} label={`${title} ${Math.round(meter)}%`} /></dd>}
    </div>
  );
}

const STATES = [
  ['thuocLau', 'Thuộc lâu', styles.sMature],
  ['onTap', 'Đang ôn', styles.sReview],
  ['dangHoc', 'Đang học', styles.sLearn],
  ['hocLai', 'Học lại', styles.sRelearn],
  ['moi', 'Mới', styles.sNew],
  ['tamNgung', 'Tạm ngưng', styles.sPaused],
];

const RATINGS = [
  ['quen', 'Quên', styles.rForgot],
  ['kho', 'Khó', styles.rHard],
  ['nho', 'Nhớ', styles.rGood],
  ['de', 'Dễ', styles.rEasy],
];

function StackBar({ parts, label: aria }) {
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  return (
    <div className={styles.stack} role="img" aria-label={`${aria}: ${parts.map(p => `${p.label} ${p.value}`).join(', ')}`}>
      {total > 0 && parts.filter(p => p.value > 0).map(p => (
        <i key={p.key} className={p.cls} style={{ flexGrow: p.value }} title={`${p.label}: ${p.value}`}></i>
      ))}
    </div>
  );
}

function StackLegend({ parts }) {
  return (
    <ul className={styles.stackLegend}>
      {parts.map(p => (
        <li key={p.key}><i className={p.cls} aria-hidden="true"></i>{p.label}<strong>{p.value}</strong></li>
      ))}
    </ul>
  );
}

function RatingSplit({ theoDanhGia }) {
  if (!theoDanhGia) return null;
  const parts = RATINGS.map(([key, text, cls]) => ({ key, label: text, cls, value: theoDanhGia[key] || 0 }));
  if (!parts.some(p => p.value)) return null;
  return (
    <div className={styles.ratingBox}>
      <h3 className={styles.subTitle}>Cách bạn chấm thẻ</h3>
      <StackBar parts={parts} label="Phân bố lượt chấm" />
      <StackLegend parts={parts} />
    </div>
  );
}

function CardsPanel({ deckId, basic, lockedTag }) {
  const [days, setDays] = useState(7);
  const pickDays = value => {
    if (basic && value > 7) return requestUpgrade('THONG_KE_NANG_CAO');
    setDays(value);
  };
  const { data, isLoading, error } = useQuery({
    queryKey: ['stats-cards', deckId, days],
    queryFn: () => apiFetch(`/api/v1/statistics/cards?soNgay=${days}${deckId ? `&boTheId=${deckId}` : ''}`)
  });

  if (isLoading) return <div className="skeleton"><div className="sk sk-row"></div><div className="sk sk-row"></div></div>;
  if (error) return <p className="small muted">{error.message || 'Chưa tải được tiến độ thẻ.'}</p>;
  if (!data) return null;

  const states = STATES.map(([key, text, cls]) => ({ key, label: text, cls, value: data.theoTrangThai?.[key] || 0 }));
  const started = states.reduce((sum, p) => sum + p.value, 0);
  const due = (data.quaHan || 0) + (data.denHanHomNay || 0);
  const maxDue = Math.max(1, ...data.duBao.map(d => d.soCanOn));
  const showEvery = data.duBao.length > 7 ? 5 : 1;

  return (
    <>
      <dl className={`tally cols-2 ${styles.tally}`}>
        <Tally title="Thẻ trong bộ" note="bộ của bạn" value={data.tongThe} unit="thẻ" />
        <Tally title="Thuộc lâu" note={`khoảng ôn từ ${data.nguongThuocLau} ngày`} value={data.theoTrangThai?.thuocLau || 0} unit="lượt thẻ" />
        <Tally title="Cần ôn hôm nay" note={data.quaHan ? `${data.quaHan} quá hạn, ${data.denHanHomNay} đến hạn` : 'đến hạn trong hôm nay'} value={due} unit="lượt thẻ" />
      </dl>

      {started > 0 ? (
        <>
          <StackBar parts={states} label="Trạng thái thẻ" />
          <StackLegend parts={states} />
        </>
      ) : (
        <p className="small muted">Bạn chưa ôn thẻ nào. <Link href="/hom-nay">Bắt đầu học</Link></p>
      )}
      {due > 0 && <Link className="btn btn-secondary" href="/hom-nay" style={{ marginTop: 'var(--sp-3)' }}>Ôn {due} lượt thẻ đến hạn</Link>}

      <div className={styles.secHead}>
        <h3 className={styles.subTitle}>Dự báo lượt ôn</h3>
        <div className={styles.seg} role="group" aria-label="Số ngày dự báo">
          <button type="button" aria-pressed={days === 7} onClick={() => pickDays(7)}>7 ngày</button>
          <button type="button" aria-pressed={days === 30} onClick={() => pickDays(30)}>30 ngày {lockedTag}</button>
        </div>
      </div>
      <div className={styles.forecast} role="img" aria-label={`Dự báo lượt ôn ${days} ngày tới: ${data.duBao.map(d => `${formatDay(d.ngay)} ${d.soCanOn}`).join(', ')}`}>
        {data.duBao.map((d, i) => (
          <div key={d.ngay} className={styles.fcCol} title={`${formatDay(d.ngay, true)}: ${d.soCanOn} lượt thẻ`}>
            <span className={styles.fcN}>{d.soCanOn || ''}</span>
            <i style={{ '--v': d.soCanOn / maxDue }}></i>
            <span className={styles.fcX} aria-hidden="true">{i % showEvery === 0 ? formatDay(d.ngay) : ''}</span>
          </div>
        ))}
      </div>

      {!data.duBao.some(d => d.soCanOn) && <p className="small muted" style={{ marginTop: 'var(--sp-4)' }}>Không có thẻ nào đến hạn trong {days} ngày tới.</p>}

      <h3 className={styles.subTitle}>Từ hay quên {lockedTag}</h3>
      {data.tuHayQuen == null ? (
        <div className={styles.lockedBox}>
          <p className="small muted">Xem 10 từ bạn quên nhiều nhất để ôn lại đúng chỗ yếu.</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => requestUpgrade('THONG_KE_NANG_CAO')}>Mở thống kê nâng cao</button>
        </div>
      ) : data.tuHayQuen.length === 0 ? (
        <p className="small muted">Chưa có từ nào bị chấm Quên.</p>
      ) : (
        <ScrollableTable className="table-wrap" label="Bảng số liệu học tập">
          <table className="data-table">
            <caption className="sr-only">Từ hay quên</caption>
            <thead>
              <tr>
                <th scope="col">Từ</th>
                <th scope="col">Nghĩa</th>
                <th scope="col">Bộ thẻ</th>
                <th scope="col" className={styles.num}>Số lần quên</th>
              </tr>
            </thead>
            <tbody>
              {data.tuHayQuen.map(w => (
                <tr key={w.theId}>
                  <td><strong>{w.tu}</strong></td>
                  <td>{w.nghiaVi}</td>
                  <td><Link href={`/bo-the/${w.boTheId}`}>{w.tenBo}</Link></td>
                  <td className={styles.num}>{w.soLanQuen}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollableTable>
      )}
    </>
  );
}

const goalShare = overview => {
  const days = overview?.theoNgay?.length || 0;
  const target = (overview?.phutMoiNgay || 0) * days;
  return target > 0 ? Math.min(100, Math.round((overview?.tongPhut || 0) * 100 / target)) : null;
};

function StatsContent() {
  const [today] = useState(todayLocal);
  const [tz] = useState(browserZone);

  const [rangeType, setRangeType] = useState('7');
  const [tuNgay, setTuNgay] = useState(() => shiftDay(todayLocal(), -6));
  const [denNgay, setDenNgay] = useState(today);
  const [custom, setCustom] = useState(null);
  const [rangeError, setRangeError] = useState('');
  const [deckId, setDeckId] = useState('');

  const [viewMode, setViewMode] = useState('chart');
  const advanced = usePlanAccess().of('THONG_KE_NANG_CAO');
  const basic = !!advanced?.locked;
  const minBasic = shiftDay(today, -6);
  const lockedTag = basic ? <PlanTag code={advanced.required?.ma} /> : null;
  const pickRange = value => {
    if (basic && value === '30') return requestUpgrade('THONG_KE_NANG_CAO');
    setRangeType(value);
  };
  const pickDeck = value => {
    if (basic && value) return requestUpgrade('THONG_KE_NANG_CAO');
    setDeckId(value);
  };

  const { data: myDecks = [] } = useQuery({
    queryKey: ['my-decks', 'all'],
    queryFn: () => fetchAllPages('/api/v1/decks')
  });

  const range = rangeType === 'custom'
    ? custom
    : { tu: shiftDay(today, rangeType === '30' ? -29 : -6), den: today };

  const { data: overview, isLoading: overviewLoading, refetch: refetchOverview, error: overviewError } = useQuery({
    queryKey: ['stats-overview', range?.tu, range?.den, deckId],
    queryFn: () => apiFetch(`/api/v1/statistics/overview?tuNgay=${range.tu}&denNgay=${range.den}${deckId ? `&boTheId=${deckId}` : ''}`),
    enabled: !!range
  });

  const { data: skills, isLoading: skillsLoading, error: skillsError } = useQuery({
    queryKey: ['stats-skills', deckId],
    queryFn: () => apiFetch(`/api/v1/statistics/skills${deckId ? `?boTheId=${deckId}` : ''}`)
  });

  const handleApply = (e) => {
    e.preventDefault();
    setRangeError('');
    if (rangeType === 'custom') {
      if (!tuNgay || !denNgay) return setRangeError('Chọn ngày bắt đầu và ngày kết thúc');
      if (tuNgay > denNgay) return setRangeError('Ngày bắt đầu phải trước ngày kết thúc');
      if (inclusiveDays(tuNgay, denNgay) > MAX_DAYS) return setRangeError(`Chọn khoảng tối đa ${MAX_DAYS} ngày`);
      if (basic && tuNgay < minBasic) {
        requestUpgrade('THONG_KE_NANG_CAO');
        return setRangeError('Gói hiện tại chỉ xem 7 ngày gần nhất. Nâng cấp để xem khoảng dài hơn.');
      }
      if (custom?.tu !== tuNgay || custom?.den !== denNgay) {
        setCustom({ tu: tuNgay, den: denNgay });
        return;
      }
    }
    refetchOverview();
  };

  const hasActivity = overview?.theoNgay?.some(d => d.soLuotOn || d.soCauLuyen || d.soPhut);
  const dayCount = overview?.theoNgay?.length || 0;

  const getLowestSkill = () => {
    if (!skills) return null;
    const known = skills.filter(s => s.duDuLieu).sort((a, b) => a.mucLamChu - b.mucLamChu);
    return known.length > 0 ? known[0] : null;
  };
  const lowestSkill = getLowestSkill();
  const thinSkills = skills ? skills.filter(s => !s.duDuLieu) : [];

  const renderChart = () => {
    if (!overview || !overview.theoNgay || overview.theoNgay.length === 0) return null;

    const maxVal = Math.max(overview.phutMoiNgay || 1, ...overview.theoNgay.map(d => d.soPhut));
    const maxGrid = Math.ceil(maxVal * 1.2) || 1;
    const goalH = ((overview.phutMoiNgay || 0) / maxGrid) * 100;

    return (
      <div id="chart-box">
        <div className={styles.chart}>
          <div className={styles.chartAxis} aria-hidden="true">
            <span>{maxGrid}</span>
            <span>{Math.round(maxGrid / 2)}</span>
            <span>0</span>
          </div>
          <div className={styles.chartPlot} role="img" aria-label="Biểu đồ số phút học từng ngày, số liệu chi tiết ở bảng bên dưới">
            {overview.theoNgay.map((d, i) => {
              const active = d.soLuotOn || d.soCauLuyen || d.thoiGian > 0;
              const h = Math.max(d.soPhut / maxGrid, active ? 0.02 : 0);
              const isGoal = d.thoiGian > 0 && d.thoiGian >= (overview.phutMoiNgay || 0) * 60000;
              return (
                <div key={i} className={styles.chartBar} data-goal={isGoal ? "" : undefined} title={`${formatDay(d.ngay, true)}: ${d.soPhut} phút`}>
                  <i style={{ '--v': h }}></i>
                </div>
              );
            })}
            <div className={styles.chartGoal} style={{ '--g': `${goalH}%` }}>
              <span>Mục tiêu {overview.phutMoiNgay || 0}p</span>
            </div>
          </div>
          <div className={styles.chartX} aria-hidden="true">
            {overview.theoNgay.map((d, i) => {
              const totalDays = overview.theoNgay.length;
              let showLabel = false;
              if (totalDays <= 7) showLabel = true;
              else if (totalDays <= 31) showLabel = i === 0 || i === totalDays - 1 || i % 5 === 0;
              else showLabel = i === 0 || i === totalDays - 1 || i % 15 === 0;

              return (
                <span key={i}>{showLabel ? formatDay(d.ngay) : ''}</span>
              );
            })}
          </div>
        </div>
        <div className={styles.legend} aria-hidden="true">
          <span><i></i>Số phút học</span>
          <span><i className={styles.ok}></i>Đạt mục tiêu ngày</span>
          <span><i className={styles.goal}></i>Mục tiêu</span>
        </div>
      </div>
    );
  };

  const renderTable = () => {
    if (!overview || !overview.theoNgay) return null;
    return (
      <div id="table-box">
        <ScrollableTable className="table-wrap" label="Bảng số liệu học tập">
          <table className="data-table">
            <caption className="sr-only">Số liệu từng ngày</caption>
            <thead>
              <tr>
                <th scope="col">Ngày</th>
                <th scope="col" className={styles.num}>Lượt ôn</th>
                <th scope="col" className={styles.num}>Câu luyện</th>
                <th scope="col" className={styles.num}>Phút học</th>
                <th scope="col">Mục tiêu</th>
              </tr>
            </thead>
            <tbody>
              {[...overview.theoNgay].reverse().map((x, i) => {
                const isGoal = x.thoiGian > 0 && x.thoiGian >= (overview.phutMoiNgay || 0) * 60000;
                return (
                  <tr key={i}>
                    <td>{formatDay(x.ngay, true)}{x.ngay === today ? ' (hôm nay)' : ''}</td>
                    <td className={styles.num}>{x.soLuotOn || 0}</td>
                    <td className={styles.num}>{x.soCauLuyen || 0}</td>
                    <td className={styles.num}>{x.soPhut || 0}</td>
                    <td>
                      {isGoal ? <span className="stamp stamp-success">Đạt</span> : (x.soLuotOn || x.soCauLuyen ? <span className="muted">Chưa đạt</span> : <span className="muted">Không học</span>)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </ScrollableTable>
      </div>
    );
  };

  return (
    <div className="page page-grid with-side">
      <section className="sheet" aria-labelledby="page-title">
        <div className="form-head">
          <div className="form-code">
            <span>Thống kê</span>
            <span id="tz">Múi giờ {overview?.muiGio || tz}</span>
          </div>
          <h1 id="page-title">Thống kê học tập</h1>
          <p>Số liệu tính từ lượt ôn và bài luyện đã ghi nhận. Mỗi lượt chỉ tính một lần, ngày tính theo múi giờ của bạn.</p>
        </div>

        <form className={styles.filters} id="filters" noValidate onSubmit={handleApply}>
          <fieldset className="fieldset">
            <legend>Khoảng thời gian</legend>
            <div className={`choice-grid cols-3 ${styles.choiceGrid}`}>
              <label className="choice choice-card">
                <input type="radio" name="range" value="7" checked={rangeType === '7'} onChange={(e) => pickRange(e.target.value)} />
                <span className="bubble" aria-hidden="true"></span>
                <span className="choice-body"><span className="choice-title">7 ngày</span></span>
              </label>
              <label className="choice choice-card">
                <input type="radio" name="range" value="30" checked={rangeType === '30'} onChange={(e) => pickRange(e.target.value)} />
                <span className="bubble" aria-hidden="true"></span>
                <span className="choice-body"><span className="choice-title">30 ngày {lockedTag}</span></span>
              </label>
              <label className="choice choice-card">
                <input type="radio" name="range" value="custom" checked={rangeType === 'custom'} onChange={(e) => pickRange(e.target.value)} />
                <span className="bubble" aria-hidden="true"></span>
                <span className="choice-body"><span className="choice-title">Tự chọn</span></span>
              </label>
            </div>
          </fieldset>

          <div className={styles.dates} id="dates" hidden={rangeType !== 'custom'}>
            <div className="field" data-field="tuNgay">
              <label className="field-label" htmlFor="tuNgay">Từ ngày</label>
              <input className="input" type="date" id="tuNgay" name="tuNgay" value={tuNgay} onChange={e => setTuNgay(e.target.value)} min={basic ? minBasic : undefined} max={today} />
              <p className="field-error"></p>
            </div>
            <div className="field" data-field="denNgay">
              <label className="field-label" htmlFor="denNgay">Đến ngày</label>
              <input className="input" type="date" id="denNgay" name="denNgay" value={denNgay} onChange={e => setDenNgay(e.target.value)} max={today} />
              <p className="field-error"></p>
            </div>
            {rangeError ? <p className="field-error" role="alert" style={{ gridColumn: '1/-1' }}>{rangeError}</p> : <p className="field-hint" style={{ gridColumn: '1/-1' }}>{basic ? 'Gói hiện tại xem được 7 ngày gần nhất.' : `Chọn tối đa ${MAX_DAYS} ngày.`}</p>}
          </div>

          <div className={styles.foot}>
            <div className="field" data-field="boTheId">
              <label className="field-label" htmlFor="deck">Bộ thẻ {lockedTag}</label>
              <select className="select" id="deck" name="boTheId" value={deckId} onChange={e => pickDeck(e.target.value)}>
                <option value="">Tất cả bộ của tôi</option>
                {myDecks.map(d => (
                  <option key={d.id} value={d.id}>{d.ten}</option>
                ))}
              </select>
              <p className="field-error"></p>
            </div>
            <button type="submit" className="btn btn-primary" id="apply">Xem thống kê</button>
          </div>
        </form>

        <div data-view={!range ? "empty" : overviewLoading ? "loading" : overviewError ? "error" : (hasActivity ? "ready" : "empty")} id="region" aria-live="polite">
          <div data-when="loading">
            <div className="skeleton">
              <div className="sk sk-row"></div><div className="sk sk-row"></div><div className="sk sk-row"></div><div className="sk sk-row"></div>
            </div>
          </div>
          <div data-when="ready">
            <h2 className={styles.secTitle} style={{ marginTop: 0 }} id="range-title">Tổng quan {formatDay(overview?.tuNgay)} đến {formatDay(overview?.denNgay)}</h2>
            <dl className={`tally cols-2 ${styles.tally}`} id="tally">
              <Tally title="Từ đã học" note="thẻ có lượt ôn" value={overview?.soTuDaHoc || 0} unit="từ" />
              <Tally title="Từ mới" note="lần ôn đầu tiên trong khoảng này" value={overview?.soTuMoi || 0} unit="từ" />
              <Tally title="Lượt ôn" note="mỗi chiều tính riêng" value={overview?.soLuotOn || 0} unit="lượt" />
              <Tally title="Tỷ lệ nhớ" note="Khó, Nhớ, Dễ trên tổng lượt" value={percent(overview?.tyLeNho)} meter={overview?.tyLeNho} />
              <Tally title="Bài luyện" note={`${overview?.baiLuyen?.soBai || 0} bài, ${overview?.baiLuyen?.soCauDung || 0}/${overview?.baiLuyen?.tongSoCau || 0} câu đúng`} value={percent(overview?.baiLuyen?.tyLeDung)} unit="đúng" meter={overview?.baiLuyen?.tyLeDung} />
              <Tally title="Thời gian học" note={`mục tiêu ${overview?.phutMoiNgay || 0} phút mỗi ngày`} value={!overview?.tongPhut && (overview?.soLuotOn > 0 || overview?.baiLuyen?.soBai > 0) ? 'Dưới 1' : overview?.tongPhut || 0} unit="phút" meter={goalShare(overview)} />
              <Tally title="Ngày đạt mục tiêu" note={`có học ${overview?.soNgayCoHoc || 0}/${dayCount} ngày`} value={overview?.soNgayDatMucTieu || 0} unit={`/${dayCount} ngày`} meter={dayCount ? Math.round((overview?.soNgayDatMucTieu || 0) * 100 / dayCount) : null} />
              <Tally title="Chuỗi ngày hiện tại" note="tính đến hôm nay" value={overview?.chuoiNgay || 0} unit="ngày" />
            </dl>
            <RatingSplit theoDanhGia={overview?.theoDanhGia} />

            <div className={styles.secHead}>
              <h2 className={styles.secTitle} id="chart-title">Thời gian học theo ngày</h2>
              <button type="button" className="btn btn-quiet" id="toggle" aria-pressed={viewMode === 'table'} aria-controls="chart-box table-box" onClick={() => setViewMode(viewMode === 'chart' ? 'table' : 'chart')}>
                {viewMode === 'chart' ? 'Xem dạng bảng' : 'Xem dạng biểu đồ'}
              </button>
            </div>
            {viewMode === 'chart' ? renderChart() : renderTable()}
          </div>
          <div data-when="empty">
            <div className="empty">
              <div className="empty-sheet" aria-hidden="true">
                <span data-n="1"><i></i><i></i><i></i><i></i></span>
                <span data-n="2"><i></i><i></i><i></i><i></i></span>
              </div>
              <h2>{range ? 'Chưa có hoạt động trong khoảng này' : 'Chọn khoảng thời gian'}</h2>
              <p id="empty-text">{range ? 'Học hoặc làm bài luyện, số liệu sẽ hiện ở đây ngay sau khi được ghi nhận.' : 'Chọn ngày bắt đầu, ngày kết thúc rồi bấm Xem thống kê.'}</p>
              <Link className="btn btn-primary" href="/hom-nay">Về trang Hôm nay</Link>
            </div>
          </div>
          <div data-when="error"><p className="notice notice-danger" role="alert">{overviewError?.message || 'Chưa tải được thống kê.'}</p><button type="button" className="btn btn-secondary" onClick={() => refetchOverview()}>Thử lại</button></div>
        </div>

        <h2 className={styles.secTitle}>Tiến độ thẻ</h2>
        <p className="small muted" style={{ marginTop: 'calc(-1 * var(--sp-2))', marginBottom: 'var(--sp-3)' }}>Tính đến hiện tại, không phụ thuộc khoảng ngày. Mỗi chiều Anh–Việt, Việt–Anh tính riêng.</p>
        <CardsPanel deckId={deckId} basic={basic} lockedTag={lockedTag} />

        <h2 className={styles.secTitle}>Mức làm chủ theo kỹ năng</h2>
        <div data-view={skillsLoading ? "loading" : skillsError ? "error" : (skills?.length > 0 ? "ready" : "empty")} id="skills-region" aria-live="polite">
          <div data-when="loading">
            <div className="skeleton"><div className="sk sk-row"></div><div className="sk sk-row"></div></div>
          </div>
          <div data-when="ready">
            <ScrollableTable className="table-wrap" label="Bảng số liệu học tập">
              <table className="data-table">
                <caption className="sr-only">Mức làm chủ theo kỹ năng</caption>
                <thead>
                  <tr>
                    <th scope="col">Kỹ năng</th>
                    <th scope="col">Mức làm chủ</th>
                    <th scope="col" className={styles.num}>Đúng lần đầu</th>
                    <th scope="col" className={styles.num}>Đúng sau luyện lại</th>
                    <th scope="col" className={styles.num}>Lượt đã làm</th>
                  </tr>
                </thead>
                <tbody id="skills">
                  {skills?.map((s, i) => (
                    <tr key={s.kyNang || i}>
                      <td>{label(SKILL, s.kyNang)}</td>
                      <td className={styles.skillCell}>
                        {s.duDuLieu ? (
                          <>
                            <div className={styles.skillPct}>{s.mucLamChu}%</div>
                            <Meter value={s.mucLamChu} label={`Mức làm chủ ${s.mucLamChu}%`} />
                          </>
                        ) : (
                          <>
                            <span className="stamp stamp-quiet">Chưa đủ dữ liệu</span>
                            <div className="small muted" style={{ marginTop: '4px' }}>{s.soLuotTinh}/{s.soQuanSatToiThieu} lượt tối thiểu</div>
                          </>
                        )}
                      </td>
                      <td className={styles.num}>{percent(s.tyLeDungLanDau)}</td>
                      <td className={styles.num}>{percent(s.tyLeDungSauLuyenLai)}</td>
                      <td className={styles.num}>{s.soQuanSat}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollableTable>
            <p className="small muted" style={{ marginTop: 'var(--sp-2)' }}>Mức làm chủ tính trên tối đa 20 lượt gần nhất, lượt mới nặng hơn. Cần ít nhất 5 lượt mới có kết quả.</p>
          </div>
          <div data-when="empty">
            <p className="small muted">Bạn chưa làm bài luyện nào. <Link href="/luyen-tap">Chọn dạng bài</Link></p>
          </div>
          <div data-when="error"><p className="small muted">{skillsError?.message || 'Chưa tải được mức làm chủ.'}</p></div>
        </div>
      </section>

      <aside className="side-col">
        <section className="panel" aria-labelledby="how-title">
          <h2 className="panel-title" id="how-title">Cách tính</h2>
          <ul className={styles.notes}>
            <li><strong>Từ đã học</strong>: số thẻ khác nhau có ít nhất một lượt ôn trong khoảng đã chọn.</li>
            <li><strong>Tỷ lệ nhớ</strong>: lượt chấm Khó, Nhớ hoặc Dễ trên tổng lượt ôn.</li>
            <li><strong>Thời gian học</strong>: tổng thời gian trả lời thẻ và làm bài luyện.</li>
            <li><strong>Chuỗi ngày</strong>: số ngày liên tiếp có ít nhất 5 lượt ôn trong ngày, gộp mọi phiên.</li>
            <li><strong>Từ mới</strong>: thẻ được ôn lần đầu trong khoảng đã chọn. Thẻ đã ôn từ trước không tính, dù được ôn lại.</li>
            <li><strong>Thuộc lâu</strong>: thẻ đang ôn với khoảng cách từ 21 ngày trở lên.</li>
            <li><strong>Dự báo</strong>: số lượt thẻ đến hạn mỗi ngày nếu bạn ôn đúng lịch; thẻ tạm ngưng không tính.</li>
            <li id="tz-note">Ngày được chia theo múi giờ của bạn.</li>
          </ul>
        </section>

        <section className="panel" aria-labelledby="next-title">
          <h2 className="panel-title" id="next-title">Luyện kỹ năng yếu</h2>
          {lowestSkill ? (
            <>
              <p className="small muted" id="weak">
                Kỹ năng yếu nhất hiện tại là <strong>{label(SKILL, lowestSkill.kyNang).toLowerCase()}</strong> ({lowestSkill.mucLamChu}%).
                {thinSkills.length > 0 && ` Còn ${thinSkills.length} kỹ năng chưa đủ dữ liệu.`}
              </p>
              <Link className="btn btn-secondary" href={`/luyen-tap?loaiBai=${SKILL_PRACTICE[lowestSkill.kyNang] || 'CHON_NGHIA'}`} style={{ marginTop: 'var(--sp-3)' }}>
                Luyện {label(SKILL, lowestSkill.kyNang).toLowerCase()}
              </Link>
            </>
          ) : (
            <p className="small muted" id="weak">Làm thêm bài luyện để biết kỹ năng nào cần tập trung.</p>
          )}
        </section>
      </aside>
    </div>
  );
}

export default function StatsPage() {
  return (
    <Suspense fallback={<div className="skeleton" style={{ padding: 'var(--sp-6)' }}><div className="sk sk-row"></div></div>}>
      <StatsContent />
    </Suspense>
  );
}
