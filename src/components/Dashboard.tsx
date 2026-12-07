"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { AlertTriangle, CalendarClock, Download, FolderKanban, Plus, Sparkles, Upload, Users } from "lucide-react";
import { deleteProject, importProjects, saveProject, useProjects } from "@/lib/store";
import { daysUntil, projectSummary, type ProjectSummary } from "@/lib/scoring";
import { demoProjects } from "@/lib/demo";
import type { Project, Rating } from "@/lib/types";
import { Loading, PageTitle, Progress, RatingBadge } from "./ui";
import { PortfolioButton } from "./Downloads";
import { triggerDownload } from "@/lib/export-docx";

type Row = { p: Project; s: ProjectSummary; days: number };
const PRIO: Record<string, number> = { High: 0, Medium: 1, Low: 2 };

function DueChip({ days }: { days: number }) {
  const cls = days < 0 ? "bg-red-100 text-red-700" : days <= 3 ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600";
  const text = days < 0 ? `${-days}d overdue` : days === 0 ? "Due today" : `${days}d left`;
  return <span className={`whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ${cls}`}>{text}</span>;
}

export function Dashboard() {
  const projects = useProjects();
  const [q, setQ] = useState("");
  const [reviewer, setReviewer] = useState("");
  const [rating, setRating] = useState<"" | Rating>("");
  const [sort, setSort] = useState<"focus" | "due" | "progress" | "name">("focus");
  const [showArchived, setShowArchived] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const rows: Row[] = useMemo(
    () => (projects ?? []).map((p) => ({ p, s: projectSummary(p), days: daysUntil(p.dueDate) })),
    [projects],
  );

  if (projects === null) return <Loading />;

  const active = rows.filter((r) => !r.p.archived);
  const reviewers = [...new Set(rows.map((r) => r.p.reviewer).filter(Boolean))].sort();

  const focusScore = (r: Row) =>
    (r.s.completion === 100 ? 1000 : 0) + (r.days < 0 ? -100 : 0) + r.days * 2 + PRIO[r.p.priority] * 5 - (r.s.rating === "Red" ? 3 : 0);

  const filtered = rows
    .filter((r) => (showArchived ? r.p.archived : !r.p.archived))
    .filter((r) => !q || `${r.p.name} ${r.p.client} ${r.p.projectType}`.toLowerCase().includes(q.toLowerCase()))
    .filter((r) => !reviewer || r.p.reviewer === reviewer)
    .filter((r) => !rating || r.s.rating === rating)
    .sort((a, b) =>
      sort === "focus" ? focusScore(a) - focusScore(b)
      : sort === "due" ? a.days - b.days
      : sort === "progress" ? a.s.completion - b.s.completion
      : a.p.name.localeCompare(b.p.name),
    );

  const stats = {
    active: active.length,
    dueSoon: active.filter((r) => r.days >= 0 && r.days <= 3 && r.s.completion < 100).length,
    overdue: active.filter((r) => r.days < 0 && r.s.completion < 100).length,
    red: active.filter((r) => r.s.rating === "Red").length,
    critical: active.reduce((n, r) => n + r.s.counts.critical, 0),
  };

  const focus = [...active].filter((r) => r.s.completion < 100).sort((a, b) => focusScore(a) - focusScore(b)).slice(0, 3);

  const workload = reviewers.map((name) => {
    const mine = active.filter((r) => r.p.reviewer === name);
    return {
      name,
      count: mine.length,
      remaining: mine.reduce((n, r) => n + (r.s.totalChecks - r.s.answered), 0),
      overdue: mine.filter((r) => r.days < 0 && r.s.completion < 100).length,
    };
  });

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify({ app: "agentic-ai-quality-review", version: 1, exportedAt: new Date().toISOString(), projects }, null, 2)], { type: "application/json" });
    triggerDownload(blob, `QR_backup_${new Date().toISOString().slice(0, 10)}.json`);
  };

  const onImport = async (file: File) => {
    try {
      const data = JSON.parse(await file.text());
      const list: Project[] = Array.isArray(data) ? data : data.projects;
      if (!Array.isArray(list) || !list.every((p) => p && p.id && p.name && Array.isArray(p.phases))) throw new Error("bad file");
      const ok = confirm(`Import ${list.length} project(s)?\n\nThey are merged with your current projects. A project with the same ID is replaced by the imported copy.`);
      if (ok) importProjects(list, "merge");
    } catch {
      alert("This file is not a valid Quality Review backup.");
    }
  };

  if (!projects.length)
    return (
      <div>
        <PageTitle title="Welcome to Agentic AI Quality Review" subtitle="A step-by-step workspace for auditing AI projects — no coding knowledge needed." />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["1. Learn", "Read the 18 phases in plain English and practise with hands-on labs.", "/learn"],
            ["2. Create reviews", "Add one or many projects. Pick a template; the right checklists are selected for you.", "/projects/new"],
            ["3. Run & report", "Tick each checklist item with evidence. Download the Word/PDF report and slide deck.", "/playbook"],
          ].map(([t, d, h]) => (
            <Link key={t} href={h} className="card p-5 transition hover:border-indigo-300 hover:shadow">
              <div className="mb-1 font-semibold text-slate-900">{t}</div>
              <p className="text-sm text-slate-600">{d}</p>
            </Link>
          ))}
        </div>
        <div className="card mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <div className="font-semibold">Try it with demo projects</div>
            <p className="text-sm text-slate-600">Loads 3 sample reviews (one partly completed with findings) so you can see the dashboard and reports in action.</p>
          </div>
          <div className="flex gap-2">
            <button className="btn" onClick={() => demoProjects().forEach(saveProject)}>
              <Sparkles className="h-4 w-4" /> Load demo projects
            </button>
            <Link href="/projects/new" className="btn-primary">
              <Plus className="h-4 w-4" /> New review
            </Link>
          </div>
        </div>
      </div>
    );

  return (
    <div>
      <PageTitle title="Review Dashboard" subtitle="All quality reviews in one place. Work top-down through 'Today's focus' when many requests arrive at once.">
        <Link href="/projects/new" className="btn-primary">
          <Plus className="h-4 w-4" /> New review
        </Link>
        <PortfolioButton projects={active.map((r) => r.p)} />
        <button className="btn" onClick={exportBackup} title="Save all projects to a file">
          <Download className="h-4 w-4" /> Export backup
        </button>
        <button className="btn" onClick={() => fileRef.current?.click()} title="Load projects from a backup file">
          <Upload className="h-4 w-4" /> Import
        </button>
        <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files?.[0] && onImport(e.target.files[0])} />
      </PageTitle>

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          { label: "Active reviews", value: stats.active, icon: FolderKanban, cls: "text-indigo-600" },
          { label: "Due in 3 days", value: stats.dueSoon, icon: CalendarClock, cls: "text-amber-600" },
          { label: "Overdue", value: stats.overdue, icon: CalendarClock, cls: "text-red-600" },
          { label: "Projects rated Red", value: stats.red, icon: AlertTriangle, cls: "text-red-600" },
          { label: "Open critical findings", value: stats.critical, icon: AlertTriangle, cls: "text-red-600" },
        ].map((k) => (
          <div key={k.label} className="card p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              {k.label} <k.icon className={`h-4 w-4 ${k.cls}`} />
            </div>
            <div className="mt-1 text-2xl font-bold text-slate-900">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h2 className="h-section">Today&apos;s focus</h2>
          {focus.length === 0 ? (
            <p className="text-sm text-slate-500">All reviews are complete. 🎉</p>
          ) : (
            <ol className="space-y-3">
              {focus.map((r, i) => (
                <li key={r.p.id} className="flex flex-wrap items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">{i + 1}</span>
                  <Link href={`/projects/${r.p.id}`} className="font-medium text-slate-900 hover:text-indigo-700">
                    {r.p.name}
                  </Link>
                  <DueChip days={r.days} />
                  <span className="text-xs text-slate-500">{r.p.priority} priority · {r.s.completion}% done · {r.p.reviewer}</span>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-4 text-xs text-slate-500">Order: overdue first, then nearest due date, then priority, then Red-rated projects.</p>
        </div>
        <div className="card p-5">
          <h2 className="h-section flex items-center gap-2">
            <Users className="h-4 w-4" /> Workload by reviewer
          </h2>
          <ul className="space-y-2 text-sm">
            {workload.map((w) => (
              <li key={w.name} className="flex items-center justify-between gap-2">
                <button className="truncate text-left hover:text-indigo-700" onClick={() => setReviewer(w.name === reviewer ? "" : w.name)}>
                  {w.name}
                </button>
                <span className="shrink-0 text-xs text-slate-500">
                  {w.count} project{w.count === 1 ? "" : "s"} · {w.remaining} checks left{w.overdue ? <b className="text-red-600"> · {w.overdue} overdue</b> : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-4">
          <input className="input max-w-xs" placeholder="Search projects…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input max-w-[200px]" value={reviewer} onChange={(e) => setReviewer(e.target.value)}>
            <option value="">All reviewers</option>
            {reviewers.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <select className="input max-w-[160px]" value={rating} onChange={(e) => setRating(e.target.value as Rating | "")}>
            <option value="">All ratings</option>
            {(["Red", "Amber", "Green", "Not started"] as Rating[]).map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <select className="input max-w-[180px]" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
            <option value="focus">Sort: Focus order</option>
            <option value="due">Sort: Due date</option>
            <option value="progress">Sort: Least progress</option>
            <option value="name">Sort: Name</option>
          </select>
          <label className="ml-auto flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} /> Show archived
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Reviewer</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Due</th>
                <th className="w-40 px-4 py-3">Progress</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Findings</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(({ p, s, days }) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <Link href={`/projects/${p.id}`} className="font-semibold text-slate-900 hover:text-indigo-700">
                      {p.name}
                    </Link>
                    <div className="text-xs text-slate-500">
                      {p.projectType} · {p.client}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{p.reviewer}</td>
                  <td className="px-4 py-3">
                    <span className={p.priority === "High" ? "font-semibold text-red-700" : p.priority === "Medium" ? "text-amber-700" : "text-slate-600"}>{p.priority}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="whitespace-nowrap text-slate-700">{p.dueDate}</div>
                    {s.completion < 100 && <DueChip days={days} />}
                  </td>
                  <td className="px-4 py-3">
                    <Progress value={s.completion} />
                    <div className="mt-1 text-xs text-slate-500">
                      {s.answered}/{s.totalChecks} checks · {s.completion}%
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <RatingBadge rating={s.rating} />
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-semibold text-red-600">{s.counts.critical} crit</span> · <span className="text-amber-700">{s.counts.major} maj</span> · <span className="text-slate-500">{s.counts.minor} min</span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex gap-1">
                      <Link href={`/projects/${p.id}/report`} className="btn px-2 py-1 text-xs">
                        Report
                      </Link>
                      <button className="btn px-2 py-1 text-xs" onClick={() => saveProject({ ...p, archived: !p.archived })}>
                        {p.archived ? "Restore" : "Archive"}
                      </button>
                      <button
                        className="btn-danger px-2 py-1 text-xs"
                        onClick={() => confirm(`Delete "${p.name}" permanently? Consider exporting a backup first.`) && deleteProject(p.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    No projects match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
