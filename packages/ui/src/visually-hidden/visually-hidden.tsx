import type { HTMLAttributes } from 'react';
import './visually-hidden.styles.css';

export function VisuallyHidden({ className = '', ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={`ui-visually-hidden ${className}`.trim()} {...props} />;
}
