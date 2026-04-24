'use client';

import { useState, useCallback } from 'react';
import { ApiError } from '@/lib/api-client';

export interface ApiErrorState {
  error: string | null;
  manejar: (err: unknown) => void;
  limpiar: () => void;
}

export function useApiError(): ApiErrorState {
  const [error, setError] = useState<string | null>(null);
  const manejar = useCallback((err: unknown) => {
    setError(err instanceof ApiError ? err.message : 'Error inesperado.');
  }, []);
  const limpiar = useCallback(() => setError(null), []);
  return { error, manejar, limpiar };
}
