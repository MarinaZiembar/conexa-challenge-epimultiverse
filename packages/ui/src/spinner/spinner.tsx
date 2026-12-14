import { VisuallyHidden } from '../visually-hidden';
import './spinner.styles.css';

export type SpinnerProps = {
  label?: string;
  className?: string;
};

export function Spinner({ label = 'Cargando', className = '' }: SpinnerProps) {
  return (
    <span role="status" className={`ui-spinner ${className}`.trim()}>
      <span className="ui-spinner__circle" aria-hidden="true" />
      <VisuallyHidden>{label}</VisuallyHidden>
    </span>
  );
}
