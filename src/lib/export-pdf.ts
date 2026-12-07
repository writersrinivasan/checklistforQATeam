// PDF generation (runs in the browser). Uses jsPDF built-in fonts, which
// only cover Latin-1, so text is passed through `t()` to swap symbols.
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { PHASES } from "@/data/phases";
import type { Phase, Project, Rating } from "./types";
import { RATING_HEX, RATING_RULES, STATUS_LABEL, daysUntil, phaseStats, projectSummary, today } from "./scoring";

const BRAND: [number, number, number] = [67, 56, 202]; // indigo-700
const INK: [number, number, number] = [30, 41, 59];
const MUTED: [number, number, number] = [100, 116, 139];

export function t(s: string | undefined | null): string {
  if (!s) return "";
  return s
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—−]/g, "-")
    .replace(/…/g, "...")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/→/g, "->")
    .replace(/←/g, "<-")
    .replace(/[✔✓]/g, "(ok)")
    .replace(/[✗✘]/g, "(x)")
    .replace(/₹/g, "Rs ")
    .replace(/×/g, "x")
    .replace(/½/g, "1/2")
    .replace(/¾/g, "3/4")
    .replace(/[├└]/g, "+")
    .replace(/│/g, "|")
    .replace(/─/g, "-")
    .replace(/[^\x00-\xFF]/g, "");
}

function hexRgb(hex: string): [number, number, number] {
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
}

function lastY(doc: jsPDF): number {
  return (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
}

class Writer {
  y = 0;
  constructor(public doc: jsPDF, public margin = 14) {}
  get w() { return this.doc.internal.pageSize.getWidth(); }
  get h() { return this.doc.internal.pageSize.getHeight(); }
  get cw() { return this.w - this.margin * 2; }

  ensure(space: number) {
    if (this.y + space > this.h - 16) {
      this.doc.addPage();
      this.y = 18;
    }
  }

  band(title: string, subtitle?: string) {
    const d = this.doc;
    d.setFillColor(...BRAND);
    d.rect(0, 0, this.w, subtitle ? 30 : 22, "F");
    d.setTextColor(255, 255, 255);
    d.setFont("helvetica", "bold");
    d.setFontSize(16);
    d.text(t(title), this.margin, 13);
    if (subtitle) {
      d.setFont("helvetica", "normal");
      d.setFontSize(10);
      d.text(t(subtitle), this.margin, 22);
    }
    this.y = subtitle ? 40 : 32;
  }

  h2(text: string) {
    this.ensure(14);
    const d = this.doc;
    d.setTextColor(...BRAND);
    d.setFont("helvetica", "bold");
    d.setFontSize(12.5);
    d.text(t(text), this.margin, this.y);
    d.setDrawColor(...BRAND);
    d.setLineWidth(0.3);
    d.line(this.margin, this.y + 1.5, this.margin + this.cw, this.y + 1.5);
    this.y += 7;
  }

  p(text: string, opts: { size?: number; bold?: boolean; color?: [number, number, number] } = {}) {
    const d = this.doc;
    d.setFont("helvetica", opts.bold ? "bold" : "normal");
    d.setFontSize(opts.size ?? 9.5);
    d.setTextColor(...(opts.color ?? INK));
    const lines = d.splitTextToSize(t(text), this.cw) as string[];
    const lh = (opts.size ?? 9.5) * 0.45;
    for (const line of lines) {
      this.ensure(lh + 1);
      d.text(line, this.margin, this.y);
      this.y += lh;
    }
    this.y += 2;
  }

  bullets(items: string[]) {
    const d = this.doc;
    d.setFont("helvetica", "normal");
    d.setFontSize(9.5);
    d.setTextColor(...INK);
    for (const it of items) {
      const lines = d.splitTextToSize(t(it), this.cw - 6) as string[];
      lines.forEach((line, i) => {
        this.ensure(5);
        if (i === 0) d.text("-", this.margin + 1, this.y);
        d.text(line, this.margin + 6, this.y);
        this.y += 4.3;
      });
    }
    this.y += 2;
  }

  footer(label: string) {
    const d = this.doc;
    const n = d.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      d.setPage(i);
      d.setFont("helvetica", "normal");
      d.setFontSize(7.5);
      d.setTextColor(...MUTED);
      d.text(t(label), this.margin, this.h - 7);
      d.text(`Page ${i} of ${n}`, this.w - this.margin, this.h - 7, { align: "right" });
    }
  }
}

