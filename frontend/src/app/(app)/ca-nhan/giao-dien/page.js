'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ErrorState, Icon } from '@/components/ui';
import { SkinMotif } from '@/components/skin/SkinMotif';
import { applySkin, useChooseTheme, useThemes } from '@/hooks/useThemes';
import { formatDay, groupThemes, skinSlug } from '@/lib/skins.mjs';
import { fx } from '@/lib/fx';
import styles from './page.module.css';

const PLAN_LABEL = { FREE: 'Free', PRO: 'Pro', PREMIUM: 'Premium' };

function festivalNote(theme) {
  const event = theme.leHoi;
  if (!event) return null;
  if (event.dangMo) return `Đang mở cho mọi người đến hết ${formatDay(event.denHet)}`;
  return `Mở cho mọi người ${formatDay(event.moTu)} – ${formatDay(event.denHet)}`;
}

function TierTag({ theme }) {
  if (theme.nhom === 'LE_HOI') return <span className={styles.tier} data-tier="PREMIUM">Lễ hội · Premium</span>;
  return <span className={styles.tier} data-tier={theme.goiToiThieu}>{PLAN_LABEL[theme.goiToiThieu] || theme.goiToiThieu}</span>;
}

export default function ThemesPage() {
  const { data, isLoading, error, refetch } = useThemes();
  const choose = useChooseTheme();
  const [trying, setTrying] = useState(null);
  const currentRef = useRef(null);
  useEffect(() => { currentRef.current = data?.giaoDienMa; }, [data?.giaoDienMa]);
  useEffect(() => () => { if (currentRef.current) applySkin(currentRef.current); }, []);

  if (isLoading) return <div className="skeleton"><div className="sk sk-title" /><div className="sk sk-row" /><div className="sk sk-row" /></div>;
  if (error) return <ErrorState description={error.message} onRetry={refetch} />;

  const list = data.danhSach || [];
  const editions = new Map(list.map((theme, index) => [theme.ma, String(index + 1).padStart(2, '0')]));
  const groups = groupThemes(list);
  const premium = data.goiMa === 'PREMIUM';
  const owned = list.filter(theme => theme.duocDung).length;
  const tryingTheme = list.find(theme => theme.ma === trying);

  const tryOn = theme => {
    setTrying(theme.ma);
    applySkin(theme.ma);
    fx.play('correct');
  };
  const stopTrying = () => { setTrying(null); applySkin(data.giaoDienMa); };
  const use = theme => { setTrying(null); choose.mutate(theme.ma, { onSuccess: () => fx.play('complete') }); };

  return (
    <>
      <div className="form-head">
        <div className="form-code"><span>Tài khoản</span><span>Giao diện</span></div>
        <h1 id="page-title">Tủ ấn bản</h1>
        <p>
          Mỗi giao diện là một ấn bản in: giấy, mực và hình in lề riêng. Gói hiện tại: <strong>{PLAN_LABEL[data.goiMa] || data.goiMa}</strong>.{' '}
          {premium ? 'Bạn dùng được tất cả ấn bản, kể cả ấn bản lễ hội quanh năm.' : 'Ấn bản lễ hội tự mở cho mọi người từ 10 ngày trước ngày lễ đến 3 ngày sau.'}
        </p>
      </div>

      <div className={styles.owned} aria-label={`Bạn có ${owned} trên ${list.length} ấn bản`}>
        <span className={styles.meter} aria-hidden="true">{list.map(theme => <i key={theme.ma} data-on={theme.duocDung || undefined} />)}</span>
        <span>Bạn có <strong>{owned} / {list.length}</strong> ấn bản</span>
      </div>

      {choose.error && <div data-form-error>{choose.error.message}</div>}

      {groups.map(group => (
        <section key={group.key} className={styles.group} aria-labelledby={`grp-${group.key}`}>
          <div className={styles.groupHead}>
            <h2 id={`grp-${group.key}`}>{group.label}</h2>
            <span>{group.items.length} ấn bản</span>
          </div>
          <ul className={styles.grid} role="list">
            {group.items.map(theme => {
              const slug = skinSlug(theme.ma);
              const active = data.giaoDienMa === theme.ma;
              const note = festivalNote(theme);
              return (
                <li key={theme.ma} className={styles.card} data-active={active || undefined} data-trying={trying === theme.ma || undefined} data-locked={!theme.duocDung || undefined}>
                  <div className={styles.preview} data-preview={slug} aria-hidden="true">
                    <SkinMotif slug={slug} className={styles.motif} />
                    <span className={styles.no}>Nº {editions.get(theme.ma)}</span>
                    <span className={styles.sheet}>
                      <span className={styles.word}>serendipity</span>
                      <small>sự tình cờ may mắn</small>
                      <span className={styles.pill}>Nhớ</span>
                    </span>
                  </div>
                  <div className={styles.body}>
                    <div className={styles.titleRow}>
                      <h3>{theme.ten}</h3>
                      <TierTag theme={theme} />
                    </div>
                    <p>{theme.moTa}</p>
                    <div className={styles.meta}>
                      <span className={styles.inks} data-preview={slug} aria-hidden="true"><i /><i /><i /></span>
                      {theme.coAmThanh && <span><Icon name="volume" /> Âm thanh</span>}
                      {note && <span><Icon name="calendar" /> {note}</span>}
                    </div>
                    {!theme.duocDung && theme.lyDoKhoa && <p className={styles.lock}><Icon name="lock" /> {theme.lyDoKhoa}</p>}
                    <div className={styles.actions}>
                      {active ? (
                        <span className={styles.current}><Icon name="check" /> Đang dùng</span>
                      ) : theme.duocDung ? (
                        <button type="button" className="btn btn-primary btn-sm" disabled={choose.isPending} onClick={() => use(theme)}>Dùng ấn bản này</button>
                      ) : (
                        <Link className="btn btn-secondary btn-sm" href="/thanh-toan-goi">Nâng cấp {PLAN_LABEL[theme.goiToiThieu]}</Link>
                      )}
                      {!active && trying !== theme.ma && <button type="button" className={`btn btn-sm ${styles.ghost}`} onClick={() => tryOn(theme)}>Xem thử</button>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {tryingTheme && (
        <div className={styles.tryon} role="status">
          <p>
            Đang xem thử <strong>Ấn bản {editions.get(tryingTheme.ma)} · {tryingTheme.ten}</strong>
            <span>{tryingTheme.duocDung ? `Ấn bản này đã có trong gói ${PLAN_LABEL[data.goiMa] || data.goiMa} của bạn.` : `Giữ ấn bản này cho mọi buổi học với gói ${PLAN_LABEL[tryingTheme.goiToiThieu]}${tryingTheme.coAmThanh ? ', kèm âm thanh và hình in lề phản hồi.' : '.'}`}</span>
          </p>
          <button type="button" className={styles.tryonClose} onClick={stopTrying}>Thôi xem thử</button>
          {tryingTheme.duocDung ? (
            <button type="button" className={styles.tryonGo} data-plain disabled={choose.isPending} onClick={() => use(tryingTheme)}>Dùng ấn bản này</button>
          ) : (
            <Link className={styles.tryonGo} href="/thanh-toan-goi">Nâng cấp {PLAN_LABEL[tryingTheme.goiToiThieu]}</Link>
          )}
        </div>
      )}
    </>
  );
}
