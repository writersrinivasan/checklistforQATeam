// PowerPoint summary deck for the stakeholder readout (follows the
// "Quality Review Presentation" phase guidance: verdict first, one
// scorecard, top findings only, decisions at the end).
import PptxGenJS from "pptxgenjs";
import type { Project } from "./types";
import { RATING_HEX, projectSummary, today } from "./scoring";

const BRAND = "4338CA";
const INK = "1E293B";

export async function downloadDeck(project: Project) {
  const s = projectSummary(project);
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
  pptx.title = `Quality Review - ${project.name}`;

  const header = (slide: PptxGenJS.Slide, title: string) => {
    slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.9, fill: { color: BRAND } });
    slide.addText(title, { x: 0.5, y: 0.12, w: 12.3, h: 0.66, fontSize: 26, bold: true, color: "FFFFFF", fontFace: "Calibri" });
    slide.addText(`${project.name} · Quality Review · ${today()}`, { x: 0.5, y: 7.0, w: 12.3, h: 0.3, fontSize: 10, color: "64748B" });
  };

  // 1. Title
  const s1 = pptx.addSlide();
  s1.background = { color: BRAND };
  s1.addText("Agentic AI Quality Review", { x: 0.7, y: 2.0, w: 12, h: 0.9, fontSize: 40, bold: true, color: "FFFFFF" });
  s1.addText(project.name, { x: 0.7, y: 2.9, w: 12, h: 0.7, fontSize: 28, color: "E0E7FF" });
  s1.addText(`Reviewer: ${project.reviewer}   |   Delivery owner: ${project.owner}   |   ${today()}`, { x: 0.7, y: 4.0, w: 12, h: 0.5, fontSize: 16, color: "C7D2FE" });

  // 2. Verdict
  const s2 = pptx.addSlide();
  header(s2, "Verdict");
  s2.addShape(pptx.ShapeType.roundRect, { x: 0.6, y: 1.4, w: 4.2, h: 2.6, fill: { color: RATING_HEX[s.rating] }, rectRadius: 0.15 });
  s2.addText([{ text: s.rating.toUpperCase(), options: { fontSize: 44, bold: true, breakLine: true } }, { text: `Score ${s.score ?? "-"}%`, options: { fontSize: 20 } }], { x: 0.6, y: 1.4, w: 4.2, h: 2.6, color: "FFFFFF", align: "center", valign: "middle" });
  s2.addText(s.recommendation, { x: 5.2, y: 1.4, w: 7.6, h: 1.2, fontSize: 24, bold: true, color: INK, valign: "top" });
  s2.addText(
    [
      { text: `${s.counts.critical} critical findings`, options: { bullet: true, color: "DC2626", bold: true, breakLine: true } },
      { text: `${s.counts.major} major findings`, options: { bullet: true, color: "D97706", bold: true, breakLine: true } },
      { text: `${s.counts.minor} minor findings`, options: { bullet: true, color: "64748B", breakLine: true } },
      { text: `${s.stats.length} phases · ${s.totalChecks} checks · ${s.completion}% complete`, options: { bullet: true, color: INK } },
    ],
    { x: 5.2, y: 2.7, w: 7.6, h: 2.2, fontSize: 20 },
  );

  // 3. Scorecard
  const s3 = pptx.addSlide();
  header(s3, "Scorecard by phase");
  const rows: PptxGenJS.TableRow[] = [
    ["Phase", "Done", "Score", "Rating"].map((h) => ({ text: h, options: { bold: true, color: "FFFFFF", fill: { color: BRAND } } })),
    ...s.stats.map((x) => [
      { text: `${x.phase.num}. ${x.phase.title}` },
      { text: `${x.completion}%` },
      { text: x.score === null ? "-" : `${x.score}%` },
      { text: x.rating, options: { bold: true, color: "FFFFFF", fill: { color: RATING_HEX[x.rating] } } },
    ]),
  ];
  const fs = s.stats.length > 12 ? 11 : 14;
  s3.addTable(rows, { x: 0.6, y: 1.15, w: 12.1, colW: [7.1, 1.5, 1.5, 2.0], fontSize: fs, color: INK, border: { type: "solid", color: "CBD5E1", pt: 0.5 }, rowH: s.stats.length > 12 ? 0.29 : 0.36 });

  // 4. Top findings (max 7, per presentation guidance)
  const s4 = pptx.addSlide();
  header(s4, "Top findings & actions");
  const top = s.findings.slice(0, 7);
  if (!top.length) s4.addText("No findings recorded.", { x: 0.6, y: 1.5, w: 12, h: 0.6, fontSize: 20, color: INK });
  else
    s4.addTable(
      [
        ["Severity", "Finding", "Action", "Owner / due"].map((h) => ({ text: h, options: { bold: true, color: "FFFFFF", fill: { color: BRAND } } })),
        ...top.map((f) => [
          { text: f.item.severity.toUpperCase(), options: { bold: true, color: f.item.severity === "critical" ? "DC2626" : f.item.severity === "major" ? "D97706" : "64748B" } },
          { text: `${f.phase.title}: ${f.result.note || f.item.check}` },
          { text: f.result.recommendation || "To be agreed" },
          { text: `${f.result.owner || "TBD"}\n${f.result.due || "TBD"}` },
        ]),
      ],
      { x: 0.6, y: 1.15, w: 12.1, colW: [1.3, 5.0, 4.0, 1.8], fontSize: 12, color: INK, border: { type: "solid", color: "CBD5E1", pt: 0.5 }, valign: "top" },
    );
  if (s.findings.length > 7) s4.addText(`+ ${s.findings.length - 7} more findings in the full report.`, { x: 0.6, y: 6.55, w: 12, h: 0.35, fontSize: 12, italic: true, color: "64748B" });

  // 5. Decisions & next steps
  const s5 = pptx.addSlide();
  header(s5, "Decisions requested & next steps");
  const decision = s.rating === "Red" ? "Agree NO-GO until critical findings are closed and re-reviewed." : s.rating === "Amber" ? "Approve CONDITIONAL GO with the listed actions, owners and dates." : "Approve GO.";
  s5.addText(
    [
      { text: "Decisions requested", options: { bold: true, fontSize: 22, color: BRAND, breakLine: true } },
      { text: decision, options: { bullet: true, breakLine: true } },
      { text: "Confirm owners and due dates for all critical and major findings.", options: { bullet: true, breakLine: true } },
      { text: " ", options: { breakLine: true } },
      { text: "Next steps", options: { bold: true, fontSize: 22, color: BRAND, breakLine: true } },
      { text: "Project team fact-checks the report within 2 working days.", options: { bullet: true, breakLine: true } },
      { text: "Weekly status of actions tracked by the quality team.", options: { bullet: true, breakLine: true } },
      { text: "Re-review of failed checks before go-live.", options: { bullet: true } },
    ],
    { x: 0.7, y: 1.2, w: 12, h: 5.5, fontSize: 18, color: INK, valign: "top" },
  );

  await pptx.writeFile({ fileName: `QR_Deck_${project.name}_${today()}.pptx`.replace(/[^\w.-]+/g, "_") });
}
