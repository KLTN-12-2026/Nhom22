'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/ui';
import { incidentMessage, parseEvent, REALTIME_EVENT } from '@/lib/realtime.mjs';
import { ADMIN_QUERY_KEYS, ADMIN_QUEUE_KEYS, ADMIN_SECTIONS, ADMIN_STREAM, isAdminQuiet } from '@/lib/admin-realtime.mjs';

export function useAdminEventStream(userId) {
  const client = useQueryClient();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (userId == null) return undefined;
    const source = typeof EventSource === 'undefined' ? null : new EventSource(ADMIN_STREAM, { withCredentials: true });
    const invalidate = keys => keys.forEach(queryKey => { void client.invalidateQueries({ queryKey }); });
    const sync = () => invalidate(ADMIN_QUERY_KEYS);
    let offline = true;
    let lastAlert = 0;
    const inbox = () => invalidate([['admin-inbox', userId]]);
    const listeners = {
      SAN_SANG: () => { offline = false; sync(); },
      error: () => {
        offline = true;
        if (source.readyState === EventSource.CLOSED) void client.invalidateQueries({ queryKey: ['me'] });
      },
      THONG_BAO_QUAN_TRI: inbox,
      CANH_BAO_QUAN_TRI: () => {
        inbox();
        if (isAdminQuiet(userId) || Date.now() - lastAlert < 5000) return;
        lastAlert = Date.now();
        toast('Mở hộp thư quản trị để xem việc cần kiểm tra.', {
          title: 'Có cảnh báo quản trị',
          variant: 'notify',
          action: { label: 'Xem hộp thư', onClick: () => router.push('/quan-tri/hop-thu') },
        });
      },
      MUC_QUAN_TRI_THAY_DOI: event => {
        const { loai, id } = parseEvent(event.data);
        const [section] = (id || '').split(':');
        if (!ADMIN_SECTIONS[section]) return;
        invalidate([...ADMIN_QUEUE_KEYS, ...ADMIN_SECTIONS[section][2]]);
        window.dispatchEvent(new CustomEvent(REALTIME_EVENT, { detail: { loai, id } }));
      },
      MUC_DA_XU_LY: event => {
        const { loai, id } = parseEvent(event.data);
        window.dispatchEvent(new CustomEvent(REALTIME_EVENT, { detail: { loai, id } }));
      },
      SU_CO_HE_THONG: event => {
        invalidate([...ADMIN_QUEUE_KEYS, ...ADMIN_SECTIONS.DICH_VU[2]]);
        const message = incidentMessage(parseEvent(event.data).id);
        if (message && !isAdminQuiet(userId)) toast(message.text, message.bad ? { variant: 'error' } : undefined);
      },
      TAI_KHOAN_BI_KHOA: () => {
        source.close();
        client.clear();
        router.replace('/dang-nhap');
      },
    };
    for (const [name, listener] of Object.entries(listeners)) source?.addEventListener(name, listener);
    const timer = window.setInterval(() => { if (offline) sync(); }, 30_000);
    return () => {
      window.clearInterval(timer);
      source?.close();
    };
  }, [client, router, toast, userId]);
}
