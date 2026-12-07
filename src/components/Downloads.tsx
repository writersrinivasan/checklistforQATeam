"use client";

// Buttons that generate files in the browser. Export libraries are loaded
// only on click to keep pages fast.
import { useState } from "react";
import { Download, FileText, FileType, Presentation } from "lucide-react";
import { PHASES, getPhase } from "@/data/phases";
import type { Project } from "@/lib/types";

function useBusy() {
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<void> | void) => {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      console.error(e);
      alert("Sorry, the file could not be created. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}

export function PhasePdfButton({ phaseId, project, label, primary }: { phaseId: string; project?: Project; label?: string; primary?: boolean }) {
  const { busy, run } = useBusy();
  return (
    <button
      className={primary ? "btn-primary" : "btn"}
      disabled={busy}
      onClick={() =>
        run(async () => {
          const { downloadPhaseChecklist } = await import("@/lib/export-pdf");
          downloadPhaseChecklist(getPhase(phaseId)!, project);
        })
      }
    >
      <Download className="h-4 w-4" />
      {busy ? "Preparing…" : label ?? "Checklist PDF"}
    </button>
  );
}

export function AllChecklistsButton({ project, label, phaseIds, primary }: { project?: Project; label?: string; phaseIds?: string[]; primary?: boolean }) {
  const { busy, run } = useBusy();
  return (
    <button
      className={primary ? "btn-primary" : "btn"}
      disabled={busy}
      onClick={() =>
        run(async () => {
          const { downloadAllChecklists } = await import("@/lib/export-pdf");
          const phases = phaseIds ? PHASES.filter((p) => phaseIds.includes(p.id)) : PHASES;
          downloadAllChecklists(phases, project);
        })
      }
    >
      <Download className="h-4 w-4" />
      {busy ? "Preparing…" : label ?? "All checklists (PDF)"}
    </button>
  );
}

export function ReportButtons({ project }: { project: Project }) {
  const { busy, run } = useBusy();
  return (
    <div className="flex flex-wrap gap-2">
      <button
        className="btn-primary"
        disabled={busy}
        onClick={() =>
          run(async () => {
            const { downloadReportDocx } = await import("@/lib/export-docx");
            await downloadReportDocx(project);
          })
        }
      >
        <FileType className="h-4 w-4" /> Word report (.docx)
      </button>
      <button
        className="btn"
        disabled={busy}
        onClick={() =>
          run(async () => {
            const { downloadReportPdf } = await import("@/lib/export-pdf");
            downloadReportPdf(project);
          })
        }
      >
        <FileText className="h-4 w-4" /> PDF report
      </button>
      <button
        className="btn"
        disabled={busy}
        onClick={() =>
          run(async () => {
            const { downloadDeck } = await import("@/lib/export-pptx");
            await downloadDeck(project);
          })
        }
      >
        <Presentation className="h-4 w-4" /> Summary deck (.pptx)
      </button>
      <AllChecklistsButton project={project} phaseIds={project.phases} label="Filled checklists (PDF)" />
    </div>
  );
}

export function PortfolioButton({ projects }: { projects: Project[] }) {
  const { busy, run } = useBusy();
  return (
    <button
      className="btn"
      disabled={busy || !projects.length}
      onClick={() =>
        run(async () => {
          const { downloadPortfolioPdf } = await import("@/lib/export-pdf");
          downloadPortfolioPdf(projects);
        })
      }
    >
      <FileText className="h-4 w-4" /> Portfolio PDF
    </button>
  );
}