function infoGrid(wr: Writer, pairs: [string, string][]) {
  autoTable(wr.doc, {
    startY: wr.y,
    margin: { left: wr.margin, right: wr.margin },
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 2, textColor: INK },
    columnStyles: { 0: { fontStyle: "bold", fillColor: [238, 242, 255], cellWidth: 38 }, 2: { fontStyle: "bold", fillColor: [238, 242, 255], cellWidth: 38 } },
    body: chunkPairs(pairs),
  });
  wr.y = lastY(wr.doc) + 6;
}

function chunkPairs(pairs: [string, string][]): string[][] {
  const rows: string[][] = [];
  for (let i = 0; i < pairs.length; i += 2) {
    const a = pairs[i], b = pairs[i + 1] ?? ["", ""];
    rows.push([t(a[0]), t(a[1]), t(b[0]), t(b[1])]);
  }
  return rows;
}

/** One phase checklist section. Blank (printable) if no project is given. */
function phaseChecklist(wr: Writer, phase: Phase, project?: Project) {
  const d = wr.doc;
  wr.band(`Phase ${phase.num}: ${phase.title}`, "Agentic AI Quality Review - Checklist");
  const res = project?.results[phase.id] ?? {};
  infoGrid(wr, [
    ["Project", project?.name ?? ""],
    ["Reviewer", project?.reviewer ?? ""],
    ["Review date", project ? today() : ""],
    ["Time box", phase.timebox],
  ]);
  wr.h2("What this phase checks");
  wr.p(phase.short, { bold: true });
  wr.p(phase.plainEnglish);
  wr.h2("Before you start - ask the project team for");
  wr.bullets(phase.askFor);

  wr.h2("Checklist");
  wr.p("Mark each item: P = Pass, Pt = Partial, F = Fail, NA = Not applicable. Write evidence references in Notes.", { size: 8.5, color: MUTED });
  const sevColor: Record<string, [number, number, number]> = { critical: [220, 38, 38], major: [217, 119, 6], minor: [100, 116, 139] };
  autoTable(d, {
    rowPageBreak: "avoid",
    startY: wr.y,
    margin: { left: wr.margin, right: wr.margin },
    theme: "grid",
    headStyles: { fillColor: BRAND, textColor: 255, fontSize: 8.5 },
    styles: { fontSize: 8, cellPadding: 1.8, textColor: INK, valign: "top" },
    columnStyles: {
      0: { cellWidth: 14, fontStyle: "bold" },
      1: { cellWidth: 56 },
      2: { cellWidth: 70 },
      3: { cellWidth: 36 },
      4: { cellWidth: 20 },
      5: { cellWidth: 32 },
      6: { cellWidth: "auto" },
    },
    head: [["ID", "Check", "How to verify (no coding needed)", "Evidence to collect", "Severity", "Result", "Notes / evidence ref."]],
    body: phase.checklist.map((it) => {
      const r = res[it.id];
      const notes = r ? [r.note, r.evidence && `Evidence: ${r.evidence}`, r.recommendation && `Action: ${r.recommendation}`, r.owner && `Owner: ${r.owner}`, r.due && `Due: ${r.due}`].filter(Boolean).join("\n") : "";
      return [it.id, t(it.check), t(it.how), t(it.evidence), it.severity.toUpperCase(), project ? STATUS_LABEL[r?.status ?? ""] : "", t(notes)];
    }),
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 4) {
        data.cell.styles.textColor = sevColor[String(data.cell.raw).toLowerCase()] ?? INK;
        data.cell.styles.fontStyle = "bold";
      }
      if (data.section === "body" && data.column.index === 5 && project) {
        const v = String(data.cell.raw);
        const map: Record<string, [number, number, number]> = { Pass: [220, 252, 231], Partial: [254, 243, 199], Fail: [254, 226, 226] };
        if (map[v]) data.cell.styles.fillColor = map[v];
        data.cell.styles.fontStyle = "bold";
      }
    },
    didDrawCell: (data) => {
      if (!project && data.section === "body" && data.column.index === 5) {
        const labels = ["P", "Pt", "F", "NA"];
        const x0 = data.cell.x + 1.5;
        const y0 = data.cell.y + 2;
        labels.forEach((lab, i) => {
          const x = x0 + i * 7.5;
          d.setDrawColor(...INK);
          d.setLineWidth(0.25);
          d.rect(x, y0, 3, 3);
          d.setFontSize(6.5);
          d.setTextColor(...INK);
          d.text(lab, x + 3.6, y0 + 2.6);
        });
      }
    },
  });
  wr.y = lastY(d) + 8;

  wr.h2("Red flags - stop and escalate if you see these");
  wr.bullets(phase.redFlags);
  wr.h2("Questions to ask in the review meeting");
  wr.bullets(phase.questionsToAsk);

  if (project?.phaseNotes[phase.id]) {
    wr.h2("Reviewer notes");
    wr.p(project.phaseNotes[phase.id]);
  }

  if (project) {
    const s = phaseStats(project, phase);
    wr.h2("Phase result");
    wr.p(`Rating: ${s.rating}   |   Score: ${s.score ?? "-"}%   |   Completion: ${s.completion}%   |   Pass ${s.pass} / Partial ${s.partial} / Fail ${s.fail} / N/A ${s.na}`, { bold: true });
  } else {
    wr.ensure(40);
    wr.h2("Phase summary (fill in)");
    autoTable(d, {
      startY: wr.y,
      margin: { left: wr.margin, right: wr.margin },
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 3, minCellHeight: 9 },
      head: [["Pass", "Partial", "Fail", "N/A", "Critical fails", "Score %", "Rating (R/A/G)", "Reviewer signature"]],
      headStyles: { fillColor: [238, 242, 255], textColor: INK },
      body: [["", "", "", "", "", "", "", ""]],
    });
    wr.y = lastY(d) + 6;
  }
  wr.h2("How to rate");
  wr.bullets(RATING_RULES);
}

