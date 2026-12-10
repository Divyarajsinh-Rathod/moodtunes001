import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

export function useFetch(url, { immediate = true, params = null, skipToast = false } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(immediate && url));
  const [error, setError] = useState(null);

  const serializedParams = params ? JSON.stringify(params) : '';

  const fetchData = useCallback(
    async (overrideUrl) => {
      const targetUrl = overrideUrl || url;
      if (!targetUrl) return null;

      setLoading(true);
      setError(null);
      try {
        const parsedParams = serializedParams ? JSON.parse(serializedParams) : undefined;
        const response = await api.get(targetUrl, {
          params: parsedParams,
          _skipToast: skipToast,
        });
        const payload = response.data?.data ?? response.data;
        setData(payload);
        return payload;
      } catch (err) {
        const msg = err.response?.data?.message || err.message || 'Failed to load data';
        setError(msg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [url, serializedParams, skipToast]
  );

  useEffect(() => {
    if (immediate && url) {
      fetchData();
    }
  }, [immediate, url, fetchData]);

  return { data, setData, loading, error, refetch: fetchData };
}
