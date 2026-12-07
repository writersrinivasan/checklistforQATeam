"use client";

import { useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, Mail } from "lucide-react";
import { projectPhases } from "@/lib/scoring";
import type { Project } from "@/lib/types";

export function evidenceEmail(project: Project): string {
  const phases = projectPhases(project);
  const lines = [
    `Subject: Quality review – evidence request – ${project.name}`,
    "",
    `Hello ${project.owner || "team"},`,
    "",
    `The Quality team will review "${project.name}" (due ${project.dueDate}). To keep the review short, please share the items below (links are fine). If something does not exist yet, just tell us — that is useful information too.`,
    "",
    ...phases.flatMap((ph) => [`${ph.num}. ${ph.title}`, ...ph.askFor.map((a) => `   - ${a}`), ""]),
    "We will also schedule a review meeting where we may ask you to show some items on screen (dashboards, pipeline runs, traces).",
    "",
    "Thank you,",
    project.reviewer || "Quality Review Team",
  ];
  return lines.join("\n");
}

export function EvidenceEmail({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = evidenceEmail(project);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="card mb-6 overflow-hidden">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between p-4 text-left hover:bg-slate-50">
        <span className="flex items-center gap-2 font-semibold text-slate-900">
          <Mail className="h-4 w-4 text-indigo-600" /> Evidence request email (send on Day 1)
        </span>
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>
      {open && (
        <div className="border-t border-slate-100 p-4">
          <pre className="max-h-80 overflow-auto rounded-lg bg-slate-50 p-3 font-sans text-sm whitespace-pre-wrap text-slate-800">{text}</pre>
          <button className="btn-primary mt-3" onClick={copy}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copied!" : "Copy email text"}
          </button>
        </div>
      )}
    </div>
  );
}
