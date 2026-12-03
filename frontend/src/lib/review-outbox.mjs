const key = sessionId => `vl-pending-review-${sessionId}`;

export function readOutbox(sessionId, storage = globalThis.window?.localStorage) {
  try {
    const value = JSON.parse(storage.getItem(key(sessionId)) || 'null');
    const list = Array.isArray(value) ? value : value ? [value] : [];
    return list.filter(entry => entry?.body?.clientEventId && entry?.body?.theId);
  } catch {
    return [];
  }
}

export function writeOutbox(sessionId, entries, storage = globalThis.window?.localStorage) {
  try {
    if (entries.length) storage.setItem(key(sessionId), JSON.stringify(entries));
    else storage.removeItem(key(sessionId));
  } catch {}
}

export function hideQueued(queue, outbox) {
  const waiting = new Set(outbox.map(entry => String(entry.body.theId)));
  return waiting.size ? queue.map(item => (item.trangThai === 'CHUA_TRA_LOI' && waiting.has(String(item.theId)) ? { ...item, trangThai: 'CHO_GUI' } : item)) : queue;
}

export function mergeReview(queue, theId, result) {
  const item = queue.find(entry => entry.theId === theId && entry.trangThai === 'CHUA_TRA_LOI');
  if (!item) return queue;
  const tienDo = result.tienDo ?? item.tienDo;
  const duKien = result.duKien ?? item.duKien;
  const next = queue.map(entry => (entry === item ? { ...entry, trangThai: 'DA_TRA_LOI', tienDo, duKien } : entry));
  if (result.laiTrongPhien) {
    next.push({ theId, thuTu: Math.max(0, ...queue.map(entry => entry.thuTu || 0)) + 1, trangThai: 'CHUA_TRA_LOI', tienDo, duKien, the: item.the });
  }
  return next;
}

export function keepForRetry(status) {
  return !status || status === 401 || status === 408 || status === 429 || status >= 500;
}
