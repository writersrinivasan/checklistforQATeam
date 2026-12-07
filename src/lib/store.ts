"use client";

// Browser-local storage for projects. No server or login needed:
// data stays on the reviewer's computer. Use Export/Import on the
// dashboard to back up or hand projects to a colleague.

import { useSyncExternalStore } from "react";
import type { ItemResult, Project } from "./types";

const KEY = "aqr.projects.v1";
const listeners = new Set<() => void>();
let cacheRaw: string | null | undefined;
let cacheVal: Project[] = [];

function read(): Project[] {
  const raw = window.localStorage.getItem(KEY);
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    try {
      cacheVal = raw ? (JSON.parse(raw) as Project[]) : [];
    } catch {
      cacheVal = [];
    }
  }
  return cacheVal;
}

function write(projects: Project[]) {
  window.localStorage.setItem(KEY, JSON.stringify(projects));
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: Project[] = [];

/** Returns null during server render / before hydration. */
export function useProjects(): Project[] | null {
  return useSyncExternalStore<Project[] | null>(subscribe, read, () => null);
}

export function useProject(id: string): Project | null | undefined {
  const all = useProjects();
  if (all === null) return undefined; // loading
  return all.find((p) => p.id === id) ?? null;
}

export function getProjects(): Project[] {
  return typeof window === "undefined" ? EMPTY : read();
}

export function saveProject(p: Project) {
  const all = getProjects();
  const i = all.findIndex((x) => x.id === p.id);
  const next = [...all];
  if (i >= 0) next[i] = p;
  else next.unshift(p);
  write(next);
}

export function deleteProject(id: string) {
  write(getProjects().filter((p) => p.id !== id));
}

export function updateProject(id: string, fn: (p: Project) => Project) {
  const p = getProjects().find((x) => x.id === id);
  if (p) saveProject(fn(p));
}

export function setItemResult(projectId: string, phaseId: string, itemId: string, patch: Partial<ItemResult>) {
  updateProject(projectId, (p) => {
    const phase = { ...(p.results[phaseId] ?? {}) };
    phase[itemId] = { ...(phase[itemId] ?? { status: "" }), ...patch };
    return { ...p, results: { ...p.results, [phaseId]: phase } };
  });
}

export function setPhaseNote(projectId: string, phaseId: string, note: string) {
  updateProject(projectId, (p) => ({ ...p, phaseNotes: { ...p.phaseNotes, [phaseId]: note } }));
}

export function importProjects(incoming: Project[], mode: "merge" | "replace") {
  if (mode === "replace") return write(incoming);
  const byId = new Map(getProjects().map((p) => [p.id, p]));
  incoming.forEach((p) => byId.set(p.id, p));
  write([...byId.values()]);
}

export function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}
