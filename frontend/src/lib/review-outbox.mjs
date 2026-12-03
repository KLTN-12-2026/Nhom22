const PREFIX = 'vl-pending-review-';
const MAX_SERVER_ERRORS = 30;
const key = sessionId => `${PREFIX}${sessionId}`;
const inFlight = new Map();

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

export function pendingSessions(userId, storage = globalThis.window?.localStorage) {
  try {
    const ids = [];
    for (let index = 0; index < storage.length; index++) {
      const name = storage.key(index);
      if (name?.startsWith(PREFIX)) ids.push(name.slice(PREFIX.length));
    }
    return ids.filter(id => readOutbox(id, storage).some(entry => !entry.userId || entry.userId === userId));
  } catch {
    return [];
  }
}

export function sendOutbox(sessionId, { send, onSent, userId, storage = globalThis.window?.localStorage }) {
  if (inFlight.has(sessionId)) return inFlight.get(sessionId);
  const mine = entry => !entry.userId || entry.userId === userId;
  const run = (async () => {
    let rejected = 0;
    for (let entry = readOutbox(sessionId, storage).find(mine); entry; entry = readOutbox(sessionId, storage).find(mine)) {
      const { body } = entry;
      try {
        const result = await send(sessionId, body);
        onSent?.(body, result);
      } catch (error) {
        const tries = (entry.tries || 0) + (error.status === 500 ? 1 : 0);
        if (tries < MAX_SERVER_ERRORS && (keepForRetry(error.status) || (!entry.userId && error.status === 404))) {
          if (error.status === 500) writeOutbox(sessionId, readOutbox(sessionId, storage).map(item => (item.body.clientEventId === body.clientEventId ? { ...item, tries } : item)), storage);
          break;
        }
        rejected += 1;
      }
      writeOutbox(sessionId, readOutbox(sessionId, storage).filter(item => item.body.clientEventId !== body.clientEventId), storage);
    }
    return { rejected, waiting: readOutbox(sessionId, storage).filter(mine).length };
  })().finally(() => inFlight.delete(sessionId));
  inFlight.set(sessionId, run);
  return run;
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
