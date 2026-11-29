'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/ui';
import { NavQuota, QuotaMeter } from '@/components/billing/PlanAccess';
import styles from './AiShell.module.css';

export const AI_TOOLS = [
  { href: '/ai-xuong-the', label: 'Xưởng thẻ', icon: 'sparkles', feature: 'AI_TAO_THE' },
  { href: '/ai-giai-thich', label: 'Giải thích ngữ cảnh', icon: 'book', feature: 'AI_GIAI_THICH' },
  { href: '/ai-viet-cau', label: 'Viết câu', icon: 'edit', feature: 'AI_SUA_CAU' },
  { href: '/on-tap-ca-nhan', label: 'Ôn riêng từ lỗi', icon: 'target', feature: 'CA_NHAN_HOA' },
  { href: '/hoi-thoai-ai', label: 'Hội thoại', icon: 'sparkles', feature: 'HOI_THOAI' },
  { href: '/ai-lich-su', label: 'Lịch sử', icon: 'clock' }
];

export function AiShell({ section = 'Học với AI', title, description, quota, wide = false, children }) {
  const path = usePathname();
  return (
    <div className={`page ${styles.page}${wide ? ` ${styles.wide}` : ''}`}>
      <nav className={styles.tools} aria-label="Công cụ AI">
        {AI_TOOLS.map(tool => {
          const active = path === tool.href;
          return (
            <Link key={tool.href} href={tool.href} className={styles.tool} aria-current={active ? 'page' : undefined}>
              <Icon name={tool.icon} />
              <span>{tool.label}</span>
              {tool.feature && <NavQuota feature={tool.feature} />}
            </Link>
          );
        })}
      </nav>
      <article className="sheet" aria-labelledby="page-title">
        <div className="form-head">
          <div className="form-code"><span>{section}</span><span>AI</span></div>
          <h1 id="page-title">{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {quota && <QuotaMeter feature={quota} className={styles.quota} />}
        {children}
        <p className={`small muted ${styles.foot}`}>Phản hồi AI là gợi ý để tham khảo. Lượt dùng đặt lại lúc 00:00 mỗi ngày.</p>
      </article>
    </div>
  );
}
