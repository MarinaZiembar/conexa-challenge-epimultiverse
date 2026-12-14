import { Button, VisuallyHidden } from '@epimultiverse/ui';
import './pagination.styles.css';

export type PaginationProps = {
  page: number;
  totalPages: number;
  label: string;
  isFetching?: boolean;
  onPageChange: (page: number) => void;
};

export function Pagination({
  page,
  totalPages,
  label,
  isFetching = false,
  onPageChange,
}: PaginationProps) {
  const status = `Página ${page} de ${totalPages}`;

  return (
    <nav className="pagination" aria-label={label} aria-busy={isFetching}>
      <Button
        variant="ghost"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="Página anterior"
      >
        ‹
      </Button>
      <span className="pagination__status" aria-hidden="true">
        {page} / {totalPages}
      </span>
      <Button
        variant="ghost"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        aria-label="Página siguiente"
      >
        ›
      </Button>
      <VisuallyHidden aria-live="polite">{status}</VisuallyHidden>
    </nav>
  );
}
