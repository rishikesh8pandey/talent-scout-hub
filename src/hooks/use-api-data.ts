import { useState, useEffect, useCallback, useRef } from 'react';

type FetchState<T> = {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => void;
};

export function useApiData<T>(
  apiFn: () => Promise<T>,
  fallback: T
): FetchState<T> {
  const fallbackRef = useRef(fallback);
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fallbackRef.current = fallback;
  }, [fallback]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFn();
      setData(result);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch data');
      setData(fallbackRef.current);
    } finally {
      setLoading(false);
    }
  }, [apiFn]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
