import { GROUPS, PHASES, PROJECT_TEMPLATES, TOTAL_CHECKS } from "@/data/phases";
import { PageTitle, PhaseIcon } from "@/components/ui";
import { AllChecklistsButton, PhasePdfButton } from "@/components/Downloads";

export default function ChecklistsPage() {
  return (
    <div>
      <PageTitle
        title="PDF checklists"
        subtitle={`Printable checklists for every phase: ${PHASES.length} phases and ${TOTAL_CHECKS} checks. Each PDF includes what to ask for, how to verify each check without coding, tick boxes, red flags, questions to ask and the rating rules. To get a checklist filled with your answers, open the project and use 'Printable checklists'.`}
      >
        <AllChecklistsButton primary label="Download complete pack (all phases)" />
      </PageTitle>

      <h2 className="h-section">Packs by project type</h2>
      <div className="mb-8 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {PROJECT_TEMPLATES.map((t) => (
          <div key={t.name} className="card flex flex-col justify-between gap-3 p-4">
            <div>
              <div className="font-semibold">{t.name}</div>
              <div className="text-sm text-slate-600">{t.description}</div>
              <div className="mt-1 text-xs text-slate-500">{t.phases.length} phases</div>
            </div>
            <AllChecklistsButton phaseIds={t.phases} label="Download pack" />
          </div>
        ))}
      </div>

      <h2 className="h-section">Individual phase checklists</h2>
      {GROUPS.map((g) => (
        <div key={g} className="mb-6">
          <h3 className="mb-2 text-sm font-bold tracking-wide text-indigo-700 uppercase">{g}</h3>
          <div className="card divide-y divide-slate-100">
            {PHASES.filter((p) => p.group === g).map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <PhaseIcon id={p.id} className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="font-medium">{p.num}. {p.title}</div>
                    <div className="text-xs text-slate-500">{p.checklist.length} checks · {p.timebox}</div>
                  </div>
                </div>
                <PhasePdfButton phaseId={p.id} label="Download PDF" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
