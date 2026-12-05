import { Button } from './Button';

interface PaginationProps {
  page: number;
  totalPages: number;
  total?: number;
  onChange: (page: number) => void;
  itemLabel?: [singular: string, plural: string];
}

export function Pagination({ page, totalPages, total, onChange, itemLabel = ['item', 'itens'] }: PaginationProps) {
  if (totalPages <= 1 && total === undefined) return null;
  return (
    <nav className="pagination" aria-label="Paginação">
      {total !== undefined && (
        <span className="pagination__total">
          {total} {total === 1 ? itemLabel[0] : itemLabel[1]}
        </span>
      )}
      {totalPages > 1 && (
        <div className="pagination__controls">
          <Button size="sm" icon="chevronLeft" disabled={page <= 1} onClick={() => onChange(page - 1)}>
            Anterior
          </Button>
          <span className="pagination__info" aria-live="polite">
            Página {page} de {totalPages}
          </span>
          <Button size="sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
            Próxima
          </Button>
        </div>
      )}
    </nav>
  );
}
