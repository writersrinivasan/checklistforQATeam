// Core data model for the Agentic AI Quality Review app.

export type Severity = "critical" | "major" | "minor";

/** One line in a checklist. Written for non-technical reviewers. */
export interface CheckItem {
  id: string;
  /** The question the reviewer must answer (Yes = good). */
  check: string;
  /** Plain-language steps to verify it — no coding needed. */
  how: string;
  /** What proof to collect from the project team. */
  evidence: string;
  /** How bad it is if this check fails. */
  severity: Severity;
}

/** A candidate observation in a hands-on lab: real issue or not? */
export interface LabCandidate {
  text: string;
  isIssue: boolean;
  explain: string;
}

export interface HandsOnLab {
  title: string;
  scenario: string;
  artifactTitle: string;
  /** A realistic sample artifact (doc extract, config, code, log...). */
  artifact: string;
  /** Step-by-step instructions for the learner. */
  steps: string[];
  candidates: LabCandidate[];
}

export type PhaseGroup = "Plan & Design" | "Build" | "Verify & Operate" | "Communicate";

export interface Phase {
  id: string;
  num: number;
  title: string;
  group: PhaseGroup;
  /** One-line summary. */
  short: string;
  /** Plain-English explanation with an everyday analogy. */
  plainEnglish: string;
  whyItMatters: string[];
  /** Artifacts the reviewer should request before starting. */
  askFor: string[];
  /** Questions to ask the engineering team in a review meeting. */
  questionsToAsk: string[];
  redFlags: string[];
  /** Suggested time box per project. */
  timebox: string;
  checklist: CheckItem[];
  lab: HandsOnLab;
}

export type ItemStatus = "pass" | "partial" | "fail" | "na" | "";

export interface ItemResult {
  status: ItemStatus;
  note?: string;
  evidence?: string;
  recommendation?: string;
  /** Who will fix it (for Fail / Partial findings). */
  owner?: string;
  /** Target date yyyy-mm-dd (for Fail / Partial findings). */
  due?: string;
}

export type Priority = "High" | "Medium" | "Low";

export interface Project {
  id: string;
  name: string;
  client: string;
  owner: string; // delivery owner / tech lead
  reviewer: string;
  projectType: string;
  priority: Priority;
  dueDate: string; // yyyy-mm-dd
  createdAt: string; // ISO
  description: string;
  phases: string[]; // phase ids in scope
  results: Record<string, Record<string, ItemResult>>; // phaseId -> itemId -> result
  phaseNotes: Record<string, string>;
  archived?: boolean;
}

export type Rating = "Green" | "Amber" | "Red" | "Not started";
