"use client";

// Tracks each trainee's best score per hands-on lab (browser-local).
import { useSyncExternalStore } from "react";

const KEY = "aqr.labs.v1";
const listeners = new Set<() => void>();
let raw: string | null | undefined;
let val: Record<string, number> = {};

function read() {
  const r = window.localStorage.getItem(KEY);
  if (r !== raw) {
    raw = r;
    try {
      val = r ? JSON.parse(r) : {};
    } catch {
      val = {};
    }
  }
  return val;
}

export function useLabScores(): Record<string, number> | null {
  return useSyncExternalStore<Record<string, number> | null>(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => null,
  );
}

export function recordLabScore(phaseId: string, pct: number) {
  const cur = read();
  if ((cur[phaseId] ?? -1) >= pct) return;
  window.localStorage.setItem(KEY, JSON.stringify({ ...cur, [phaseId]: pct }));
  listeners.forEach((l) => l());
}
