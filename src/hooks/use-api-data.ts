import { useState, useEffect, useCallback } from 'react';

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
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFn();
      setData(result);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch data');
      setData(fallback);
    } finally {
      setLoading(false);
    }
  }, [apiFn, fallback]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
