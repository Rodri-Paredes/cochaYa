import {useCallback, useEffect, useState} from 'react';
import {parsePublicIncidents, type PublicIncident} from '../lib/publicExplorer';

type PublicIncidentsState = {
  items: PublicIncident[];
  loading: boolean;
  error: string;
};

export function usePublicIncidents(enabled = true) {
  const [state, setState] = useState<PublicIncidentsState>({items: [], loading: enabled, error: ''});
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    if (!enabled) {
      setState((current) => ({...current, loading: false}));
      return;
    }

    const controller = new AbortController();
    setState((current) => ({...current, loading: true, error: ''}));
    fetch(`${import.meta.env.VITE_API_URL || '/api'}/incidents/public-map`, {signal: controller.signal})
      .then((response) => {
        if (!response.ok) throw new Error('No se pudieron cargar los reportes. Intenta nuevamente.');
        return response.json();
      })
      .then((payload: unknown) => setState({items: parsePublicIncidents(payload), loading: false, error: ''}))
      .catch((cause: unknown) => {
        if (cause instanceof Error && cause.name !== 'AbortError') {
          setState((current) => ({...current, loading: false, error: cause.message || 'No se pudieron cargar los reportes. Intenta nuevamente.'}));
        }
      });
    return () => controller.abort();
  }, [attempt, enabled]);

  return {...state, retry};
}
