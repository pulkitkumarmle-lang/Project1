import { useCallback, useEffect, useState } from 'react';

export const STORAGE_KEY = 'logicbridge_state_v1';

export function loadPersistedValue<T>(
  key: string,
  fallbackFactory: () => T,
  validator?: (raw: unknown) => raw is T,
): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallbackFactory();
    }
    const rawText = window.localStorage.getItem(key);
    if (!rawText) {
      return fallbackFactory();
    }
    const parsed: unknown = JSON.parse(rawText);
    if (validator && !validator(parsed)) {
      return fallbackFactory();
    }
    return parsed as T;
  } catch {
    return fallbackFactory();
  }
}

export function savePersistedValue<T>(key: string, value: T): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function usePersistentState<T>(
  key: string,
  fallbackFactory: () => T,
  validator?: (raw: unknown) => raw is T,
): [T, React.Dispatch<React.SetStateAction<T>>, () => void] {
  const [state, setState] = useState<T>(() =>
    loadPersistedValue(key, fallbackFactory, validator),
  );

  useEffect(() => {
    savePersistedValue(key, state);
  }, [key, state]);

  const resetState = useCallback(() => {
    const fresh = fallbackFactory();
    savePersistedValue(key, fresh);
    setState(fresh);
  }, [fallbackFactory, key]);

  return [state, setState, resetState];
}