function save(doc: jsPDF, name: string) {
  doc.save(name.replace(/[^\w.-]+/g, "_"));
}

export function downloadPhaseChecklist(phase: Phase, project?: Project) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const wr = new Writer(doc);
  phaseChecklist(wr, phase, project);
  wr.footer(`Agentic AI Quality Review | ${phase.title} checklist${project ? " | " + project.name : ""}`);
  save(doc, `Checklist_${String(phase.num).padStart(2, "0")}_${phase.title}${project ? "_" + project.name : ""}.pdf`);
}

export function downloadAllChecklists(phases: Phase[] = PHASES, project?: Project) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const wr = new Writer(doc);
  wr.band("Agentic AI Quality Review - Complete Checklist Pack", project ? project.name : "All phases of the AI SDLC");
  wr.p(`${phases.length} phases, ${phases.reduce((n, p) => n + p.checklist.length, 0)} checks. Generated ${today()}.`, { bold: true });
  wr.h2("Contents");
  autoTable(doc, {
    rowPageBreak: "avoid",
    startY: wr.y,
    margin: { left: wr.margin, right: wr.margin },
    theme: "striped",
    headStyles: { fillColor: BRAND },
    styles: { fontSize: 9 },
    head: [["#", "Phase", "Group", "What it checks", "Checks", "Time box"]],
    body: phases.map((p) => [String(p.num), t(p.title), p.group, t(p.short), String(p.checklist.length), t(p.timebox)]),
  });
  wr.y = lastY(doc) + 6;
  wr.h2("How to rate");
  wr.bullets(RATING_RULES);
  for (const ph of phases) {
    doc.addPage();
    phaseChecklist(wr, ph, project);
  }
  wr.footer(`Agentic AI Quality Review | Checklist pack${project ? " | " + project.name : ""}`);
  save(doc, project ? `Checklists_${project.name}.pdf` : "Agentic_AI_Quality_Checklist_Pack.pdf");
}

