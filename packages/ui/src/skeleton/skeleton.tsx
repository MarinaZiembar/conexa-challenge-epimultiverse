import type { HTMLAttributes } from 'react';
import './skeleton.styles.css';

export type SkeletonProps = Omit<HTMLAttributes<HTMLSpanElement>, 'style'> & {
  width?: string | number;
  height?: string | number;
  radius?: string | number;
};

export function Skeleton({
  width = '100%',
  height = '1rem',
  radius,
  className = '',
  ...props
}: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={`ui-skeleton ${className}`.trim()}
      style={{ width, height, borderRadius: radius }}
      {...props}
    />
  );
}
