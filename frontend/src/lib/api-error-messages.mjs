function comparable(message) {
  return message.replace(/[.!?…:]+$/, '').trim().toLocaleLowerCase('vi');
}

export function apiErrorMessages(data) {
  const main = data.message?.trim() || '';
  const traceId = data.requestId || data.traceId;
  const seen = new Set();
  const fields = (Array.isArray(data.fieldErrors) ? data.fieldErrors : [])
    .map(field => field.message?.trim())
    .filter(Boolean)
    .filter(field => {
      const normalized = comparable(field);
      if (!normalized || comparable(main).includes(normalized) || seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    })
    .join('; ');
  const text = main || fields || 'Không thể kết nối. Vui lòng thử lại.';
  const body = main && fields
    ? [/[.!?…:]$/.test(main) ? main : main + '.', fields].join(' ')
    : text;
  const message = traceId
    ? (/[.!?…:]$/.test(body) ? body : body + '.') + ' Mã lỗi: ' + traceId
    : body;
  return { message, plainMessage: text };
}
