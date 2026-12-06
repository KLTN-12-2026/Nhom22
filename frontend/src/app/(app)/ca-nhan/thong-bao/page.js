'use client';
import { describeZone } from '@/lib/time-zones.mjs';
import { useState, useSyncExternalStore } from 'react';
import { REMINDER_STEPS, chosenSteps, emailSteps, toggleStep, browserNotifyPermission, requestBrowserNotify, showBrowserNotify, stepTime } from '@/lib/browser-notify.mjs';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-client';
import { PushToggle } from '@/components/notifications/PushToggle';
import styles from './page.module.css';
import { ErrorState, Icon } from '@/components/ui';

const noSubscribe = () => () => {};

export default function NotificationsPage() {
  const queryClient = useQueryClient();
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [asked, setAsked] = useState(null);
  const current = useSyncExternalStore(noSubscribe, browserNotifyPermission, () => 'default');
  const permission = asked ?? current;

  const askPermission = async () => {
    const result = await requestBrowserNotify();
    setAsked(result);
    if (result === 'granted') {
      showBrowserNotify({ title: 'Đã bật thông báo trình duyệt', body: 'Bạn sẽ thấy lời nhắc học ngay cả khi đang ở tab khác.', tag: 'vl-test' });
    }
  };

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/api/v1/me')
  });

  const { data: settings, isLoading, error, refetch } = useQuery({
    queryKey: ['notification-settings'],
    queryFn: () => apiFetch('/api/v1/me/notification-settings')
  });

  const [draft, setFormState] = useState(null);
  const formState = draft ?? settings ?? {
    nhanTrongUngDung: false,
    nhanEmail: false,
    nhacHoc: false,
    gioNhac: '',
    mocNhac: null,
    version: null
  };



  const updateMutation = useMutation({
    mutationFn: (body) => apiFetch('/api/v1/me/notification-settings', { method: 'PUT', body: JSON.stringify(body) }),
    onSuccess: (data) => {
      queryClient.setQueryData(['notification-settings'], data);
      setFormState(data);
      queryClient.invalidateQueries({ queryKey: ['notification-settings'] });
      setSuccessMsg(`Lưu lúc ${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`);
      setErrorMsg('');
    },
    onError: (err) => {
      setErrorMsg(err.message || 'Có lỗi xảy ra');
      setSuccessMsg('');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formState.nhacHoc && chosenSteps(formState.mocNhac).length === 0) {
      setErrorMsg('Chọn ít nhất một mốc nhắc học.');
      setSuccessMsg('');
      return;
    }
    if (!updateMutation.isPending) updateMutation.mutate({...formState, gioNhac: formState.nhacHoc ? formState.gioNhac || null : null, mocNhac: chosenSteps(formState.mocNhac)});
  };

  if (isLoading) return <div className="skeleton"><div className="sk sk-row" /></div>;
  if (error) return <ErrorState description={error.message} onRetry={refetch} />;

  return (
    <>
      <div className="form-head">
        <div className="form-code"><span>Tài khoản</span><span>Thông báo</span></div>
        <h1 id="page-title">Thông báo và nhắc học</h1>
        <p>Thông báo quan trọng về tài khoản (xác thực, đổi mật khẩu) luôn được gửi qua email.</p>
      </div>

      <form id="form" className="settings-form" data-touch-labels onSubmit={handleSubmit}>
        <div data-form-error hidden={!errorMsg}>{errorMsg}</div>
        {updateMutation.error?.status === 409 && <button type="button" className="btn btn-secondary" onClick={async () => { const result = await refetch(); if (result.data) { setFormState(null); setErrorMsg(''); updateMutation.reset(); } }}>Tải lại cài đặt</button>}

        <fieldset className="fieldset">
          <legend>Kênh nhận thông báo</legend>
          <label className="choice choice-card">
            <input
              type="checkbox"
              name="nhanTrongUngDung"
              checked={formState.nhanTrongUngDung}
              onChange={e => setFormState({...formState, nhanTrongUngDung: e.target.checked})}
            />
            <span className="bubble box" aria-hidden="true"><Icon name="check" className="box-check" /></span>
            <span className="choice-body">
              <span className="choice-title">Trong ứng dụng</span>
              <span className="choice-desc">Hiện ở chuông, bật thông báo nổi khi đang mở trang và thông báo của trình duyệt khi bạn ở tab khác.</span>
            </span>
          </label>
          <label className="choice choice-card">
            <input
              type="checkbox"
              name="nhanEmail"
              checked={formState.nhanEmail}
              onChange={e => setFormState({...formState, nhanEmail: e.target.checked})}
            />
            <span className="bubble box" aria-hidden="true"><Icon name="check" className="box-check" /></span>
            <span className="choice-body">
              <span className="choice-title">Email</span>
              <span className="choice-desc">Nhắc học qua email ở mốc trước 30 phút và trễ 10 phút nếu bạn chọn; bỏ cả hai thì gửi ở mốc sớm nhất. Mỗi email có liên kết ngừng nhận.</span>
            </span>
          </label>
        </fieldset>

        <fieldset className="fieldset">
          <legend>Nhắc học mỗi ngày</legend>
          <label className="choice choice-card">
            <input
              type="checkbox"
              name="nhacHoc"
              id="nhacHoc"
              checked={formState.nhacHoc}
              onChange={e => setFormState({...formState, nhacHoc: e.target.checked})}
            />
            <span className="bubble box" aria-hidden="true"><Icon name="check" className="box-check" /></span>
            <span className="choice-body">
              <span className="choice-title">Nhắc tôi học</span>
              <span className="choice-desc">Chọn các mốc nhắc quanh giờ học bên dưới. Chuông chỉ giữ lời nhắc mới nhất. Dừng nhắc khi hôm đó bạn đã học xong.</span>
            </span>
          </label>
          <div className={`field ${styles.timeField}`} id="time-field" data-disabled={!formState.nhacHoc ? true : undefined}>
            <label className="field-label" htmlFor="gioNhac">Giờ nhắc</label>
            <input
              className="input"
              id="gioNhac"
              name="gioNhac"
              type="time"
              required={formState.nhacHoc}
              disabled={!formState.nhacHoc}
              value={formState.gioNhac || ''}
              onChange={e => setFormState({...formState, gioNhac: e.target.value})}
            />
            <p className="field-hint" id="tz-hint">Theo múi giờ {describeZone(me?.muiGio || "Asia/Ho_Chi_Minh")}</p>
            <p className="field-error"></p>
          </div>
          {formState.nhacHoc && formState.gioNhac && (
            <fieldset className={styles.stepSet}>
              <legend>Mốc nhắc</legend>
              <ol className={styles.steps}>
                {REMINDER_STEPS.map(step => {
                  const at = stepTime(formState.gioNhac, step.phut);
                  const on = chosenSteps(formState.mocNhac).includes(step.phut);
                  const mail = on && formState.nhanEmail && emailSteps(formState.mocNhac).includes(step.phut);
                  return (
                    <li key={step.phut} data-late={step.phut > 0 ? true : undefined} data-off={at && on ? undefined : true}>
                      <label>
                        <input
                          type="checkbox"
                          name="mocNhac"
                          value={step.phut}
                          checked={on}
                          onChange={() => setFormState({...formState, mocNhac: toggleStep(formState.mocNhac, step.phut)})}
                        />
                        <span>{step.nhan}{mail && <small>Kèm email</small>}</span>
                        <time>{at || 'Qua ngày, bỏ qua'}</time>
                      </label>
                    </li>
                  );
                })}
              </ol>
              {chosenSteps(formState.mocNhac).length === 0 && <p className="field-error" role="alert">Chọn ít nhất một mốc nhắc học.</p>}
            </fieldset>
          )}
        </fieldset>

        <fieldset className="fieldset">
          <legend>Thông báo trên trình duyệt</legend>
          <p className="field-hint">
            {permission === 'granted' && 'Đã bật. Lời nhắc hiện ở góc màn hình kể cả khi bạn đang ở tab khác (trang cần đang mở).'}
            {permission === 'denied' && 'Trình duyệt đang chặn thông báo. Mở biểu tượng ổ khóa cạnh thanh địa chỉ để cho phép lại.'}
            {permission === 'default' && 'Bật để nhận lời nhắc nổi ở góc màn hình khi bạn đang làm việc khác.'}
            {permission === 'unsupported' && 'Trình duyệt này không hỗ trợ thông báo.'}
          </p>
          {permission === 'default' && (
            <button type="button" className="btn btn-secondary" onClick={askPermission}><Icon name="bell" />Bật thông báo trình duyệt</button>
          )}
          <PushToggle />
        </fieldset>

        <div className="settings-foot cta-dock">
          <button type="submit" className="btn btn-primary btn-lg" id="save" disabled={updateMutation.isPending || !settings}>
            {updateMutation.isPending ? 'Đang lưu...' : 'Lưu cài đặt'}
          </button>
          <span className="saved-at" id="saved-at" aria-live="polite">{successMsg}</span>
        </div>
      </form>
    </>
  );
}
