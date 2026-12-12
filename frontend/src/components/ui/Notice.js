// Khung thông báo dùng chung: info / success / warning / danger.
// Style nằm ở .notice trong styles/mockup-components.css (tự có icon theo loại, hỗ trợ dark mode).
const TONE_CLASS = {
  info: 'notice-info',
  success: 'notice-success',
  warning: 'notice-warning',
  danger: 'notice-danger',
};

export function Notice({ tone = 'info', title, children, className = '', role, as: Tag = 'div', ...rest }) {
  const toneClass = TONE_CLASS[tone] || TONE_CLASS.info;
  // Lỗi cần được đọc ngay (alert); các loại còn lại chỉ cần thông báo lịch sự (status).
  const resolvedRole = role === undefined ? (tone === 'danger' ? 'alert' : 'status') : role || undefined;
  return (
    <Tag className={`notice ${toneClass} ${className}`.trimEnd()} role={resolvedRole} {...rest}>
      {title && <p className="notice-title">{title}</p>}
      {children}
    </Tag>
  );
}
