import { Button } from './Button';

interface PaginationProps {
  page: number;
  size: number;
  total: number;
  onPageChange: (page: number) => void;
  onSizeChange?: (size: number) => void;
}

const pageSizes = [10, 20, 50];

export function Pagination({
  page,
  size,
  total,
  onPageChange,
  onSizeChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / size));
  const visiblePage = Math.min(page + 1, totalPages);
  const start = total === 0 ? 0 : page * size + 1;
  const end = Math.min(total, (page + 1) * size);

  return (
    <nav className="pagination" aria-label="Paginação">
      <p className="pagination__summary">
        {total === 0
          ? 'Nenhum registro'
          : `${start}–${end} de ${total} registro${total === 1 ? '' : 's'}`}
      </p>

      <div className="pagination__controls">
        {onSizeChange ? (
          <label className="pagination__size">
            <span>Por página</span>
            <select
              value={size}
              onChange={(event) => onSizeChange(Number(event.target.value))}
            >
              {pageSizes.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <Button
          variant="secondary"
          size="small"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
        >
          Anterior
        </Button>
        <span className="pagination__page" aria-current="page">
          {visiblePage} / {totalPages}
        </span>
        <Button
          variant="secondary"
          size="small"
          disabled={page + 1 >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Próxima
        </Button>
      </div>
    </nav>
  );
}
