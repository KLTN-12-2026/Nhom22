import Link from 'next/link';
import { Button } from './Button';

export function EmptyState({ icon, title, description, action, className = '', role, heading: Heading = 'h3' }) {
  return (
    <div className={`empty-state ${className}`.trimEnd()} role={role}>
      {icon && <div className="empty-state__icon" aria-hidden="true">{icon}</div>}
      <Heading className="empty-state__title">{title}</Heading>
      {description && <p className="empty-state__desc">{description}</p>}
      {action?.href ? (
        <Link className="btn btn-primary" href={action.href}>{action.label}</Link>
      ) : action && (
        <Button variant="primary" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
