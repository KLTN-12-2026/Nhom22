'use client';

import { useScrollableTabs } from '@/hooks/useScrollableTabs';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/ui';
import { NavQuota, QuotaMeter } from '@/components/billing/PlanAccess';
import styles from './AiShell.module.css';

export const AI_TOOLS = [
  { href: '/ai-xuong-the', label: 'Xưởng thẻ', hint: 'Đoạn văn thành thẻ nháp', icon: 'decks', feature: 'AI_TAO_THE', group: 'Soạn' },
  { href: '/ai-giai-thich', label: 'Giải thích ngữ cảnh', hint: 'Nghĩa đúng trong câu', icon: 'book', feature: 'AI_GIAI_THICH', group: 'Soạn' },
  { href: '/ai-viet-cau', label: 'Viết câu', hint: 'Đặt câu, nhận bài chấm', icon: 'edit', feature: 'AI_SUA_CAU', group: 'Luyện' },
  { href: '/truyen-hom-nay', label: 'Truyện hôm nay', hint: 'Đọc truyện từ từ đến hạn', icon: 'book', feature: 'AI_GIAI_THICH', group: 'Luyện' },
  { href: '/hoi-thoai-ai', label: 'Hội thoại', hint: 'Nói chuyện với từ đang học', icon: 'message', feature: 'HOI_THOAI', group: 'Luyện' },
  { href: '/on-tap-ca-nhan', label: 'Ôn riêng từ lỗi', hint: 'Ôn lại chỗ hay sai', icon: 'target', feature: 'CA_NHAN_HOA', group: 'Luyện' },
  { href: '/ai-lich-su', label: 'Lịch sử', hint: 'Yêu cầu và hạn mức', icon: 'clock', group: 'Sổ' }
];

const GROUPS = ['Soạn', 'Luyện', 'Sổ'];

export function AiShell({ section = 'Học với AI', title, description, quota, quotaUnit, wide = false, children }) {
  const path = usePathname();
  const tabs = useScrollableTabs(path);
  return (
    <div className={`page ${styles.page}${wide ? ` ${styles.wide}` : ''}`}>
      <nav ref={tabs} className={`${styles.rail} scroll-tabs`} aria-label="Công cụ AI">
        <p className={styles.railTitle}>{section}</p>
        {GROUPS.map(group => (
          <div key={group} className={styles.group}>
            <p className={styles.groupName}>{group}</p>
            {AI_TOOLS.filter(tool => tool.group === group).map(tool => (
              <Link key={tool.href} href={tool.href} className={styles.tool} aria-current={path === tool.href ? 'page' : undefined}>
                <Icon name={tool.icon} />
                <span className={styles.toolText}>
                  <span className={styles.toolName}>{tool.label}</span>
                  <span className={styles.toolHint}>{tool.hint}</span>
                </span>
                {tool.feature && <NavQuota feature={tool.feature} />}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <article className={styles.main} aria-labelledby="page-title">
        <header className={styles.head}>
          <div>
            <h1 id="page-title" className={styles.title}>{title}</h1>
            {description && <p className={styles.lede}>{description}</p>}
          </div>
          {quota && <QuotaMeter feature={quota} unit={quotaUnit} className={styles.quota} />}
        </header>
        {children}
        <p className={styles.foot}>Nội dung do máy soạn, chỉ để tham khảo. Lượt dùng đặt lại lúc 00:00 mỗi ngày.</p>
      </article>
    </div>
  );
}
