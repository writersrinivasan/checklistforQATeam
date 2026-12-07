import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowRight, FileSearch, MessageCircleQuestion, Target } from "lucide-react";
import { PHASES, getPhase } from "@/data/phases";
import { Loading, PageTitle, PhaseIcon, SeverityBadge } from "@/components/ui";
import { PhasePdfButton } from "@/components/Downloads";
import { Lab } from "@/components/Lab";

export function generateStaticParams() {
  return PHASES.map((p) => ({ phaseId: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ phaseId: string }> }) {
  const { phaseId } = await params;
  return { title: `${getPhase(phaseId)?.title ?? "Phase"} · Agentic AI Quality Review` };
}

function Block({ icon: Icon, title, items, tone }: { icon: React.ElementType; title: string; items: string[]; tone?: string }) {
  return (
    <div className="card p-5">
      <h3 className={`mb-2 flex items-center gap-2 font-semibold ${tone ?? "text-slate-900"}`}>
        <Icon className="h-4 w-4" /> {title}
      </h3>
      <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
        {items.map((x) => <li key={x}>{x}</li>)}
      </ul>
    </div>
  );
}

export default function PhaseLearnPage({ params }: { params: Promise<{ phaseId: string }> }) {
  return (
    <Suspense fallback={<Loading />}>
      <PhaseLearnContent params={params} />
    </Suspense>
  );
}

async function PhaseLearnContent({ params }: { params: Promise<{ phaseId: string }> }) {
  const { phaseId } = await params;
  const phase = getPhase(phaseId);
  if (!phase) notFound();
  const i = PHASES.findIndex((p) => p.id === phase.id);
  const prev = PHASES[i - 1];
  const next = PHASES[i + 1];

  return (
    <div>
      <div className="mb-2 text-sm text-slate-500">
        <Link href="/learn" className="hover:text-indigo-700">Learn</Link> / Phase {phase.num}
      </div>
      <PageTitle title={`${phase.num}. ${phase.title}`} subtitle={phase.short}>
        <PhasePdfButton phaseId={phase.id} primary label="Download blank checklist (PDF)" />
        <a href="#lab" className="btn">Go to hands-on lab</a>
      </PageTitle>

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-700">
            <PhaseIcon id={phase.id} className="h-4 w-4" /> In plain English
          </div>
          <p className="leading-relaxed text-slate-700">{phase.plainEnglish}</p>
          <p className="mt-3 text-xs text-slate-500">Group: {phase.group} · Suggested time box per project: {phase.timebox}</p>
        </div>
        <Block icon={Target} title="Why it matters" items={phase.whyItMatters} />
      </div>

      <div className="mb-8 grid gap-4 lg:grid-cols-3">
        <Block icon={FileSearch} title="Ask the project team for" items={phase.askFor} />
        <Block icon={MessageCircleQuestion} title="Questions to ask" items={phase.questionsToAsk} />
        <Block icon={AlertTriangle} title="Red flags" items={phase.redFlags} tone="text-red-700" />
      </div>

      <h2 className="h-section">Checklist ({phase.checklist.length} checks)</h2>
      <div className="card mb-10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Check</th>
              <th className="px-4 py-3">How to verify</th>
              <th className="px-4 py-3">Evidence</th>
              <th className="px-4 py-3">Severity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 align-top">
            {phase.checklist.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-mono text-xs font-semibold">{c.id}</td>
                <td className="px-4 py-3 font-medium text-slate-900">{c.check}</td>
                <td className="px-4 py-3 text-slate-600">{c.how}</td>
                <td className="px-4 py-3 text-slate-600">{c.evidence}</td>
                <td className="px-4 py-3"><SeverityBadge severity={c.severity} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div id="lab" className="scroll-mt-20">
        <Lab phaseId={phase.id} lab={phase.lab} />
      </div>

      <div className="mt-8 flex justify-between gap-2">
        {prev ? <Link href={`/learn/${prev.id}`} className="btn"><ArrowLeft className="h-4 w-4" /> {prev.title}</Link> : <span />}
        {next && <Link href={`/learn/${next.id}`} className="btn-primary">{next.title} <ArrowRight className="h-4 w-4" /></Link>}
      </div>
    </div>
  );
}
