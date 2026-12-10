import { useCallback, useSyncExternalStore } from "react";

// Tiny localStorage-backed store. Values are cached so snapshots stay referentially stable.
const cache = new Map<string, unknown>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function readStored<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  let value = fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw !== null) value = JSON.parse(raw) as T;
  } catch {
    value = fallback;
  }
  cache.set(key, value);
  return value;
}

export function writeStored<T>(key: string, value: T) {
  cache.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable: keep the in-memory value for this session.
  }
  listeners.forEach((listener) => listener());
}

/** Reads a value saved in this browser. `fallback` must be a stable (module-level) reference. */
export function useStored<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(
    subscribe,
    () => readStored(key, fallback),
    () => fallback,
  );
  const update = useCallback(
    (fn: (prev: T) => T) => writeStored(key, fn(readStored(key, fallback))),
    [key, fallback],
  );
  return [value, update] as const;
}

const noop = () => () => {};
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
