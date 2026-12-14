import type { ReactNode } from 'react';
import './badge.styles.css';

export type BadgeStatus = 'alive' | 'dead' | 'unknown';

export type BadgeProps = {
  status?: BadgeStatus;
  children: ReactNode;
  className?: string;
};

const ICONS: Record<BadgeStatus, string> = {
  alive: '●',
  dead: '✕',
  unknown: '?',
};

export function Badge({ status, children, className = '' }: BadgeProps) {
  const variant = status ?? 'neutral';

  return (
    <span className={`ui-badge ui-badge--${variant} ${className}`.trim()}>
      {status && (
        <span className="ui-badge__icon" aria-hidden="true">
          {ICONS[status]}
        </span>
      )}
      {children}
    </span>
  );
}
