// Demo projects so trainees can see a filled review and its reports.
import { PHASES, PROJECT_TEMPLATES } from "@/data/phases";
import { addDays } from "./scoring";
import { newId } from "./store";
import type { ItemResult, Project } from "./types";

type Overrides = Record<string, ItemResult>;

function fill(phases: string[], overrides: Overrides, upTo: number): Project["results"] {
  const results: Project["results"] = {};
  PHASES.filter((p) => phases.includes(p.id)).forEach((phase, pi) => {
    if (pi >= upTo) return;
    results[phase.id] = {};
    phase.checklist.forEach((item) => {
      results[phase.id][item.id] = overrides[item.id] ?? { status: "pass", evidence: "Verified in review meeting" };
    });
  });
  return results;
}

export function demoProjects(): Project[] {
  const rag = PROJECT_TEMPLATES[1];
  const lite = PROJECT_TEMPLATES[4];
  const multi = PROJECT_TEMPLATES[2];

  const hr: Project = {
    id: newId(),
    name: "DEMO – HR Policy Assistant",
    client: "Internal – People Team",
    owner: "Anita Rao (Tech Lead)",
    reviewer: "Quality Team – Reviewer A",
    projectType: rag.name,
    priority: "High",
    dueDate: addDays(3),
    createdAt: new Date().toISOString(),
    description: "RAG chatbot answering employee questions from HR policies. Pilot with 500 employees planned next month.",
    phases: rag.phases,
    phaseNotes: { rag: "Retrieval eval exists but outdated policies still indexed.", evals: "Dataset too small for go-live." },
    results: fill(
      rag.phases,
      {
        "PL-03": { status: "partial", note: "Accuracy target defined (90%) but no business KPI.", evidence: "PRD v1.2 §4", recommendation: "Add measurable business KPI, e.g. HR ticket volume −25%.", owner: "Product Owner", due: addDays(14) },
        "PL-06": { status: "fail", note: "No running-cost estimate at 5,000 employees.", evidence: "Cost sheet missing", recommendation: "Prepare cost model: cost per question × expected monthly volume.", owner: "Tech Lead", due: addDays(10) },
        "AR-05": { status: "partial", note: "Retries exist, no fallback model.", evidence: "ADR-004", recommendation: "Add friendly fallback + ticket creation when provider is down.", owner: "Architect", due: addDays(21) },
        "FS-04": { status: "pass", evidence: "evals/ folder present" },
        "FL-06": { status: "fail", note: "langchain and openai not pinned.", evidence: "requirements.txt", recommendation: "Pin all dependency versions and add a lock file.", owner: "Dev team", due: addDays(7) },
        "PR-05": { status: "partial", note: "Evals run manually for some prompt changes only.", evidence: "Prompt change log", recommendation: "Run eval suite automatically on every prompt change.", owner: "ML Engineer", due: addDays(14) },
        "RG-02": { status: "fail", note: "2021 and 2025 leave policies both indexed; bot cited the old one.", evidence: "Test log Q1 screenshot", recommendation: "Implement refresh job that retires superseded documents; re-index.", owner: "Data Engineer", due: addDays(7) },
        "RG-09": { status: "fail", note: "Junior test user retrieved payroll data.", evidence: "Access test #3", recommendation: "Enforce document permissions in retrieval filter before pilot.", owner: "Tech Lead", due: addDays(5) },
        "RG-07": { status: "partial", note: "Sources shown for 3 of 5 answers.", evidence: "Screenshots", recommendation: "Always show citations for policy answers.", owner: "Frontend dev", due: addDays(14) },
        "GR-03": { status: "fail", note: "Red-teaming planned after go-live.", evidence: "Test plan", recommendation: "Complete red-team before pilot; close all critical findings.", owner: "Security", due: addDays(10) },
        "TS-09": { status: "na", note: "Pilot limited to 500 users; load test deferred with approval." },
        "EV-02": { status: "fail", note: "Golden dataset has 30 questions; scope covers 12 policy areas.", evidence: "evals/golden.csv", recommendation: "Expand to 150+ cases covering all policy areas incl. edge cases.", owner: "HR SME + ML Engineer", due: addDays(14) },
        "EV-06": { status: "partial", note: "Judge checked against 10 human ratings only.", evidence: "calibration.xlsx", recommendation: "Calibrate on at least 50 cases; report agreement %.", owner: "ML Engineer", due: addDays(14) },
        "OB-03": { status: "partial", note: "Cost alert exists; no latency or guardrail alerts.", evidence: "Alert config", recommendation: "Add latency, error and guardrail alerts routed to on-call.", owner: "DevOps", due: addDays(10) },
      },
      14,
    ),
  };

  const triage: Project = {
    id: newId(),
    name: "DEMO – Invoice Processing Agents",
    client: "Finance Shared Services",
    owner: "Karthik S (Delivery Lead)",
    reviewer: "Quality Team – Reviewer B",
    projectType: multi.name,
    priority: "Medium",
    dueDate: addDays(9),
    createdAt: new Date().toISOString(),
    description: "Multi-agent workflow: extract invoice → validate vs PO → route for approval → post to ERP via MCP.",
    phases: multi.phases,
    phaseNotes: {},
    results: fill(
      multi.phases,
      {
        "DS-03": { status: "fail", note: "post_to_erp tool runs without approval.", evidence: "Tool catalogue", recommendation: "Require finance approval above ₹50,000.", owner: "Architect", due: addDays(10) },
        "CD-07": { status: "partial", note: "Schema validation only on extraction step.", evidence: "Code walkthrough", recommendation: "Validate all agent outputs.", owner: "Dev team", due: addDays(12) },
      },
      6,
    ),
  };

  const lite1: Project = {
    id: newId(),
    name: "DEMO – Sales Email Copilot (Health Check)",
    client: "Sales Ops",
    owner: "Meera J",
    reviewer: "Quality Team – Reviewer A",
    projectType: lite.name,
    priority: "Low",
    dueDate: addDays(-1),
    createdAt: new Date().toISOString(),
    description: "Quick health check requested before budget renewal.",
    phases: lite.phases,
    phaseNotes: {},
    results: {},
  };

  return [hr, triage, lite1];
}
