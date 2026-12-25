"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const memory = new Map<string, string>(); // used when localStorage is blocked

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // changes made in other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** useState that survives reloads. `parse` must accept anything, since visitors can edit storage. */
export function useStoredState<T>(key: string, parse: (value: unknown) => T) {
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null);

  const decode = useCallback(
    (text: string | null) => {
      try {
        return parse(text === null ? undefined : JSON.parse(text));
      } catch {
        return parse(undefined);
      }
    },
    [parse],
  );

  const update = useCallback(
    (change: (previous: T) => T) => {
      const next = JSON.stringify(change(decode(read(key))));
      try {
        localStorage.setItem(key, next);
      } catch {
        memory.set(key, next);
      }
      listeners.forEach((listener) => listener());
    },
    [key, decode],
  );

  return [useMemo(() => decode(raw), [decode, raw]), update] as const;
}
