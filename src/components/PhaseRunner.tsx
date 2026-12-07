"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { getPhase } from "@/data/phases";
import { setItemResult, setPhaseNote, useProject } from "@/lib/store";
import { phaseStats, projectPhases } from "@/lib/scoring";
import type { CheckItem, ItemResult, ItemStatus } from "@/lib/types";
import { Loading, PhaseIcon, Progress, RatingBadge, SeverityBadge } from "./ui";
import { PhasePdfButton } from "./Downloads";

const STATUSES: { v: ItemStatus; label: string; on: string }[] = [
  { v: "pass", label: "Pass", on: "bg-green-600 text-white border-green-600" },
  { v: "partial", label: "Partial", on: "bg-amber-500 text-white border-amber-500" },
  { v: "fail", label: "Fail", on: "bg-red-600 text-white border-red-600" },
  { v: "na", label: "N/A", on: "bg-slate-600 text-white border-slate-600" },
];

export function PhaseRunner({ id, phaseId }: { id: string; phaseId: string }) {
  const project = useProject(id);
  const [showGuide, setShowGuide] = useState(false);
  const phase = getPhase(phaseId);
  if (project === undefined) return <Loading />;
  if (project === null || !phase) return <p>Not found. <Link className="text-indigo-600 underline" href="/">Back to dashboard</Link></p>;

  const st = phaseStats(project, phase);
  const inScope = projectPhases(project);
  const idx = inScope.findIndex((p) => p.id === phase.id);
  const prev = inScope[idx - 1];
  const next = inScope[idx + 1];
  const results = project.results[phase.id] ?? {};

  return (
    <div>
      <div className="mb-2 text-sm text-slate-500">
        <Link href="/" className="hover:text-indigo-700">Dashboard</Link> /{" "}
        <Link href={`/projects/${id}`} className="hover:text-indigo-700">{project.name}</Link> / Phase {phase.num}
      </div>

      <div className="card sticky top-[61px] z-20 mb-5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <PhaseIcon id={phase.id} />
            </span>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                {phase.num}. {phase.title}
              </h1>
              <p className="text-sm text-slate-600">{phase.short}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <RatingBadge rating={st.rating} size="lg" />
            <span className="text-sm font-semibold text-slate-700">{st.score === null ? "—" : `${st.score}%`}</span>
            <PhasePdfButton phaseId={phase.id} project={project} label="This phase (PDF)" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <Progress value={st.completion} />
          <span className="shrink-0 text-xs text-slate-500">
            {st.answered}/{st.total} · Pass {st.pass} · Partial {st.partial} · Fail {st.fail} · N/A {st.na}
          </span>
        </div>
      </div>

      <div className="card mb-5 overflow-hidden">
        <button onClick={() => setShowGuide((v) => !v)} className="flex w-full items-center justify-between p-4 text-left text-sm font-semibold text-indigo-700 hover:bg-indigo-50/50">
          <span className="flex items-center gap-2"><BookOpen className="h-4 w-4" /> Reviewer guide for this phase: what to ask for, questions, red flags</span>
          {showGuide ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        {showGuide && (
          <div className="grid gap-5 border-t border-slate-100 p-5 text-sm md:grid-cols-2">
            <div className="md:col-span-2">
              <p className="leading-relaxed text-slate-700">{phase.plainEnglish}</p>
              <p className="mt-2 text-xs text-slate-500">Suggested time box: {phase.timebox}</p>
            </div>
            <GuideList title="1. Ask the project team for" items={phase.askFor} />
            <GuideList title="2. Questions to ask in the meeting" items={phase.questionsToAsk} />
            <GuideList title="Red flags: escalate immediately" items={phase.redFlags} tone="red" />
            <div>
              <div className="mb-1 font-semibold text-slate-800">Practise first?</div>
              <Link href={`/learn/${phase.id}#lab`} className="text-indigo-700 underline">Open the hands-on lab for this phase →</Link>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3">
        {phase.checklist.map((item) => (
          <ItemCard key={item.id} item={item} result={results[item.id]} onChange={(patch) => setItemResult(id, phase.id, item.id, patch)} />
        ))}
      </div>

      <div className="card mt-5 p-4">
        <label className="label">Reviewer notes for this phase (goes into the report)</label>
        <textarea className="input min-h-20" value={project.phaseNotes[phase.id] ?? ""} onChange={(e) => setPhaseNote(id, phase.id, e.target.value)} placeholder="Overall observations, meeting attendees, documents reviewed…" />
      </div>

      <div className="mt-6 flex flex-wrap justify-between gap-2">
        {prev ? (
          <Link href={`/projects/${id}/${prev.id}`} className="btn">
            <ArrowLeft className="h-4 w-4" /> {prev.title}
          </Link>
        ) : <span />}
        {next ? (
          <Link href={`/projects/${id}/${next.id}`} className="btn-primary">
            Next: {next.title} <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <Link href={`/projects/${id}/report`} className="btn-primary">
            Finish: view report <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}

function GuideList({ title, items, tone }: { title: string; items: string[]; tone?: "red" }) {
  return (
    <div>
      <div className={`mb-1 font-semibold ${tone === "red" ? "text-red-700" : "text-slate-800"}`}>{title}</div>
      <ul className="list-disc space-y-1 pl-5 text-slate-700">
        {items.map((x) => <li key={x}>{x}</li>)}
      </ul>
    </div>
  );
}

function ItemCard({ item, result, onChange }: { item: CheckItem; result?: ItemResult; onChange: (p: Partial<ItemResult>) => void }) {
  const status = result?.status ?? "";
  const isFinding = status === "fail" || status === "partial";
  const border = status === "pass" ? "border-l-green-500" : status === "partial" ? "border-l-amber-500" : status === "fail" ? "border-l-red-500" : status === "na" ? "border-l-slate-400" : "border-l-slate-200";
  return (
    <div id={item.id} className={`card scroll-mt-48 border-l-4 p-4 ${border}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-slate-500">{item.id}</span>
            <SeverityBadge severity={item.severity} />
          </div>
          <div className="font-medium text-slate-900">{item.check}</div>
        </div>
        <div className="flex shrink-0 gap-1">
          {STATUSES.map((s) => (
            <button
              key={s.v}
              onClick={() => onChange({ status: status === s.v ? "" : s.v })}
              className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition ${status === s.v ? s.on : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-2 grid gap-2 text-sm md:grid-cols-2">
        <div className="rounded-lg bg-slate-50 p-2.5">
          <div className="text-[11px] font-semibold text-slate-500 uppercase">How to verify</div>
          <div className="text-slate-700">{item.how}</div>
        </div>
        <div className="rounded-lg bg-slate-50 p-2.5">
          <div className="text-[11px] font-semibold text-slate-500 uppercase">Evidence to collect</div>
          <div className="text-slate-700">{item.evidence}</div>
        </div>
      </div>
      <div className="mt-3 grid gap-2 md:grid-cols-2">
        <input className="input" placeholder={isFinding ? "What did you observe? (be specific and factual)" : "Notes (optional)"} value={result?.note ?? ""} onChange={(e) => onChange({ note: e.target.value })} />
        <input className="input" placeholder="Evidence reference (doc name, link, screenshot)" value={result?.evidence ?? ""} onChange={(e) => onChange({ evidence: e.target.value })} />
      </div>
      {isFinding && (
        <div className="mt-2 grid gap-2 rounded-lg border border-red-100 bg-red-50/40 p-2.5 md:grid-cols-4">
          <input className="input md:col-span-2" placeholder="Recommendation: what should the team do?" value={result?.recommendation ?? ""} onChange={(e) => onChange({ recommendation: e.target.value })} />
          <input className="input" placeholder="Owner" value={result?.owner ?? ""} onChange={(e) => onChange({ owner: e.target.value })} />
          <input className="input" type="date" title="Target date" value={result?.due ?? ""} onChange={(e) => onChange({ due: e.target.value })} />
        </div>
      )}
    </div>
  );
}
