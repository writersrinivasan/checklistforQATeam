"use client";

import Link from "next/link";
import { PHASES } from "@/data/phases";
import { useLabScores } from "@/lib/labs";
import { PhaseIcon, Progress } from "./ui";

export function LabsList() {
  const scores = useLabScores() ?? {};
  const done = PHASES.filter((p) => scores[p.id] !== undefined).length;
  const avg = done ? Math.round(PHASES.reduce((n, p) => n + (scores[p.id] ?? 0), 0) / done) : 0;
  return (
    <div>
      <div className="card mb-6 flex flex-wrap items-center gap-6 p-5">
        <div>
          <div className="text-xs font-medium text-slate-500">Your training progress</div>
          <div className="text-2xl font-bold">{done} / {PHASES.length} labs</div>
        </div>
        <div className="min-w-48 flex-1"><Progress value={(done / PHASES.length) * 100} /></div>
        <div>
          <div className="text-xs font-medium text-slate-500">Average best score</div>
          <div className="text-2xl font-bold">{done ? `${avg}%` : "—"}</div>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PHASES.map((p) => {
          const sc = scores[p.id];
          return (
            <Link key={p.id} href={`/learn/${p.id}#lab`} className="card group p-4 transition hover:border-indigo-300 hover:shadow">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs text-slate-500">
                  <PhaseIcon id={p.id} className="h-4 w-4 text-indigo-500" /> Phase {p.num} · {p.title}
                </span>
                {sc !== undefined && (
                  <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${sc >= 80 ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>{sc}%</span>
                )}
              </div>
              <div className="font-semibold text-slate-900 group-hover:text-indigo-700">{p.lab.title.replace(/^Lab: /, "")}</div>
              <p className="mt-1 line-clamp-2 text-sm text-slate-600">{p.lab.scenario}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
