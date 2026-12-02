import Link from 'next/link';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { Icon } from '@/components/ui';
import home from '../page.module.css';
import styles from './page.module.css';

export const metadata = {
  title: 'Giới thiệu tác giả',
  description: 'Người làm ra VocabLearning, nơi gửi góp ý và ủng hộ tác giả.',
};

export const dynamic = 'force-dynamic';

const AUTHOR = {
  name: 'Huỳnh Gia Pho',
  initials: 'GP',
  role: 'Sinh viên thực hiện khóa luận tốt nghiệp K28',
  story: 'Mình làm VocabLearning từ chính chuyện học từ vựng của bản thân: học xong vài hôm là quên, ôn thì không biết ôn từ nào trước. Ứng dụng này là cách mình trả lời câu hỏi đó, và mình vẫn dùng nó mỗi ngày.',
  facts: [
    ['Vai trò', 'Phân tích, thiết kế, lập trình'],
    ['Đề tài', 'Hệ thống học từ vựng tiếng Anh'],
    ['Khóa', 'K28 · 2026'],
  ],
  stack: ['Next.js', 'Spring Boot 4', 'Java 21', 'MySQL', 'Redis', 'Docker'],
  links: [],
};

const TEAM = [
  { name: 'Huỳnh Gia Pho', id: '28211152416', badge: 'Tác giả chính' },
  { name: 'Phạm Ngọc Thái', id: '28211106637', role: 'Phát triển giao diện' },
  { name: 'Nguyễn Đình Nhật Quân', id: '28211100097', role: 'Phát triển backend' },
  { name: 'Lê Hữu Thảo', id: '28212241493', role: 'Kiểm thử hệ thống' },
  { name: 'Trần Văn Màu', id: '28212306184', role: 'Tài liệu & dữ liệu' },
];

function initialsOf(name) {
  return name.split(' ').slice(-2).map(part => part[0]).join('').toUpperCase();
}

function findQrImage() {
  try {
    const dir = path.join(process.cwd(), 'public', 'qr');
    const file = readdirSync(dir).filter(name => /\.(png|jpe?g|webp|svg)$/i.test(name)).sort()[0];
    return file ? `/qr/${encodeURIComponent(file)}` : null;
  } catch {
    return null;
  }
}