function ratingCell(rating: Rating) {
  return { content: rating, styles: { fillColor: hexRgb(RATING_HEX[rating]), textColor: [255, 255, 255] as [number, number, number], fontStyle: "bold" as const } };
}

/** Full review report as PDF. */
export function downloadReportPdf(project: Project) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const wr = new Writer(doc);
  const s = projectSummary(project);
  wr.band("Agentic AI Quality Review Report", project.name);
  infoGrid(wr, [
    ["Project", project.name],
    ["Client / BU", project.client],
    ["Project type", project.projectType],
    ["Delivery owner", project.owner],
    ["Reviewer", project.reviewer],
    ["Report date", today()],
    ["Due date", project.dueDate],
    ["Version", "1.0"],
  ]);

  wr.h2("1. Executive summary");
  const rgb = hexRgb(RATING_HEX[s.rating]);
  wr.ensure(22);
  doc.setFillColor(...rgb);
  doc.roundedRect(wr.margin, wr.y, wr.cw, 18, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(`Overall rating: ${s.rating.toUpperCase()}   |   Score: ${s.score ?? "-"}%   |   Completion: ${s.completion}%`, wr.margin + 4, wr.y + 7.5);
  doc.setFontSize(10);
  doc.text(t(`Recommendation: ${s.recommendation}`), wr.margin + 4, wr.y + 14);
  wr.y += 24;
  wr.p(`Findings: ${s.counts.critical} critical, ${s.counts.major} major, ${s.counts.minor} minor (${s.findings.length} total) across ${s.stats.length} phases and ${s.totalChecks} checks.`);
  if (s.findings.length) {
    wr.p("Top risks:", { bold: true });
    wr.bullets(s.findings.slice(0, 5).map((f) => `[${f.item.severity.toUpperCase()}] ${f.phase.title} - ${f.result.note || f.item.check}`));
  }

  wr.h2("2. Scope & method");
  wr.p(project.description || "-");
  wr.p(`Phases in scope (${s.stats.length}): ${s.stats.map((x) => x.phase.title).join(", ")}.`);
  wr.bullets(RATING_RULES);

  wr.h2("3. Scorecard");
  autoTable(doc, {
    rowPageBreak: "avoid",
    startY: wr.y,
    margin: { left: wr.margin, right: wr.margin },
    theme: "grid",
    headStyles: { fillColor: BRAND },
    styles: { fontSize: 8.5 },
    head: [["#", "Phase", "Checks", "Done", "Pass", "Partial", "Fail", "N/A", "Score", "Rating"]],
    body: s.stats.map((x) => [String(x.phase.num), t(x.phase.title), String(x.total), `${x.completion}%`, String(x.pass), String(x.partial), String(x.fail), String(x.na), x.score === null ? "-" : `${x.score}%`, ratingCell(x.rating)]),
  });
  wr.y = lastY(doc) + 8;

  wr.h2("4. Findings & recommendations");
  if (!s.findings.length) wr.p("No findings recorded.");
  else
    autoTable(doc, {
      rowPageBreak: "avoid",
      startY: wr.y,
      margin: { left: wr.margin, right: wr.margin },
      theme: "grid",
      headStyles: { fillColor: BRAND, fontSize: 8 },
      styles: { fontSize: 7.5, cellPadding: 1.6, valign: "top" },
      columnStyles: { 0: { cellWidth: 15 }, 1: { cellWidth: 19 }, 2: { cellWidth: 14 }, 3: { cellWidth: 52 }, 4: { cellWidth: 50 }, 5: { cellWidth: "auto" } },
      head: [["ID", "Severity", "Status", "Finding", "Recommendation", "Owner / due"]],
      body: s.findings.map((f) => [
        f.item.id,
        f.item.severity.toUpperCase(),
        STATUS_LABEL[f.result.status],
        t(`${f.phase.title}: ${f.result.note || f.item.check}${f.result.evidence ? `\nEvidence: ${f.result.evidence}` : ""}`),
        t(f.result.recommendation || "To be agreed with project team"),
        t(`${f.result.owner || "TBD"}\n${f.result.due || "TBD"}`),
      ]),
      didParseCell: (data) => {
        if (data.section === "body" && data.column.index === 1) {
          const v = String(data.cell.raw);
          data.cell.styles.textColor = v === "CRITICAL" ? [220, 38, 38] : v === "MAJOR" ? [217, 119, 6] : MUTED;
          data.cell.styles.fontStyle = "bold";
        }
      },
    });
  if (s.findings.length) wr.y = lastY(doc) + 8;

  wr.h2("5. Detailed results by phase");
  for (const st of s.stats) {
    wr.ensure(35);
    wr.p(`${st.phase.num}. ${st.phase.title} - ${st.rating} (${st.score ?? "-"}%)`, { bold: true });
    autoTable(doc, {
      rowPageBreak: "avoid",
      startY: wr.y,
      margin: { left: wr.margin, right: wr.margin },
      theme: "striped",
      headStyles: { fillColor: [99, 102, 241], fontSize: 7.5 },
      styles: { fontSize: 7.2, cellPadding: 1.4, valign: "top" },
      columnStyles: { 0: { cellWidth: 14 }, 1: { cellWidth: 90 }, 2: { cellWidth: 20 } },
      head: [["ID", "Check", "Result", "Notes"]],
      body: st.phase.checklist.map((it) => {
        const r = project.results[st.phase.id]?.[it.id];
        return [it.id, t(it.check), STATUS_LABEL[r?.status ?? ""], t([r?.note, r?.evidence && `Evidence: ${r.evidence}`].filter(Boolean).join(" | "))];
      }),
    });
    wr.y = lastY(doc) + 4;
    if (project.phaseNotes[st.phase.id]) wr.p(`Reviewer note: ${project.phaseNotes[st.phase.id]}`, { size: 8.5, color: MUTED });
    wr.y += 3;
  }

  wr.ensure(55);
  wr.h2("6. Sign-off");
  autoTable(doc, {
    rowPageBreak: "avoid",
    startY: wr.y,
    margin: { left: wr.margin, right: wr.margin },
    theme: "grid",
    styles: { fontSize: 9, minCellHeight: 11 },
    headStyles: { fillColor: [238, 242, 255], textColor: INK },
    head: [["Role", "Name", "Signature", "Date"]],
    body: [["Quality Reviewer", t(project.reviewer), "", ""], ["Delivery Owner", t(project.owner), "", ""], ["Quality Head", "", "", ""]],
  });
  wr.footer(`Agentic AI Quality Review Report | ${project.name} | ${today()}`);
  save(doc, `QR_Report_${project.name}_${today()}.pdf`);
}

