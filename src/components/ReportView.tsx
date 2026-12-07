"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { useProject } from "@/lib/store";
import { RATING_RULES, STATUS_LABEL, projectSummary, today } from "@/lib/scoring";
import { Loading, PageTitle, RatingBadge, SeverityBadge, StatusPill } from "./ui";
import { ReportButtons } from "./Downloads";

export function ReportView({ id }: { id: string }) {
  const project = useProject(id);
  if (project === undefined) return <Loading />;
  if (project === null) return <p>Project not found.</p>;
  const s = projectSummary(project);
  const missingOwner = s.findings.filter((f) => !f.result.owner || !f.result.due || !f.result.recommendation).length;
  const missingEvidence = s.findings.filter((f) => !f.result.evidence).length;

  return (
    <div>
      <div className="mb-2 text-sm text-slate-500">
        <Link href="/" className="hover:text-indigo-700">Dashboard</Link> /{" "}
        <Link href={`/projects/${id}`} className="hover:text-indigo-700">{project.name}</Link> / Report
      </div>
      <PageTitle title="Quality Review Report" subtitle="Preview below. Download the Word report for editing and sharing, the PDF for sign-off, and the deck for the stakeholder readout." />

      <div className="card no-print mb-6 p-4">
        <ReportButtons project={project} />
        {(s.completion < 100 || missingOwner > 0 || missingEvidence > 0) && (
          <div className="mt-3 space-y-1 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            <div className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4" /> Before you send this report (Quality Documentation checks)</div>
            {s.completion < 100 && <div>• Review is {s.completion}% complete: {s.totalChecks - s.answered} checks not yet answered.</div>}
            {missingEvidence > 0 && <div>• {missingEvidence} finding(s) have no evidence reference (QD-03).</div>}
            {missingOwner > 0 && <div>• {missingOwner} finding(s) are missing a recommendation, owner or due date (QD-04).</div>}
          </div>
        )}
      </div>

      <div className="card space-y-8 p-6 md:p-8">
        <section>
          <h2 className="text-2xl font-bold text-indigo-700">Agentic AI Quality Review Report</h2>
          <div className="text-lg font-semibold">{project.name}</div>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 text-sm md:grid-cols-4">
            {[["Client", project.client], ["Type", project.projectType], ["Delivery owner", project.owner], ["Reviewer", project.reviewer], ["Report date", today()], ["Due", project.dueDate]].map(([k, v]) => (
              <div key={k}><dt className="text-xs text-slate-500">{k}</dt><dd className="font-medium">{v || "—"}</dd></div>
            ))}
          </dl>
        </section>

        <section>
          <h3 className="h-section">1. Executive summary</h3>
          <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-50 p-4">
            <RatingBadge rating={s.rating} size="lg" />
            <div className="text-2xl font-bold">{s.score === null ? "—" : `${s.score}%`}</div>
            <div className="font-semibold text-slate-800">{s.recommendation}</div>
          </div>
          <p className="mt-3 text-sm text-slate-700">
            {s.stats.length} phases · {s.totalChecks} checks · {s.completion}% complete. Findings: <b className="text-red-600">{s.counts.critical} critical</b>, <b className="text-amber-700">{s.counts.major} major</b>, {s.counts.minor} minor.
          </p>
        </section>

        <section>
          <h3 className="h-section">2. Scorecard</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-indigo-600 text-left text-xs text-white">
                <tr>{["#", "Phase", "Done", "Pass", "Partial", "Fail", "N/A", "Score", "Rating"].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {s.stats.map((x) => (
                  <tr key={x.phase.id}>
                    <td className="px-3 py-2">{x.phase.num}</td>
                    <td className="px-3 py-2 font-medium"><Link href={`/projects/${id}/${x.phase.id}`} className="hover:text-indigo-700">{x.phase.title}</Link></td>
                    <td className="px-3 py-2">{x.completion}%</td>
                    <td className="px-3 py-2">{x.pass}</td>
                    <td className="px-3 py-2">{x.partial}</td>
                    <td className="px-3 py-2">{x.fail}</td>
                    <td className="px-3 py-2">{x.na}</td>
                    <td className="px-3 py-2">{x.score === null ? "—" : `${x.score}%`}</td>
                    <td className="px-3 py-2"><RatingBadge rating={x.rating} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h3 className="h-section">3. Findings & recommendations ({s.findings.length})</h3>
          {s.findings.length === 0 ? <p className="text-sm text-slate-500">No findings recorded.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-100 text-left text-xs text-slate-600">
                  <tr>{["ID", "Severity", "Status", "Finding & evidence", "Recommendation", "Owner", "Due"].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100 align-top">
                  {s.findings.map((f) => (
                    <tr key={f.phase.id + f.item.id}>
                      <td className="px-3 py-2 font-mono text-xs">{f.item.id}</td>
                      <td className="px-3 py-2"><SeverityBadge severity={f.item.severity} /></td>
                      <td className="px-3 py-2"><StatusPill status={f.result.status} label={STATUS_LABEL[f.result.status]} /></td>
                      <td className="px-3 py-2">
                        <div className="text-xs text-slate-500">{f.phase.title}</div>
                        {f.result.note || f.item.check}
                        {f.result.evidence && <div className="text-xs text-slate-500">Evidence: {f.result.evidence}</div>}
                      </td>
                      <td className="px-3 py-2">{f.result.recommendation || <span className="text-amber-700">To be agreed</span>}</td>
                      <td className="px-3 py-2">{f.result.owner || <span className="text-amber-700">TBD</span>}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{f.result.due || <span className="text-amber-700">TBD</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section>
          <h3 className="h-section">4. Rating method</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">{RATING_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
          <p className="mt-3 text-xs text-slate-500">The downloaded Word and PDF reports also include scope, detailed results for every check and a sign-off table.</p>
        </section>
      </div>
    </div>
  );
}
