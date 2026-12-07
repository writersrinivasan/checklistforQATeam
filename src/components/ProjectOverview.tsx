"use client";

import Link from "next/link";
import { ArrowRight, FileBarChart, Pencil } from "lucide-react";
import { useProject } from "@/lib/store";
import { daysUntil, projectSummary } from "@/lib/scoring";
import { Loading, PageTitle, PhaseIcon, Progress, RatingBadge, SeverityBadge } from "./ui";
import { AllChecklistsButton } from "./Downloads";
import { EvidenceEmail } from "./EvidenceEmail";

export function ProjectOverview({ id }: { id: string }) {
  const project = useProject(id);
  if (project === undefined) return <Loading />;
  if (project === null)
    return (
      <p className="text-slate-600">
        Project not found in this browser. <Link href="/" className="text-indigo-600 underline">Back to dashboard</Link>
      </p>
    );
  const s = projectSummary(project);
  const days = daysUntil(project.dueDate);
  const next = s.stats.find((x) => x.completion < 100);

  return (
    <div>
      <div className="mb-2 text-sm text-slate-500">
        <Link href="/" className="hover:text-indigo-700">Dashboard</Link> / {project.name}
      </div>
      <PageTitle title={project.name} subtitle={`${project.projectType} · ${project.client || "—"} · Delivery owner: ${project.owner || "—"} · Reviewer: ${project.reviewer || "—"}`}>
        <Link href={`/projects/${id}/edit`} className="btn">
          <Pencil className="h-4 w-4" /> Edit / scope
        </Link>
        <AllChecklistsButton project={project} phaseIds={project.phases} label="Printable checklists" />
        <Link href={`/projects/${id}/report`} className="btn-primary">
          <FileBarChart className="h-4 w-4" /> Report & downloads
        </Link>
      </PageTitle>

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <div className="card p-4">
          <div className="text-xs font-medium text-slate-500">Overall rating</div>
          <div className="mt-2"><RatingBadge rating={s.rating} size="lg" /></div>
          <div className="mt-2 text-xs text-slate-600">{s.recommendation}</div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium text-slate-500">Score</div>
          <div className="mt-1 text-3xl font-bold">{s.score === null ? "—" : `${s.score}%`}</div>
          {s.rating === "Red" && s.score !== null && s.score >= 60 && (
            <div className="mt-1 text-xs text-slate-500">Rated Red because a critical check failed, even though most checks pass.</div>
          )}
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium text-slate-500">Completion</div>
          <div className="mt-1 text-3xl font-bold">{s.completion}%</div>
          <Progress value={s.completion} className="mt-2" />
          <div className="mt-1 text-xs text-slate-500">{s.answered} of {s.totalChecks} checks</div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium text-slate-500">Due</div>
          <div className="mt-1 text-xl font-bold">{project.dueDate}</div>
          <div className={`text-sm ${days < 0 ? "font-semibold text-red-600" : "text-slate-600"}`}>{days < 0 ? `${-days} days overdue` : `${days} days left`} · {project.priority} priority</div>
        </div>
      </div>

      {next && (
        <Link href={`/projects/${id}/${next.phase.id}`} className="card mb-6 flex items-center justify-between gap-3 border-indigo-200 bg-indigo-50/60 p-4 hover:bg-indigo-50">
          <div>
            <div className="text-xs font-semibold text-indigo-700 uppercase">Next step</div>
            <div className="font-semibold text-slate-900">
              {next.answered ? "Continue" : "Start"} phase {next.phase.num}: {next.phase.title}
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-indigo-600" />
        </Link>
      )}

      <EvidenceEmail project={project} />

      <h2 className="h-section">Phases in scope</h2>
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {s.stats.map((st) => (
          <Link key={st.phase.id} href={`/projects/${id}/${st.phase.id}`} className="card group p-4 transition hover:border-indigo-300 hover:shadow">
            <div className="mb-2 flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <PhaseIcon id={st.phase.id} className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs text-slate-400">Phase {st.phase.num}</div>
                  <div className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">{st.phase.title}</div>
                </div>
              </div>
              <RatingBadge rating={st.rating} />
            </div>
            <Progress value={st.completion} />
            <div className="mt-1.5 flex justify-between text-xs text-slate-500">
              <span>{st.answered}/{st.total} checked</span>
              <span>
                {st.fail > 0 && <b className="text-red-600">{st.fail} fail </b>}
                {st.partial > 0 && <span className="text-amber-700">{st.partial} partial </span>}
                {st.score !== null && `· ${st.score}%`}
              </span>
            </div>
          </Link>
        ))}
      </div>

      <h2 className="h-section">Open findings ({s.findings.length})</h2>
      <div className="card divide-y divide-slate-100">
        {s.findings.length === 0 && <p className="p-4 text-sm text-slate-500">No findings yet. Items marked Fail or Partial appear here.</p>}
        {s.findings.slice(0, 12).map((f) => (
          <Link key={f.phase.id + f.item.id} href={`/projects/${id}/${f.phase.id}#${f.item.id}`} className="flex flex-wrap items-start gap-3 p-3 text-sm hover:bg-slate-50">
            <SeverityBadge severity={f.item.severity} />
            <span className="w-14 font-mono text-xs text-slate-500">{f.item.id}</span>
            <span className="flex-1">
              <span className="font-medium">{f.result.note || f.item.check}</span>
              <span className="block text-xs text-slate-500">
                {f.phase.title} · {f.result.status === "fail" ? "Fail" : "Partial"} · Owner: {f.result.owner || "TBD"} · Due: {f.result.due || "TBD"}
              </span>
            </span>
          </Link>
        ))}
        {s.findings.length > 12 && (
          <Link href={`/projects/${id}/report`} className="block p-3 text-center text-sm text-indigo-700">
            See all {s.findings.length} findings in the report →
          </Link>
        )}
      </div>
    </div>
  );
}
