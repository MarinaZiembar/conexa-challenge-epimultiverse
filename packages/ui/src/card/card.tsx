import type { HTMLAttributes } from 'react';
import './card.styles.css';

export type CardProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'article' | 'section' | 'li';
  tone?: 'ink' | 'glass' | 'acid';
};

export function Card({ as: Tag = 'div', tone = 'ink', className = '', ...props }: CardProps) {
  return <Tag className={`ui-card ui-card--${tone} ${className}`.trim()} {...props} />;
}
