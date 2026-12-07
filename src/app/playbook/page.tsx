import Link from "next/link";
import { PageTitle } from "@/components/ui";
import { TriageHelper } from "@/components/TriageHelper";
import { RATING_RULES } from "@/lib/scoring";

const STEPS = [
  ["Intake & triage", "Log every request the day it arrives. Use the triage helper to set priority and depth. If many requests arrive at once, use New Review → 'Many projects at once'."],
  ["Request evidence (Day 1)", "Open each project and copy its Evidence request email. Send them all on the same day, so evidence arrives while you work on other projects."],
  ["Desk review", "When evidence arrives, open the phase, read the 'How to verify' text and mark each check Pass / Partial / Fail / N/A with an evidence reference."],
  ["Review meeting", "Use 'Questions to ask' in each phase guide. Ask engineers to show things on screen (show, don't tell). Time-box each phase."],
  ["Record findings", "For every Fail or Partial: write the factual observation, the evidence, a recommendation, an owner and a due date."],
  ["Fact-check", "Send the draft Word report to the delivery owner. They confirm facts within 2 working days; ratings remain the reviewer's call."],
  ["Report & present", "Download the Word/PDF report and the summary deck. Present verdict first: GO / CONDITIONAL GO / NO-GO."],
  ["Track & close", "Archive the project when actions are closed. Re-review failed critical checks before go-live."],
];

const SEVERITY = [
  ["Critical", "Could cause harm, data leak, legal or financial loss, or unsafe autonomous action. Blocks go-live.", "Live API key in code; no human approval for payments; RAG shows confidential data."],
  ["Major", "Significant quality, reliability or maintainability risk. Must have a fix plan before go-live.", "No retrieval evaluation; dependencies unpinned; no alerting."],
  ["Minor", "Good practice not followed; low immediate risk. Fix in normal backlog.", "Vague file names; missing CHANGELOG."],
];

const REF_TREE = `my-agent-project/
├── README.md              what it is, how to run, contacts
├── docs/                  architecture, ADRs, agent specs, runbooks
├── src/
│   ├── agents/            one folder/file per agent
│   ├── tools/             tool & MCP integrations
│   ├── rag/               ingestion, chunking, retrieval
│   ├── orchestration/     workflows / graphs
│   └── guardrails/        input/output checks
├── prompts/               versioned prompt files + registry
├── evals/
│   ├── datasets/          golden test sets
│   └── metrics/           eval scripts and thresholds
├── tests/                 unit, integration, e2e
├── config/                per-environment settings (no secrets)
├── .github/workflows/     CI/CD pipeline
├── .gitignore             excludes .env, data dumps
└── CHANGELOG.md`;

export default function PlaybookPage() {
  return (
    <div>
      <PageTitle title="Quality Reviewer's Playbook" subtitle="How to use this app, how to run many reviews at the same time, and the house rules for consistent ratings." />

      <section className="mb-10">
        <h2 className="h-section">The 8-step review workflow</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <div key={t} className="card p-4">
              <div className="mb-1 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">{i + 1}</span>
                <span className="font-semibold">{t}</span>
              </div>
              <p className="text-sm text-slate-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-10 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="h-section">Handling many projects at the same time</h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
            <li><b>Triage first, start second.</b> Score every request with the triage helper before starting any. High-risk, near-deadline projects go first.</li>
            <li><b>Right-size the depth.</b> Not every project needs all 18 phases. Low-risk projects get the <i>Quick Health Check (Lite)</i> template (about half a day).</li>
            <li><b>Send all evidence requests on Day 1.</b> Waiting for documents is the biggest time-waster. Request evidence for every project at once.</li>
            <li><b>Limit work in progress.</b> A reviewer actively works on at most 3 projects; others wait in the queue. Finishing beats starting.</li>
            <li><b>Batch by phase.</b> Doing &quot;Evals&quot; for 3 projects in one afternoon is faster and more consistent than switching topics all day.</li>
            <li><b>Time-box every phase.</b> Use the time box shown on each phase. If evidence is missing when time is up, mark the check <i>Fail – no evidence provided</i> and move on.</li>
            <li><b>Daily 15-minute stand-up.</b> Open the Dashboard → &quot;Today&apos;s focus&quot; and &quot;Workload by reviewer&quot;. Rebalance overdue projects.</li>
            <li><b>Weekly portfolio report.</b> Download the Portfolio PDF every Friday for management.</li>
            <li><b>Escalate red flags the same day.</b> Do not wait for the final report when you find a critical risk (e.g. a leaked key or a payment tool with no approval).</li>
            <li><b>Calibrate monthly.</b> Two reviewers rate the same phase on the same project and compare ratings, so the team rates consistently.</li>
          </ol>
        </div>
        <TriageHelper />
      </section>

      <section className="mb-10 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="h-section">Severity guide</h2>
          <div className="space-y-3 text-sm">
            {SEVERITY.map(([s, d, e]) => (
              <div key={s} className="rounded-lg border border-slate-200 p-3">
                <div className={`font-bold ${s === "Critical" ? "text-red-700" : s === "Major" ? "text-amber-700" : "text-slate-700"}`}>{s}</div>
                <div className="text-slate-700">{d}</div>
                <div className="mt-1 text-xs text-slate-500">Examples: {e}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h2 className="h-section">How ratings are calculated</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
            {RATING_RULES.map((r) => <li key={r}>{r}</li>)}
          </ul>
          <h3 className="mt-5 mb-2 font-semibold">Writing a good finding</h3>
          <p className="mb-2 text-sm text-slate-700">Formula: <b>Observation + Evidence + Impact + Recommendation + Owner + Date</b></p>
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-900"><b>Weak:</b> &quot;Testing is bad.&quot;</div>
          <div className="mt-2 rounded-lg bg-green-50 p-3 text-sm text-green-900">
            <b>Strong:</b> &quot;All 18 test cases mock the AI model, so the real model was never tested (TS-05; Test Summary v1.3, p.2). Risk: production errors go undetected. Recommendation: add an end-to-end suite against the test model. Owner: QA Lead. Due: 20-Dec.&quot;
          </div>
        </div>
      </section>

      <section className="mb-10 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="h-section">Reference folder structure</h2>
          <p className="mb-2 text-sm text-slate-600">Compare a project&apos;s repository against this during the Folder Structure phase (FS-09).</p>
          <pre className="overflow-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">{REF_TREE}</pre>
        </div>
        <div className="card p-5">
          <h2 className="h-section">House rules</h2>
          <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
            <li><b>No evidence, no Pass.</b> A verbal &quot;yes, we do that&quot; is Partial at best.</li>
            <li><b>Show, don&apos;t tell.</b> Ask the team to share their screen: the dashboard, the trace, the pipeline run.</li>
            <li><b>Use N/A honestly.</b> Only when the check truly does not apply. Write why in Notes.</li>
            <li><b>Rate the facts, not the people.</b> Neutral language, no blame.</li>
            <li><b>Report file names:</b> <code>QR_&lt;Project&gt;_&lt;YYYY-MM-DD&gt;_v&lt;n&gt;</code> (this app does it for you).</li>
            <li><b>Back up weekly.</b> Data lives in your browser. Dashboard → Export backup, and save the file to the team drive. Colleagues can Import it.</li>
          </ul>
          <div className="mt-4 flex gap-2">
            <Link href="/learn" className="btn">Learn the phases</Link>
            <Link href="/labs" className="btn">Practise in labs</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
