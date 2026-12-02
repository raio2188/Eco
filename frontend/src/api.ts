import { useCallback, useEffect, useState } from 'react';
export async function api<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api${path}`, { signal, cache: 'no-store' });
  if (!response.ok) throw new Error('Não foi possível carregar os dados. Verifique se o servidor está disponível.');
  return response.json();
}
export function useApi<T>(path: string) {
  const [state, setState] = useState<{ path: string; data?: T; error?: string }>({ path });
  const [version, setVersion] = useState(0);
  const retry = useCallback(() => setVersion(v => v + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    setState({ path });
    api<T>(path, controller.signal).then(data => setState({ path, data })).catch(error => {
      if (!controller.signal.aborted) setState({ path, error: error.message });
    });
    return () => controller.abort();
  }, [path, version]);
  return { data: state.path === path ? state.data : undefined, error: state.path === path ? state.error : undefined, retry };
}
export const formatDate = (date: string) => date.split('-').reverse().join('/');
