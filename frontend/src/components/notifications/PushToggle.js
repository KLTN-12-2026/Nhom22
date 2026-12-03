'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Icon } from '@/components/ui';
import { apiFetch } from '@/lib/api-client';
import { currentSubscription, pushSupported, subscribePush } from '@/lib/web-push.mjs';

const PATH = '/api/v1/me/push-subscription';
const STATE = ['push-subscription', 'browser'];

export function PushToggle() {
  const client = useQueryClient();
  const { data: config } = useQuery({ queryKey: ['push-subscription', 'config'], queryFn: () => apiFetch(PATH), retry: false, staleTime: 300000 });
  const { data: endpoint } = useQuery({ queryKey: STATE, queryFn: async () => (await currentSubscription())?.endpoint ?? null });
  const toggle = useMutation({
    mutationFn: async () => {
      if (endpoint) {
        await apiFetch(`${PATH}/remove`, { method: 'POST', body: JSON.stringify({ endpoint }) });
        await (await currentSubscription())?.unsubscribe();
        return null;
      }
      if (await Notification.requestPermission() !== 'granted') throw new Error('Trình duyệt chưa cho phép thông báo. Mở biểu tượng ổ khóa cạnh thanh địa chỉ để cho phép.');
      const subscription = await subscribePush(config.khoaCongKhai);
      try {
        await apiFetch(PATH, { method: 'PUT', body: JSON.stringify({ endpoint: subscription.endpoint }) });
      } catch (error) {
        await subscription.unsubscribe();
        throw error;
      }
      return subscription.endpoint;
    },
    onSuccess: value => client.setQueryData(STATE, value)
  });

  if (!config?.batDay || !pushSupported()) return null;
  return (
    <div className="stack-sm">
      <p className="field-hint">{endpoint ? 'Thiết bị này nhận lời nhắc học cả khi đã đóng trang.' : 'Muốn nhận lời nhắc học khi đã đóng trang, bật thông báo đẩy cho thiết bị này.'}</p>
      <button type="button" className="btn btn-secondary" disabled={toggle.isPending || endpoint === undefined} onClick={() => toggle.mutate()}>
        <Icon name="bell" />{toggle.isPending ? 'Đang lưu…' : endpoint ? 'Tắt thông báo đẩy' : 'Bật thông báo đẩy'}
      </button>
      {toggle.error && <p className="field-error" role="alert">{toggle.error.message}</p>}
    </div>
  );
}
