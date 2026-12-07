"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GROUPS, PHASES, PROJECT_TEMPLATES } from "@/data/phases";
import { newId, saveProject, useProject, useProjects } from "@/lib/store";
import { addDays } from "@/lib/scoring";
import type { Priority, Project } from "@/lib/types";
import { Loading, PageTitle, PhaseIcon } from "./ui";

function blank(): Project {
  return {
    id: newId(),
    name: "",
    client: "",
    owner: "",
    reviewer: "",
    projectType: PROJECT_TEMPLATES[0].name,
    priority: "Medium",
    dueDate: addDays(7),
    createdAt: new Date().toISOString(),
    description: "",
    phases: PROJECT_TEMPLATES[0].phases,
    results: {},
    phaseNotes: {},
  };
}

export function NewProjectPage() {
  const [tab, setTab] = useState<"single" | "bulk">("single");
  const ready = useProjects() !== null; // dates/ids are created in the browser only
  if (!ready) return <Loading />;
  return (
    <div>
      <PageTitle
        title="New quality review"
        subtitle="Add one project, or paste a list when several review requests arrive at the same time."
      />
      <div className="mb-5 inline-flex rounded-lg border border-slate-200 bg-white p-1">
        {(["single", "bulk"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-md px-4 py-1.5 text-sm font-medium ${tab === t ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
          >
            {t === "single" ? "One project" : "Many projects at once"}
          </button>
        ))}
      </div>
      {tab === "single" ? <ProjectForm initial={blank()} /> : <BulkIntake />}
    </div>
  );
}

export function EditProjectPage({ id }: { id: string }) {
  const project = useProject(id);
  if (project === undefined) return <Loading />;
  if (project === null) return <p>Project not found.</p>;
  return (
    <div>
      <PageTitle title={`Edit: ${project.name}`} subtitle="Changing the scope keeps answers already given for phases that stay in scope." />
      <ProjectForm initial={project} editing />
    </div>
  );
}

function ProjectForm({ initial, editing }: { initial: Project; editing?: boolean }) {
  const router = useRouter();
  const [p, setP] = useState<Project>(initial);
  const set = <K extends keyof Project>(k: K, v: Project[K]) => setP((x) => ({ ...x, [k]: v }));

  const pickTemplate = (name: string) => {
    const t = PROJECT_TEMPLATES.find((x) => x.name === name);
    setP((x) => ({ ...x, projectType: name, phases: t ? t.phases : x.phases }));
  };
  const togglePhase = (id: string) =>
    setP((x) => ({ ...x, phases: x.phases.includes(id) ? x.phases.filter((y) => y !== id) : [...x.phases, id] }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!p.name.trim() || !p.phases.length) return;
    saveProject({ ...p, name: p.name.trim() });
    router.push(`/projects/${p.id}`);
  };

  const template = PROJECT_TEMPLATES.find((t) => t.name === p.projectType);

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-5">
      <div className="card space-y-4 p-5 lg:col-span-2">
        <div>
          <label className="label">Project name *</label>
          <input className="input" required value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Claims Buddy Agent" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Client / business unit</label>
            <input className="input" value={p.client} onChange={(e) => set("client", e.target.value)} />
          </div>
          <div>
            <label className="label">Delivery owner / tech lead</label>
            <input className="input" value={p.owner} onChange={(e) => set("owner", e.target.value)} />
          </div>
          <div>
            <label className="label">Quality reviewer</label>
            <input className="input" value={p.reviewer} onChange={(e) => set("reviewer", e.target.value)} placeholder="Your name" />
          </div>
          <div>
            <label className="label">Priority</label>
            <select className="input" value={p.priority} onChange={(e) => set("priority", e.target.value as Priority)}>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className="label">Review due date</label>
            <input className="input" type="date" value={p.dueDate} onChange={(e) => set("dueDate", e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">What does the AI system do?</label>
          <textarea className="input min-h-24" value={p.description} onChange={(e) => set("description", e.target.value)} placeholder="One or two sentences: users, purpose, stage (pilot / production)…" />
        </div>
        <button type="submit" className="btn-primary w-full" disabled={!p.name.trim() || !p.phases.length}>
          {editing ? "Save changes" : "Create review & start"}
        </button>
      </div>

      <div className="card p-5 lg:col-span-3">
        <label className="label">Project type (template)</label>
        <div className="mb-4 grid gap-2 sm:grid-cols-2">
          {PROJECT_TEMPLATES.map((t) => (
            <button
              type="button"
              key={t.name}
              onClick={() => pickTemplate(t.name)}
              className={`rounded-lg border p-3 text-left transition ${p.projectType === t.name ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100" : "border-slate-200 hover:border-slate-300"}`}
            >
              <div className="text-sm font-semibold">{t.name}</div>
              <div className="text-xs text-slate-500">
                {t.description} · {t.phases.length} phases
              </div>
            </button>
          ))}
        </div>
        <div className="mb-2 flex items-center justify-between">
          <label className="label mb-0">Phases in scope ({p.phases.length})</label>
          <span className="text-xs text-slate-500">{template ? "Adjust if needed" : ""}</span>
        </div>
        {GROUPS.map((g) => (
          <div key={g} className="mb-3">
            <div className="mb-1 text-xs font-semibold text-slate-400">{g}</div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {PHASES.filter((ph) => ph.group === g).map((ph) => (
                <label key={ph.id} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-slate-50">
                  <input type="checkbox" checked={p.phases.includes(ph.id)} onChange={() => togglePhase(ph.id)} />
                  <PhaseIcon id={ph.id} className="h-4 w-4 text-indigo-500" />
                  {ph.num}. {ph.title}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </form>
  );
}

const SAMPLE = `Claims Buddy; Insurance Ops; Priya N; Reviewer A; 2026-12-15; Full Agentic AI Product; High
HR Policy Bot; People Team; Anita R; Reviewer B; 2026-12-12; RAG Chatbot / Knowledge Assistant; Medium
Sales Copilot; Sales Ops; Meera J; Reviewer A; 2026-12-20; Quick Health Check (Lite); Low`;

function BulkIntake() {
  const router = useRouter();
  const [text, setText] = useState("");
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const parsed = lines.map((line) => {
    const [name, client = "", owner = "", reviewer = "", due = "", type = "", prio = ""] = line.split(/[;\t]/).map((s) => s.trim());
    const t = PROJECT_TEMPLATES.find((x) => x.name.toLowerCase() === type.toLowerCase()) ?? PROJECT_TEMPLATES.find((x) => type && x.name.toLowerCase().startsWith(type.toLowerCase())) ?? PROJECT_TEMPLATES[0];
    const priority = (["High", "Medium", "Low"].find((x) => x.toLowerCase() === prio.toLowerCase()) ?? "Medium") as Priority;
    return { name, client, owner, reviewer, due: /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : addDays(7), t, priority };
  });

  const create = () => {
    parsed.forEach((x) =>
      saveProject({
        ...blank(),
        name: x.name,
        client: x.client,
        owner: x.owner,
        reviewer: x.reviewer,
        dueDate: x.due,
        projectType: x.t.name,
        phases: x.t.phases,
        priority: x.priority,
      }),
    );
    router.push("/");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card p-5">
        <label className="label">Paste one project per line</label>
        <p className="mb-2 text-xs text-slate-500">
          Format: <code>Name; Client; Delivery owner; Reviewer; Due date (YYYY-MM-DD); Template; Priority</code>. You can paste straight from Excel (tab-separated) too.
        </p>
        <textarea className="input min-h-56 font-mono text-xs" value={text} onChange={(e) => setText(e.target.value)} placeholder={SAMPLE} />
        <div className="mt-3 flex gap-2">
          <button className="btn" type="button" onClick={() => setText(SAMPLE)}>
            Fill example
          </button>
          <button className="btn-primary" type="button" disabled={!parsed.length} onClick={create}>
            Create {parsed.length || ""} review{parsed.length === 1 ? "" : "s"}
          </button>
        </div>
      </div>
      <div className="card p-5">
        <div className="label">Preview</div>
        {parsed.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing to preview yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-slate-500">
              <tr>
                <th className="py-1">Project</th>
                <th>Reviewer</th>
                <th>Due</th>
                <th>Template</th>
                <th>Prio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {parsed.map((x, i) => (
                <tr key={i}>
                  <td className="py-1.5 font-medium">{x.name}</td>
                  <td>{x.reviewer}</td>
                  <td>{x.due}</td>
                  <td className="text-xs">{x.t.name}</td>
                  <td>{x.priority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
