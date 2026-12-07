import Link from "next/link";
import { GROUPS, PHASES, TOTAL_CHECKS } from "@/data/phases";
import { PageTitle, PhaseIcon } from "@/components/ui";
import { AllChecklistsButton } from "@/components/Downloads";

export default function LearnPage() {
  return (
    <div>
      <PageTitle
        title="Learn the 18 review phases"
        subtitle={`Each phase explains one part of the AI software lifecycle in plain English, lists what to ask for, gives a checklist (${TOTAL_CHECKS} checks in total) and a hands-on lab.`}
      >
        <AllChecklistsButton primary label="Download full checklist pack (PDF)" />
      </PageTitle>
      {GROUPS.map((g) => (
        <section key={g} className="mb-8">
          <h2 className="mb-3 text-sm font-bold tracking-wide text-indigo-700 uppercase">{g}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PHASES.filter((p) => p.group === g).map((p) => (
              <Link key={p.id} href={`/learn/${p.id}`} className="card group p-4 transition hover:border-indigo-300 hover:shadow">
                <div className="mb-2 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <PhaseIcon id={p.id} />
                  </span>
                  <div>
                    <div className="text-xs text-slate-400">Phase {p.num} · {p.checklist.length} checks · {p.timebox}</div>
                    <div className="font-semibold text-slate-900 group-hover:text-indigo-700">{p.title}</div>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{p.short}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
