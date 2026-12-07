"use client";

import Link from "next/link";
import { useState } from "react";

const QUESTIONS = [
  { q: "Is it used by customers or the public (not only internal staff)?", w: 2 },
  { q: "Can the AI take actions on its own (send, pay, update, delete)?", w: 3 },
  { q: "Does it handle personal, financial, health or confidential data?", w: 2 },
  { q: "Is it going live (or already live) within the next 4 weeks?", w: 2 },
  { q: "Does it make or influence decisions about people (hiring, lending, claims)?", w: 3 },
  { q: "Does it use several agents or external MCP servers/tools?", w: 1 },
];

export function TriageHelper() {
  const [ans, setAns] = useState<boolean[]>(QUESTIONS.map(() => false));
  const score = QUESTIONS.reduce((n, q, i) => n + (ans[i] ? q.w : 0), 0);
  const level = score >= 7 ? "High" : score >= 4 ? "Medium" : "Low";
  const template =
    score >= 7 ? "Full Agentic AI Product (all phases)" : ans[5] ? "Multi-Agent Workflow or MCP / Tool Integration" : score >= 4 ? "RAG Chatbot / Knowledge Assistant (or matching type)" : "Quick Health Check (Lite)";
  return (
    <div className="card p-5">
      <h3 className="h-section">Risk triage helper</h3>
      <p className="mb-3 text-sm text-slate-600">Answer for each new request. It suggests the priority and how deep the review should go.</p>
      <div className="space-y-2">
        {QUESTIONS.map((q, i) => (
          <label key={q.q} className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200 p-2.5 text-sm hover:bg-slate-50">
            <span>{q.q}</span>
            <span className="flex shrink-0 gap-1">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  onClick={() => setAns((a) => a.map((x, j) => (j === i ? v : x)))}
                  className={`rounded-md border px-3 py-1 text-xs font-semibold ${ans[i] === v ? (v ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-500 bg-slate-500 text-white") : "border-slate-300 bg-white text-slate-600"}`}
                >
                  {v ? "Yes" : "No"}
                </button>
              ))}
            </span>
          </label>
        ))}
      </div>
      <div className={`mt-4 rounded-lg p-4 text-sm ${level === "High" ? "bg-red-50 text-red-900" : level === "Medium" ? "bg-amber-50 text-amber-900" : "bg-green-50 text-green-900"}`}>
        <div className="font-bold">Risk score {score}/13 → {level} priority</div>
        <div>Suggested template: <b>{template}</b></div>
        <div className="mt-1 text-xs opacity-80">High: start this week, senior reviewer. Medium: schedule within 2 weeks. Low: Lite check, batch with similar projects.</div>
      </div>
      <Link href="/projects/new" className="btn-primary mt-3">Create the review →</Link>
    </div>
  );
}
