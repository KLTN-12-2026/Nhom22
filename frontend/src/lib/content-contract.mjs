import { z } from 'zod';

export const cardSchema = z.object({
  tu: z.string().trim().min(1, 'Nhập từ hoặc cụm từ').max(100, 'Từ tối đa 100 ký tự'),
  tuLoai: z.string().trim().max(30),
  nghiaVi: z.string().trim().min(1, 'Nhập nghĩa tiếng Việt').max(500, 'Nghĩa tối đa 500 ký tự'),
  phienAm: z.string().max(100),
  viDuEn: z.string().max(300),
  dichVi: z.string().max(300),
  doKho: z.coerce.number().int().min(1).max(5),
  nguon: z.string().max(500),
  viDuThem: z.array(z.object({
    viDuEn: z.string().trim().min(1, 'Nhập câu ví dụ tiếng Anh').max(300, 'Ví dụ tối đa 300 ký tự'),
    dichVi: z.string().trim().max(300, 'Bản dịch tối đa 300 ký tự'),
  })).max(2).optional(),
  nhanIds: z.array(z.string().regex(/^[1-9][0-9]*$/)).max(100),
});

export function cardPayload(values, initial) {
  const viDuThem = values.viDuThem?.map(item => ({ viDuEn: item.viDuEn || '', dichVi: item.dichVi || '' })).filter(item => item.viDuEn.trim() || item.dichVi.trim());
  const body = cardSchema.parse(viDuThem ? { ...values, viDuThem } : values);
  for (const [field, flag] of [['anhId', 'boAnh'], ['amTuId', 'boAmTu'], ['amCauId', 'boAmCau']]) {
    if (values[field]) body[field] = values[field];
    else if (initial?.[field]) body[flag] = true;
  }
  if (initial) body.version = initial.version;
  return body;
}

export function normalizeTerm(value) {
  return value.normalize('NFC').trim().replace(/\s+/gu, ' ').toLowerCase();
}

export function safeNext(value, fallback = '/hom-nay') {
  return typeof value === 'string' && value.length <= 200 && value.startsWith('/') && !value.startsWith('//') && !/[\\\r\n\t]/u.test(value) ? value : fallback;
}
