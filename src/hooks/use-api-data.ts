import { useState, useEffect, useCallback } from 'react';

type FetchState<T> = {
  data: T;
  loading: boolean;
  error: string | null;
  isLive: boolean;
  refetch: () => void;
};

export function useApiData<T>(
  apiFn: () => Promise<T>,
  fallback: T
): FetchState<T> {
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFn();
      setData(result);
      setIsLive(true);
    } catch {
      setData(fallback);
      setIsLive(false);
    } finally {
      setLoading(false);
    }
  }, [apiFn, fallback]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, isLive, refetch: fetchData };
}
