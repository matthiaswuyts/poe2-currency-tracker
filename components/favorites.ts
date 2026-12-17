"use client";
import { useCallback, useSyncExternalStore } from "react";

const KEY = "poe2-favorites";
const listeners = new Set<() => void>();
let session = "[]"; // Used when the browser blocks storage.

const read = () => {
  try {
    return localStorage.getItem(KEY) ?? session;
  } catch {
    return session;
  }
};
const parse = (text: string): string[] => {
  try {
    const list = JSON.parse(text);
    return Array.isArray(list) ? list.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
};
const subscribe = (f: () => void) => {
  listeners.add(f);
  window.addEventListener("storage", f);
  return () => {
    listeners.delete(f);
    window.removeEventListener("storage", f);
  };
};

/** Favorite item ids, kept in this browser. */
export function useFavorites() {
  const favorites = parse(useSyncExternalStore(subscribe, read, () => "[]"));
  const toggle = useCallback((id: string) => {
    const list = parse(read());
    session = JSON.stringify(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
    try {
      localStorage.setItem(KEY, session);
    } catch {}
    listeners.forEach((f) => f());
  }, []);
  return { favorites, toggle };
}
