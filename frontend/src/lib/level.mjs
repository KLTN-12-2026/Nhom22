export const LEVELS = [
  { v: 'MOI_BAT_DAU', t: 'Mới bắt đầu', d: 'Biết chào hỏi, đọc được câu rất ngắn.' },
  { v: 'CO_BAN', t: 'Cơ bản', d: 'Hiểu đoạn hội thoại đơn giản, còn thiếu nhiều từ.' },
  { v: 'TRUNG_CAP', t: 'Trung cấp', d: 'Đọc email công việc, cần từ chuyên đề để lên điểm.' },
  { v: 'NANG_CAO', t: 'Nâng cao', d: 'Đọc tốt, muốn dùng từ chính xác và tự nhiên hơn.' }
];

export const levelName = value => LEVELS.find(item => item.v === value)?.t || 'Chưa chọn';

export const NEW_CARD_ORDERS = [
  { v: 'THEO_TRINH_DO', t: 'Theo trình độ của tôi' },
  { v: 'THEO_BO', t: 'Theo thứ tự trong bộ' },
  { v: 'KHO_TRUOC', t: 'Khó trước' }
];

export function describeNewCards(info) {
  if (!info) return '';
  const total = info.soDungTam + info.soThuThach + info.soOnNhe + info.soBuMuc;
  if (!total) return '';
  const parts = [`${info.soDungTam} từ đúng tầm`];
  if (info.soThuThach) parts.push(`${info.soThuThach} từ thử thách`);
  if (info.soOnNhe) parts.push(`${info.soOnNhe} từ dễ hơn`);
  if (info.soBuMuc) parts.push(`${info.soBuMuc} từ mức gần nhất vì bộ của bạn chưa đủ từ đúng tầm`);
  return `${total} từ mới hợp trình độ ${levelName(info.trinhDo)}: ${parts.join(', ')}.`;
}

export function describeSuggestion(suggestion) {
  if (!suggestion) return '';
  const percent = Math.round((suggestion.soNho * 100) / suggestion.soLuot);
  return `${suggestion.soNgay} ngày qua bạn nhớ ${percent}% trong ${suggestion.soLuot} lượt ôn. Đổi sang trình độ ${levelName(suggestion.trinhDoDeXuat)}?`;
}

export function settingsWithLevel(settings, trinhDo) {
  return {
    trinhDo,
    mucTieu: settings.mucTieu || 'GIAO_TIEP',
    phutMoiNgay: settings.phutMoiNgay,
    tuMoiMoiNgay: settings.tuMoiMoiNgay,
    chuDeIds: settings.chuDeIds || [],
    version: settings.version
  };
}

export const MINUTES_PER_NEW_WORD = 2.1;

export function newWordWarning(newWords, minutes) {
  const words = Number(newWords);
  const goal = Number(minutes);
  const estimate = Math.round(words * MINUTES_PER_NEW_WORD);
  if (!goal || words <= 5 || estimate <= goal) return '';
  return `Với ${words} từ mới mỗi ngày, sau khoảng 2 tháng riêng việc ôn có thể mất khoảng ${estimate} phút mỗi ngày, nhiều hơn ${goal} phút bạn đặt (ước tính từ mô phỏng).`;
}

export const QUICK_START = { mucTieu: 'GIAO_TIEP', trinhDo: 'CO_BAN', phutMoiNgay: 10, tuMoiMoiNgay: 5 };
