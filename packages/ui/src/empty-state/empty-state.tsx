import type { ReactNode } from 'react';
import './empty-state.styles.css';

export type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  className?: string;
};

export function EmptyState({
  title,
  description,
  icon,
  action,
  headingLevel = 3,
  className = '',
}: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <div className={`ui-empty-state ${className}`.trim()}>
      {icon && (
        <div className="ui-empty-state__icon" aria-hidden="true">
          {icon}
        </div>
      )}
      <Heading className="ui-empty-state__title">{title}</Heading>
      {description && <p className="ui-empty-state__description">{description}</p>}
      {action && <div className="ui-empty-state__action">{action}</div>}
    </div>
  );
}
