import { PHASES, getPhase } from "@/data/phases";
import type { CheckItem, ItemResult, Phase, Project, Rating, Severity } from "./types";

export interface PhaseStats {
  phase: Phase;
  total: number;
  answered: number;
  pass: number;
  partial: number;
  fail: number;
  na: number;
  completion: number; // 0-100
  score: number | null; // 0-100
  criticalFails: number;
  majorFails: number;
  rating: Rating;
}

export const RATING_RULES = [
  "Score = (Pass + ½ × Partial) ÷ (Pass + Partial + Fail). N/A items are excluded.",
  "RED: any Critical check failed, or score below 60%.",
  "AMBER: any Major check failed, any Critical check only partially met, or score below 80%.",
  "GREEN: none of the above and score of 80% or more.",
  "Overall project rating = the worst phase rating.",
  "Recommendation: Green and complete = GO · Amber = CONDITIONAL GO (fix actions by agreed dates) · Red = NO-GO.",
];

export function phaseStats(project: Project, phase: Phase): PhaseStats {
  const res = project.results[phase.id] ?? {};
  let pass = 0, partial = 0, fail = 0, na = 0, criticalFails = 0, majorFails = 0, criticalPartial = 0;
  for (const item of phase.checklist) {
    const s = res[item.id]?.status ?? "";
    if (s === "pass") pass++;
    else if (s === "partial") {
      partial++;
      if (item.severity === "critical") criticalPartial++;
    } else if (s === "fail") {
      fail++;
      if (item.severity === "critical") criticalFails++;
      if (item.severity === "major") majorFails++;
    } else if (s === "na") na++;
  }
  const total = phase.checklist.length;
  const answered = pass + partial + fail + na;
  const scored = pass + partial + fail;
  const score = scored > 0 ? Math.round(((pass + partial * 0.5) / scored) * 100) : null;
  let rating: Rating = "Not started";
  if (answered > 0) {
    if (criticalFails > 0 || (score !== null && score < 60)) rating = "Red";
    else if (majorFails > 0 || criticalPartial > 0 || (score !== null && score < 80)) rating = "Amber";
    else rating = "Green";
  }
  return {
    phase, total, answered, pass, partial, fail, na,
    completion: Math.round((answered / total) * 100),
    score, criticalFails, majorFails, rating,
  };
}

export function projectPhases(project: Project): Phase[] {
  return PHASES.filter((p) => project.phases.includes(p.id));
}

export interface ProjectSummary {
  stats: PhaseStats[];
  completion: number;
  score: number | null;
  rating: Rating;
  recommendation: string;
  findings: Finding[];
  counts: Record<Severity, number>;
  totalChecks: number;
  answered: number;
}

export interface Finding {
  phase: Phase;
  item: CheckItem;
  result: ItemResult;
}

const SEV_ORDER: Record<Severity, number> = { critical: 0, major: 1, minor: 2 };

export function projectSummary(project: Project): ProjectSummary {
  const stats = projectPhases(project).map((ph) => phaseStats(project, ph));
  const totalChecks = stats.reduce((n, s) => n + s.total, 0);
  const answered = stats.reduce((n, s) => n + s.answered, 0);
  const pass = stats.reduce((n, s) => n + s.pass, 0);
  const partial = stats.reduce((n, s) => n + s.partial, 0);
  const fail = stats.reduce((n, s) => n + s.fail, 0);
  const scored = pass + partial + fail;
  const score = scored ? Math.round(((pass + partial * 0.5) / scored) * 100) : null;
  const started = stats.filter((s) => s.rating !== "Not started");
  let rating: Rating = "Not started";
  if (started.length) {
    if (started.some((s) => s.rating === "Red")) rating = "Red";
    else if (started.some((s) => s.rating === "Amber")) rating = "Amber";
    else rating = "Green";
  }
  const completion = totalChecks ? Math.round((answered / totalChecks) * 100) : 0;

  let recommendation = "Review not started";
  if (rating === "Red") recommendation = "NO-GO — critical issues must be fixed and re-reviewed";
  else if (rating === "Amber") recommendation = "CONDITIONAL GO — proceed only with agreed fixes, owners and dates";
  else if (rating === "Green") recommendation = completion === 100 ? "GO — quality criteria met" : "On track — review in progress";

  const findings: Finding[] = [];
  for (const s of stats) {
    const res = project.results[s.phase.id] ?? {};
    for (const item of s.phase.checklist) {
      const r = res[item.id];
      if (r && (r.status === "fail" || r.status === "partial")) findings.push({ phase: s.phase, item, result: r });
    }
  }
  findings.sort(
    (a, b) =>
      SEV_ORDER[a.item.severity] - SEV_ORDER[b.item.severity] ||
      (a.result.status === "fail" ? 0 : 1) - (b.result.status === "fail" ? 0 : 1) ||
      a.phase.num - b.phase.num,
  );
  const counts: Record<Severity, number> = { critical: 0, major: 0, minor: 0 };
  findings.forEach((f) => counts[f.item.severity]++);

  return { stats, completion, score, rating, recommendation, findings, counts, totalChecks, answered };
}

export const STATUS_LABEL: Record<string, string> = {
  pass: "Pass",
  partial: "Partial",
  fail: "Fail",
  na: "N/A",
  "": "Not checked",
};

export const RATING_HEX: Record<Rating, string> = {
  Green: "16A34A",
  Amber: "D97706",
  Red: "DC2626",
  "Not started": "94A3B8",
};

export function daysUntil(date: string): number {
  const d = new Date(date + "T00:00:00");
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - t.getTime()) / 86400000);
}

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function addDays(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export { getPhase };
