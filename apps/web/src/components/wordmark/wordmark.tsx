import './wordmark.styles.css';

type WordmarkProps = {
  as?: 'h1' | 'p';
  className?: string;
};

export function Wordmark({ as: Tag = 'h1', className = '' }: WordmarkProps) {
  return <Tag className={`wordmark ${className}`.trim()}>Epimultiverse</Tag>;
}
