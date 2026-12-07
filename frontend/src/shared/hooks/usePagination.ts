import { useCallback, useState } from 'react';

export function usePagination(initialPage = 0, initialSize = 20) {
  const [page, setPage] = useState(initialPage);
  const [size, setSizeState] = useState(initialSize);

  const setSize = useCallback((nextSize: number) => {
    setSizeState(nextSize);
    setPage(0);
  }, []);

  return { page, size, setPage, setSize };
}