/** Multi-project portfolio summary for team leads. */
export function downloadPortfolioPdf(projects: Project[]) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const wr = new Writer(doc);
  wr.band("Quality Review Portfolio Status", `${projects.length} projects | generated ${today()}`);
  const rows = projects.map((p) => {
    const s = projectSummary(p);
    const d = daysUntil(p.dueDate);
    return [
      t(p.name), t(p.projectType), t(p.reviewer), p.priority,
      `${p.dueDate} (${d < 0 ? `${-d}d overdue` : `${d}d left`})`,
      `${s.completion}%`, s.score === null ? "-" : `${s.score}%`,
      String(s.counts.critical), String(s.counts.major), ratingCell(s.rating), t(s.recommendation.split(" — ")[0]),
    ];
  });
  autoTable(doc, {
    rowPageBreak: "avoid",
    startY: wr.y,
    margin: { left: wr.margin, right: wr.margin },
    theme: "grid",
    headStyles: { fillColor: BRAND, fontSize: 8.5 },
    styles: { fontSize: 8, valign: "middle" },
    head: [["Project", "Type", "Reviewer", "Priority", "Due", "Done", "Score", "Crit.", "Major", "Rating", "Recommendation"]],
    columnStyles: { 0: { cellWidth: 48 }, 1: { cellWidth: 38 }, 2: { cellWidth: 32 } },
    body: rows,
  });
  wr.y = lastY(doc) + 8;
  wr.h2("Rating rules");
  wr.bullets(RATING_RULES);
  wr.footer(`Agentic AI Quality Review | Portfolio | ${today()}`);
  save(doc, `QR_Portfolio_${today()}.pdf`);
}
