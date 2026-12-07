import {
  Activity, BookOpen, Building2, ClipboardList, Code, FileCode, FileText, FlaskConical, FolderTree,
  Gauge, Library, PenTool, Plug, Presentation, Rocket, Route, ShieldCheck, Workflow, type LucideIcon,
} from "lucide-react";
import type { ItemStatus, Rating, Severity } from "@/lib/types";

const ICONS: Record<string, LucideIcon> = {
  planning: ClipboardList,
  architecture: Building2,
  design: PenTool,
  "folder-structure": FolderTree,
  "file-structure": FileCode,
  coding: Code,
  "prompt-library": Library,
  rag: BookOpen,
  mcp: Plug,
  orchestration: Workflow,
  guardrails: ShieldCheck,
  testing: FlaskConical,
  evals: Gauge,
  observability: Activity,
  cicd: Rocket,
  "e2e-pipeline": Route,
  "quality-docs": FileText,
  presentation: Presentation,
};

export function PhaseIcon({ id, className = "h-5 w-5" }: { id: string; className?: string }) {
  const Icon = ICONS[id] ?? ClipboardList;
  return <Icon className={className} aria-hidden />;
}

const RATING_CLS: Record<Rating, string> = {
  Green: "bg-green-100 text-green-800 ring-green-600/20",
  Amber: "bg-amber-100 text-amber-800 ring-amber-600/20",
  Red: "bg-red-100 text-red-800 ring-red-600/20",
  "Not started": "bg-slate-100 text-slate-600 ring-slate-500/20",
};
const RATING_DOT: Record<Rating, string> = {
  Green: "bg-green-500",
  Amber: "bg-amber-500",
  Red: "bg-red-500",
  "Not started": "bg-slate-400",
};

export function RatingBadge({ rating, size = "sm" }: { rating: Rating; size?: "sm" | "lg" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-semibold ring-1 ring-inset ${RATING_CLS[rating]} ${
        size === "lg" ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-xs"
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${RATING_DOT[rating]}`} />
      {rating}
    </span>
  );
}

const SEV_CLS: Record<Severity, string> = {
  critical: "bg-red-50 text-red-700 ring-red-600/20",
  major: "bg-amber-50 text-amber-700 ring-amber-600/20",
  minor: "bg-slate-50 text-slate-600 ring-slate-500/20",
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span className={`inline-flex rounded-md px-1.5 py-0.5 text-[11px] font-bold tracking-wide uppercase ring-1 ring-inset ${SEV_CLS[severity]}`}>
      {severity}
    </span>
  );
}

const STATUS_CLS: Record<ItemStatus, string> = {
  pass: "bg-green-100 text-green-800",
  partial: "bg-amber-100 text-amber-800",
  fail: "bg-red-100 text-red-800",
  na: "bg-slate-200 text-slate-700",
  "": "bg-slate-50 text-slate-400",
};

export function StatusPill({ status, label }: { status: ItemStatus; label: string }) {
  return <span className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold ${STATUS_CLS[status]}`}>{label}</span>;
}

export function Progress({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-200 ${className}`}>
      <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function PageTitle({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 max-w-3xl text-sm text-slate-600">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Loading() {
  return <div className="py-20 text-center text-sm text-slate-500">Loading…</div>;
}
