'use client';
import { useSyncExternalStore } from 'react';
import { Icon } from '@/components/ui';

function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

export function NetworkStatus() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  if (online) return null;
  return (
    <div className="network-status" role="status" aria-live="polite">
      <Icon name="alert" />
      <span>Mất kết nối mạng. Những gì bạn đã nhập vẫn được giữ; kết quả chưa gửi sẽ gửi lại khi có mạng.</span>
    </div>
  );
}
