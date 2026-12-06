import { TIERS, cardDate, monthYear } from '@/lib/tier.mjs';
import { TierBadgeIcon } from './TierPlate';
import styles from './MembershipSlip.module.css';

const PERKS = [
  { key: 'cards', title: 'Số thẻ', text: ['Tối đa 1.000 thẻ', 'Tối đa 5.000 thẻ', 'Không giới hạn'] },
  { key: 'speech', title: 'Chấm phát âm AI', text: ['Cần gói Pro', 'Đã mở', 'Đã mở'] }
];

export function MembershipSlip({ tier, plan, name, since }) {
  const info = TIERS[tier] || TIERS.free;
  const joined = monthYear(since);
  const until = tier === 'admin' ? 'Không hết hạn' : plan?.hetHanAt ? `Đến ${cardDate(plan.hetHanAt)}` : tier === 'free' ? 'Không giới hạn thời gian' : '';
  const left = plan?.soNgayConLai != null && tier !== 'admin' ? `Còn ${plan.soNgayConLai} ngày` : '';
  const label = `Phiếu thành viên ${info.label} của ${name || 'bạn'}`;

  return <article className={styles.slip} data-tier={tier} aria-label={label}>
    <div className={styles.main}>
      <p className={styles.kind}>Phiếu thành viên</p>
      <p className={styles.name}>{name || 'Thành viên'}</p>
      <dl className={styles.perks}>
        {joined && <div><dt>Tham gia</dt><dd>{joined}</dd></div>}
        {PERKS.map(perk => <div key={perk.key}><dt>{perk.title}</dt><dd>{perk.text[info.rank]}</dd></div>)}
      </dl>
    </div>
    <div className={styles.stub}>
      <span className={styles.stamp}><TierBadgeIcon name={info.icon} />{info.label}</span>
      {until && <p className={styles.until}>{until}{left && <><br />{left}</>}</p>}
    </div>
  </article>;
}
