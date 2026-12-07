// Word (.docx) review report — the main deliverable document.
import {
  AlignmentType, BorderStyle, Document, HeadingLevel, Packer, PageBreak, Paragraph, ShadingType,
  Table, TableCell, TableRow, TextRun, WidthType,
} from "docx";
import type { Project } from "./types";
import { RATING_HEX, RATING_RULES, STATUS_LABEL, projectSummary, today } from "./scoring";

const BRAND = "4338CA";
const border = { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" };
const borders = { top: border, bottom: border, left: border, right: border };

function cell(text: string, opts: { bold?: boolean; fill?: string; color?: string; width?: number } = {}) {
  return new TableCell({
    borders,
    width: opts.width ? { size: opts.width, type: WidthType.PERCENTAGE } : undefined,
    shading: opts.fill ? { type: ShadingType.CLEAR, color: "auto", fill: opts.fill } : undefined,
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    children: String(text ?? "")
      .split("\n")
      .map((line) => new Paragraph({ children: [new TextRun({ text: line, bold: opts.bold, color: opts.color, size: 18 })] })),
  });
}

function table(head: string[], rows: (string | { text: string; fill?: string; color?: string; bold?: boolean })[][], widths?: number[]) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({ tableHeader: true, children: head.map((h, i) => cell(h, { bold: true, fill: BRAND, color: "FFFFFF", width: widths?.[i] })) }),
      ...rows.map(
        (r) =>
          new TableRow({
            children: r.map((c, i) => (typeof c === "string" ? cell(c, { width: widths?.[i] }) : cell(c.text, { ...c, width: widths?.[i] }))),
          }),
      ),
    ],
  });
}

const h1 = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 120 }, children: [new TextRun({ text, color: BRAND })] });
const h2 = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 80 }, children: [new TextRun({ text })] });
const p = (text: string, bold = false) => new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text, bold })] });
const bullet = (text: string) => new Paragraph({ bullet: { level: 0 }, children: [new TextRun(text)] });
const gap = () => new Paragraph({ text: "" });

export async function downloadReportDocx(project: Project) {
  const s = projectSummary(project);
  const ratingFill = RATING_HEX[s.rating];
  const sevColor: Record<string, string> = { critical: "DC2626", major: "D97706", minor: "64748B" };

  const children = [
    new Paragraph({ alignment: AlignmentType.LEFT, spacing: { before: 1200, after: 200 }, children: [new TextRun({ text: "Agentic AI Quality Review Report", bold: true, size: 52, color: BRAND })] }),
    new Paragraph({ spacing: { after: 400 }, children: [new TextRun({ text: project.name, size: 36 })] }),
    table(
      ["Item", "Detail"],
      [
        ["Client / Business unit", project.client],
        ["Project type", project.projectType],
        ["Delivery owner", project.owner],
        ["Quality reviewer", project.reviewer],
        ["Report date", today()],
        ["Review due date", project.dueDate],
        ["Document version", "1.0 (draft for fact-check)"],
      ],
      [35, 65],
    ),
    new Paragraph({ children: [new PageBreak()] }),

    h1("1. Executive summary"),
    table(
      ["Overall rating", "Score", "Completion", "Recommendation"],
      [[{ text: s.rating.toUpperCase(), fill: ratingFill, color: "FFFFFF", bold: true }, s.score === null ? "-" : `${s.score}%`, `${s.completion}%`, { text: s.recommendation, bold: true }]],
      [18, 12, 15, 55],
    ),
    gap(),
    p(`The review covered ${s.stats.length} phases and ${s.totalChecks} checks. ${s.findings.length} findings were raised: ${s.counts.critical} critical, ${s.counts.major} major and ${s.counts.minor} minor.`),
    ...(s.findings.length ? [p("Top risks", true), ...s.findings.slice(0, 5).map((f) => bullet(`[${f.item.severity.toUpperCase()}] ${f.phase.title}: ${f.result.note || f.item.check}`))] : []),

    h1("2. Scope and method"),
    p(project.description || "No description provided."),
    p("Phases in scope:", true),
    ...s.stats.map((x) => bullet(`${x.phase.num}. ${x.phase.title} — ${x.phase.short}`)),
    p("Rating method:", true),
    ...RATING_RULES.map(bullet),

    h1("3. Scorecard"),
    table(
      ["#", "Phase", "Checks", "Done", "Pass", "Partial", "Fail", "N/A", "Score", "Rating"],
      s.stats.map((x) => [
        String(x.phase.num), x.phase.title, String(x.total), `${x.completion}%`, String(x.pass), String(x.partial), String(x.fail), String(x.na),
        x.score === null ? "-" : `${x.score}%`,
        { text: x.rating, fill: RATING_HEX[x.rating], color: "FFFFFF", bold: true },
      ]),
      [5, 27, 8, 8, 7, 8, 7, 7, 9, 14],
    ),

    h1("4. Findings and recommendations"),
    ...(s.findings.length
      ? [
          table(
            ["ID", "Severity", "Status", "Finding & evidence", "Recommendation", "Owner", "Due"],
            s.findings.map((f) => [
              f.item.id,
              { text: f.item.severity.toUpperCase(), color: sevColor[f.item.severity], bold: true },
              STATUS_LABEL[f.result.status],
              `${f.phase.title}: ${f.result.note || f.item.check}${f.result.evidence ? `\nEvidence: ${f.result.evidence}` : ""}`,
              f.result.recommendation || "To be agreed with project team",
              f.result.owner || "TBD",
              f.result.due || "TBD",
            ]),
            [8, 10, 8, 30, 26, 10, 8],
          ),
        ]
      : [p("No findings recorded.")]),

    h1("5. Detailed results by phase"),
    ...s.stats.flatMap((st) => [
      h2(`${st.phase.num}. ${st.phase.title} — ${st.rating}${st.score !== null ? ` (${st.score}%)` : ""}`),
      table(
        ["ID", "Check", "Severity", "Result", "Notes / evidence"],
        st.phase.checklist.map((it) => {
          const r = project.results[st.phase.id]?.[it.id];
          return [it.id, it.check, it.severity, STATUS_LABEL[r?.status ?? ""], [r?.note, r?.evidence && `Evidence: ${r.evidence}`].filter(Boolean).join("\n")];
        }),
        [8, 46, 10, 10, 26],
      ),
      ...(project.phaseNotes[st.phase.id] ? [p(`Reviewer note: ${project.phaseNotes[st.phase.id]}`)] : []),
    ]),

    h1("6. Sign-off"),
    table(
      ["Role", "Name", "Signature", "Date"],
      [
        ["Quality reviewer", project.reviewer, "", ""],
        ["Delivery owner", project.owner, "", ""],
        ["Quality head", "", "", ""],
      ],
      [25, 35, 25, 15],
    ),
  ];

  const doc = new Document({
    creator: "Agentic AI Quality Review App",
    title: `Quality Review - ${project.name}`,
    styles: { default: { document: { run: { font: "Calibri", size: 21 } } } },
    sections: [{ properties: { page: { margin: { top: 1000, bottom: 1000, left: 1000, right: 1000 } } }, children }],
  });
  const blob = await Packer.toBlob(doc);
  triggerDownload(blob, `QR_Report_${project.name}_${today()}.docx`);
}

export function triggerDownload(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name.replace(/[^\w.-]+/g, "_");
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