export default function AboutPage() {
  const feedbackUrl = process.env.NEXT_PUBLIC_FEEDBACK_FORM_URL;
  const showDonate = process.env.NEXT_PUBLIC_SHOW_DONATE !== 'false';
  const qrSrc = showDonate ? findQrImage() : null;

  const routes = [
    feedbackUrl && { icon: 'message', tone: 'primary', title: 'Góp ý, phàn nàn, đề xuất', text: 'Điều gì chưa ổn, tính năng muốn có, bộ từ muốn thêm. Một phút, không cần đăng nhập.', cta: 'Mở biểu mẫu góp ý', href: feedbackUrl, external: true },
    { icon: 'mail', tone: 'edit', title: 'Lỗi gắn với tài khoản', text: 'Thanh toán, mất tiến độ, không đăng nhập được. Phiếu hỗ trợ giúp quản trị viên theo dõi và trả lời bạn.', cta: 'Tạo phiếu hỗ trợ', href: '/phieu-ho-tro' },
  ].filter(Boolean);

  return (
    <>
      <section className={home.hero}>
        <div className={home.wrap}>
          <div className={`sheet ${home.heroSheet}`}>
            <div className={home.sheetTop}><strong>Giới thiệu tác giả</strong><span>VocabLearning · Khóa luận tốt nghiệp K28</span></div>
            <div className={styles.heroGrid}>
              <div className={styles.profile}>
                <div className={styles.authorMain}>
                  <span className={styles.avatar} aria-hidden="true">{AUTHOR.initials}</span>
                  <div>
                    <h1 className={styles.authorName}>{AUTHOR.name}</h1>
                    <p className={styles.authorRole}>{AUTHOR.role}</p>
                  </div>
                </div>
                <blockquote className={styles.story}><p>{AUTHOR.story}</p></blockquote>
                <div className={home.ctaRow}>
                  <a href="#gop-y" className="btn btn-primary btn-lg"><Icon name="message" />Gửi góp ý</a>
                  {showDonate && <a href="#ung-ho" className="btn btn-secondary btn-lg"><Icon name="heart" />Ủng hộ tác giả</a>}
                  {AUTHOR.links.map(link => <a key={link.href} className="btn btn-quiet btn-lg" href={link.href} target="_blank" rel="noopener noreferrer"><Icon name="link" />{link.label}</a>)}
                </div>
              </div>
              <aside className={styles.facts} aria-label="Thông tin tác giả">
                <img className={styles.mascot} src="/mascot.svg" alt="" width={84} height={84} />
                <dl>
                  {AUTHOR.facts.map(([label, value]) => <div key={label} className={styles.factRow}><dt>{label}</dt><dd>{value}</dd></div>)}
                  <div className={styles.factRow}><dt>Công nghệ</dt><dd><ul className={styles.stack} role="list">{AUTHOR.stack.map(item => <li key={item}>{item}</li>)}</ul></dd></div>
                </dl>
              </aside>
            </div>
          </div>
        </div>
      </section>

      <section className={home.section} aria-labelledby="dong-gop">
        <div className={home.wrap}>
          <h2 id="dong-gop">Những người đóng góp</h2>
          <p className={home.intro}>VocabLearning là khóa luận tốt nghiệp K28 do {TEAM.length} sinh viên cùng thực hiện.</p>
          <ul className={styles.team} role="list">
            {TEAM.map((member, index) => <li key={member.id} className={styles.member} data-lead={member.badge ? 'true' : undefined} data-tone={index % 3}>
              <span className={styles.memberAvatar} aria-hidden="true">{initialsOf(member.name)}</span>
              <h3>{member.name}</h3>
              <p className={styles.memberRole}>{member.badge || member.role}</p>
              <p className={styles.memberId}><span>MSSV</span><strong>{member.id}</strong></p>
            </li>)}
          </ul>
        </div>
      </section>

      <section className={home.section} style={{ background: 'var(--field)' }} aria-labelledby="gop-y">
        <div className={home.wrap}>
          <h2 id="gop-y">Gửi góp ý cho mình</h2>
          <p className={home.intro}>Mọi góp ý đều được đọc. Chọn đúng nơi để bạn được trả lời nhanh nhất.</p>
          <ul className={styles.routes} role="list">
            {routes.map(route => <li key={route.title} className={styles.route} data-tone={route.tone}>
              <span className={styles.routeIcon}><Icon name={route.icon} /></span>
              <h3>{route.title}</h3>
              <p>{route.text}</p>
              {route.external
                ? <a className="btn btn-primary" href={route.href} target="_blank" rel="noopener noreferrer">{route.cta}<Icon name="share" /></a>
                : <Link className="btn btn-secondary" href={route.href}>{route.cta}</Link>}
            </li>)}
          </ul>
        </div>
      </section>

      {showDonate && <section className={`${home.section} ${home.close}`} aria-labelledby="ung-ho">
        <div className={`${home.wrap} ${styles.donate}`}>
          <div className={styles.donateText}>
            <h2 id="ung-ho">Mời tác giả một ly cà phê</h2>
            <p>Nếu VocabLearning giúp ích cho bạn, khoản ủng hộ nhỏ là động lực để mình duy trì máy chủ và làm thêm tính năng. Quét mã bằng ứng dụng ngân hàng bất kỳ, số tiền tùy bạn.</p>
            <p className={styles.donateNote}><Icon name="info" />Ủng hộ là tự nguyện và không mở khóa tính năng. Cần thêm tính năng, xem <Link href="/thanh-toan-goi">Gói dịch vụ</Link>.</p>
          </div>
          <figure className={styles.qr}>
            {qrSrc
              ? <img src={qrSrc} alt="Mã QR chuyển khoản ủng hộ tác giả" width={240} height={240} loading="lazy" />
              : <span className={styles.qrEmpty}><Icon name="heart" />Mã QR đang được cập nhật</span>}
            <figcaption>Quét để ủng hộ · cảm ơn bạn</figcaption>
          </figure>
        </div>
      </section>}
    </>
  );
}
