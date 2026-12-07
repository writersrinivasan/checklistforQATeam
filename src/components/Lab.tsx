"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import type { HandsOnLab } from "@/lib/types";
import { recordLabScore } from "@/lib/labs";

export function Lab({ phaseId, lab }: { phaseId: string; lab: HandsOnLab }) {
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [checked, setChecked] = useState(false);

  const toggle = (i: number) => {
    if (checked) return;
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  };

  const correct = lab.candidates.filter((c, i) => picked.has(i) === c.isIssue).length;
  const pct = Math.round((correct / lab.candidates.length) * 100);

  const check = () => {
    setChecked(true);
    recordLabScore(phaseId, pct);
  };

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-slate-100 bg-indigo-50/60 p-5">
        <div className="text-xs font-semibold text-indigo-700 uppercase">Hands-on practice</div>
        <h3 className="text-lg font-bold text-slate-900">{lab.title}</h3>
        <p className="mt-1 text-sm text-slate-700">{lab.scenario}</p>
      </div>
      <div className="grid gap-6 p-5 lg:grid-cols-2">
        <div>
          <div className="mb-2 text-sm font-semibold text-slate-800">📄 {lab.artifactTitle}</div>
          <pre className="max-h-[480px] overflow-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-slate-100">{lab.artifact}</pre>
          <div className="mt-4 text-sm font-semibold text-slate-800">Steps</div>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm text-slate-700">
            {lab.steps.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </div>
        <div>
          <div className="mb-2 text-sm font-semibold text-slate-800">Which of these are REAL quality issues? Select all that apply.</div>
          <div className="space-y-2">
            {lab.candidates.map((c, i) => {
              const sel = picked.has(i);
              const right = sel === c.isIssue;
              return (
                <div
                  key={i}
                  role="checkbox"
                  aria-checked={sel}
                  tabIndex={0}
                  onClick={() => toggle(i)}
                  onKeyDown={(e) => (e.key === " " || e.key === "Enter") && (e.preventDefault(), toggle(i))}
                  className={`cursor-pointer rounded-lg border p-3 text-sm transition ${
                    checked ? (right ? "border-green-300 bg-green-50" : "border-red-300 bg-red-50") : sel ? "border-indigo-400 bg-indigo-50" : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <input type="checkbox" readOnly checked={sel} className="mt-0.5" tabIndex={-1} />
                    <span className="flex-1">{c.text}</span>
                    {checked && (right ? <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" /> : <XCircle className="h-5 w-5 shrink-0 text-red-600" />)}
                  </div>
                  {checked && (
                    <div className="mt-2 border-t border-black/5 pt-2 text-xs text-slate-700">
                      <b>{c.isIssue ? "Real issue." : "Not an issue."}</b> {c.explain}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center gap-3">
            {!checked ? (
              <button className="btn-primary" onClick={check}>Check my answers</button>
            ) : (
              <>
                <div className={`text-lg font-bold ${pct >= 80 ? "text-green-700" : pct >= 60 ? "text-amber-700" : "text-red-700"}`}>
                  {correct}/{lab.candidates.length} correct ({pct}%)
                </div>
                <button className="btn" onClick={() => { setChecked(false); setPicked(new Set()); }}>
                  <RotateCcw className="h-4 w-4" /> Try again
                </button>
              </>
            )}
          </div>
          {checked && pct < 100 && <p className="mt-2 text-xs text-slate-500">Tip: re-read the checklist IDs mentioned in the explanations, then try again.</p>}
        </div>
      </div>
    </div>
  );
}
