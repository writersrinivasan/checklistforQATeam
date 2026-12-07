# Agentic AI Quality Review

A web app that helps a **non-technical quality review team** audit agentic AI projects
across the whole AI SDLC: run checklists, collect evidence, rate the project, and produce
the report documents. It is built to handle **many projects at the same time**.

## What's inside

| Area | What it does |
|---|---|
| **Dashboard** | All reviews in one place: due dates, overdue items, Red/Amber/Green rating, open critical findings, *Today's focus* queue, workload by reviewer, Portfolio PDF, backup export/import |
| **New Review** | Create one project, or paste many at once (bulk intake, works with copy-paste from Excel). Templates pick the right phases |
| **Checklist runner** | One screen per phase. Each check has *How to verify (no coding)*, *Evidence to collect*, a severity, Pass / Partial / Fail / N/A, and fields for notes, recommendation, owner and due date |
| **Evidence request email** | Per project, a ready-to-send list of documents to request on Day 1 |
| **Reports** | Word report (.docx), PDF report, PowerPoint summary deck (.pptx), and filled checklist PDFs |
| **Learn Phases** | 18 phases explained in plain English: why it matters, what to ask for, questions, red flags, full checklist |
| **Hands-on Labs** | 18 interactive exercises on realistic artifacts (charter, code, prompts, RAG logs, MCP inventory, agent traces, eval reports, pipelines, decks), each with scoring and explanations |
| **PDF Checklists** | Blank, printable checklists for every phase, packs per project type, and a complete pack |
| **Playbook** | The 8-step workflow, how to run many reviews at once, risk triage helper, severity guide, rating rules, how to write findings, and a reference folder structure |
| **Glossary** | ~40 AI terms in everyday language |

### The 18 phases (172 checks)

Plan & Design: Planning & Requirements · Architecture · Design · Folder Structure · File Structure & Naming
Build: Coding/Development · Prompt Library · RAG · MCP & Tools · AI Orchestration
Verify & Operate: Guardrails/Security/Responsible AI · Testing · Evals · Observability · CI/CD · End-to-End Pipeline
Communicate: Quality Documentation · Quality Review Presentation

### Rating rules

- Score = (Pass + ½ Partial) ÷ (Pass + Partial + Fail); N/A is excluded.
- **Red**: any Critical check failed, or score < 60%. **Amber**: any Major check failed, any Critical check only Partial, or score < 80%. **Green**: otherwise.
- The project rating is the worst phase rating. Red = NO-GO, Amber = CONDITIONAL GO, Green and complete = GO.

## Running it

Requires Node.js 20+.

```bash
npm install
npm run dev        # development: http://localhost:3000
# or
npm run build && npm start   # production
```

To give the team a URL, deploy to any Next.js host (e.g. Vercel, Azure Static Web Apps,
or an internal server running `npm start`).

## Where data is stored

Projects are saved in **each reviewer's browser** (localStorage). There is no server
database and no login. Consequences:

- Use **Dashboard → Export backup** regularly and keep the file on the team drive.
- To hand a project to a colleague, send them the backup file; they use **Import**.
- Clearing browser data deletes the projects unless a backup exists.

## Changing the content

All checklist content lives in `src/data/`:

- `phases-plan-design.ts`, `phases-build.ts`, `phases-verify.ts`, `phases-communicate.ts`: phases, checks, labs
- `phases.ts`: project templates and the glossary

Edit a check there and the app, the PDFs and the reports all update together.
Keep check IDs stable once reviews are in progress, because saved answers are stored by ID.

## Code map

```
src/app/            pages (dashboard, projects, learn, labs, checklists, playbook, glossary)
src/components/     UI: Dashboard, PhaseRunner, ReportView, Lab, ProjectForm, Downloads…
src/lib/scoring.ts  ratings, scores, findings
src/lib/store.ts    browser storage
src/lib/export-*.ts PDF / Word / PowerPoint generators (run in the browser)
src/data/           all review content
```
