import type { Phase } from "@/lib/types";

export const planDesignPhases: Phase[] = [
  {
    id: "planning",
    num: 1,
    title: "Planning & Requirements",
    group: "Plan & Design",
    short: "Is the AI project clearly defined, measurable, and realistically planned?",
    plainEnglish:
      "Think of planning like booking a wedding. Before you pay any vendor you need the guest count, the budget, the date and what 'a great wedding' means. An AI project is the same: before anyone builds an agent, the team must write down what problem it solves, who uses it, what 'good enough' looks like in numbers, what it must never do, and what it will cost to run.",
    whyItMatters: [
      "AI projects fail most often because nobody defined what success looks like, not because the technology broke.",
      "AI answers are probabilistic: without an agreed accuracy target, every demo turns into an argument.",
      "Running AI costs money on every request (tokens). Without a cost budget, a successful product can become a loss-making one.",
    ],
    askFor: [
      "Project charter or Product Requirements Document (PRD)",
      "Use-case list with in-scope / out-of-scope items",
      "Success metrics (KPIs) and acceptance criteria",
      "Project plan / roadmap with milestones",
      "Risk register (including AI-specific risks)",
      "Cost estimate for AI model usage (tokens / API spend)",
    ],
    questionsToAsk: [
      "If this AI works perfectly, what number changes for the business?",
      "What accuracy is 'good enough' to go live, and who agreed to it?",
      "What must the AI never do or say?",
      "When the AI is unsure, what happens? Who is the human fallback?",
      "How much will one user conversation cost, and what is the monthly budget?",
    ],
    redFlags: [
      "\"We'll know it's good when we see it\" — no measurable acceptance criteria.",
      "No out-of-scope list: the agent is expected to 'handle anything'.",
      "No human-in-the-loop or escalation path for high-impact decisions.",
      "No budget for model/API cost, or cost not estimated at production volume.",
      "Timeline has no time reserved for evaluation and tuning.",
    ],
    timebox: "45–60 min",
    checklist: [
      {
        id: "PL-01",
        check: "Is the business problem and target user written down in one or two clear sentences?",
        how: "Open the PRD/charter. Find the problem statement. Read it aloud: could a new joiner understand who the user is and what pain is being solved?",
        evidence: "PRD / charter section 'Problem statement'",
        severity: "major",
      },
      {
        id: "PL-02",
        check: "Is the scope documented, including an explicit 'out of scope' list?",
        how: "Look for two lists: what the AI WILL do and what it will NOT do. If there is no 'will not' list, mark Fail.",
        evidence: "Scope section of PRD",
        severity: "major",
      },
      {
        id: "PL-03",
        check: "Are success metrics measurable (numbers with targets), e.g. 'answer accuracy ≥ 90% on the test set'?",
        how: "Every success statement must have a number and a target. Words like 'better', 'faster', 'accurate' without numbers = Partial at best.",
        evidence: "KPI / acceptance criteria table",
        severity: "critical",
      },
      {
        id: "PL-04",
        check: "Is there a decision on where AI acts alone vs. where a human approves (human-in-the-loop)?",
        how: "Ask: which actions can the agent take on its own (send email, update records, pay)? Check the document names a human approval step for risky actions.",
        evidence: "Autonomy / approval matrix",
        severity: "critical",
      },
      {
        id: "PL-05",
        check: "Is there an AI-specific risk register (hallucination, data leak, bias, prompt injection, cost overrun)?",
        how: "Open the risk register. Count how many of these 5 AI risks are listed with an owner and mitigation. All 5 = Pass, 3–4 = Partial, fewer = Fail.",
        evidence: "Risk register",
        severity: "major",
      },
      {
        id: "PL-06",
        check: "Is the running cost (tokens/API spend) estimated at expected production volume?",
        how: "Find the cost sheet. It should show cost per request × expected requests per month. If only the development cost is shown, mark Partial.",
        evidence: "Cost model spreadsheet",
        severity: "major",
      },
      {
        id: "PL-07",
        check: "Does the plan include dedicated time for evaluation, tuning and user acceptance testing?",
        how: "Look at the timeline. There must be named tasks for 'evaluation', 'testing' or 'UAT' — not only build tasks.",
        evidence: "Project plan / Gantt / sprint board",
        severity: "major",
      },
      {
        id: "PL-08",
        check: "Are data sources identified, with owners and permission to use them for AI?",
        how: "Check there is a list of data sources (documents, databases, APIs) and each has an owner who approved AI use.",
        evidence: "Data inventory / data-use approval",
        severity: "critical",
      },
      {
        id: "PL-09",
        check: "Are roles and responsibilities (RACI) defined, including who signs off on quality?",
        how: "Find the RACI or team page. Confirm a named person is Accountable for go-live and for AI quality.",
        evidence: "RACI chart",
        severity: "minor",
      },
      {
        id: "PL-10",
        check: "Are compliance needs (privacy, industry rules, AI regulations) identified?",
        how: "Search the documents for privacy, GDPR/DPDP, HIPAA, EU AI Act or the client's own policy. At least one compliance review should be planned.",
        evidence: "Compliance section / legal sign-off plan",
        severity: "major",
      },
    ],
    lab: {
      title: "Lab: Review a one-page project charter",
      scenario:
        "You have received the charter for 'Claims Buddy', an AI agent for an insurance company. Read it and decide which observations are real quality issues.",
      artifactTitle: "Claims Buddy — Project Charter (extract)",
      artifact: `PROJECT: Claims Buddy (AI agent for insurance claims)
PROBLEM: Claims handlers spend too long on routine claims.
USERS: Claims handlers and, later, customers directly.
SCOPE: The agent will read claim forms, check policy rules,
       and approve or reject claims automatically.
SUCCESS: The agent should be accurate and make the team faster.
TIMELINE: 6 weeks build -> go-live in week 7.
DATA: Claim history 2018-2024 (owner: Claims Ops, approved).
BUDGET: Dev team 4 people. Model cost: TBD.
RISKS: Project may slip if data is late.
SIGN-OFF: Head of Claims (Priya N.)`,
      steps: [
        "Read the charter once fully, without judging.",
        "Go through checklist items PL-01 to PL-10 and note which ones the charter satisfies.",
        "Select every observation below that is a REAL quality issue, then press 'Check my answers'.",
      ],
      candidates: [
        { text: "Success is not measurable — 'accurate' and 'faster' have no numbers or targets.", isIssue: true, explain: "PL-03: success needs numbers, e.g. '≥ 92% correct decisions on 500 test claims; handling time −30%'." },
        { text: "The agent approves/rejects claims automatically with no human approval step.", isIssue: true, explain: "PL-04: rejecting a claim is a high-impact decision. A human must approve, at least initially." },
        { text: "No time is planned for evaluation or UAT — build goes straight to go-live.", isIssue: true, explain: "PL-07: AI needs evaluation and tuning time before launch." },
        { text: "Model running cost is 'TBD'.", isIssue: true, explain: "PL-06: cost per claim × volume must be estimated before approval." },
        { text: "Risk register only lists schedule risk — no AI risks like hallucination or bias.", isIssue: true, explain: "PL-05: AI-specific risks must be listed with owners." },
        { text: "Data source has a named owner and approval.", isIssue: false, explain: "This is good practice (PL-08 Pass)." },
        { text: "A named person signs off.", isIssue: false, explain: "Good — accountability exists (PL-09)." },
      ],
    },
  },
  {
    id: "architecture",
    num: 2,
    title: "Architecture",
    group: "Plan & Design",
    short: "Is the overall blueprint of the AI system sound, safe, and documented?",
    plainEnglish:
      "Architecture is the building blueprint. Before construction, a city inspector checks that there are fire exits, the wiring is safe and the foundations fit the size of the building. For an agentic AI system you check: what are the main parts (user app, AI model, agents, tools, knowledge base, database), how do they talk to each other, and what happens when one part fails?",
    whyItMatters: [
      "Architecture mistakes are the most expensive to fix later — sometimes a full rebuild.",
      "Agentic systems call external tools and models; each connection is a point of failure and of security risk.",
      "A documented architecture lets reviewers, auditors and new engineers understand the system in minutes.",
    ],
    askFor: [
      "Architecture diagram (high-level / context diagram)",
      "Component list with responsibilities",
      "Data-flow diagram showing where user data travels",
      "Architecture Decision Records (ADRs)",
      "Non-functional requirements (performance, availability, security)",
      "Model selection rationale (which LLM and why)",
    ],
    questionsToAsk: [
      "Walk me through what happens from the moment a user types a question to the moment they get an answer.",
      "Which external services does the system depend on? What happens if one is down?",
      "Where does user data go, and does it leave our company or region?",
      "Why did you pick this AI model? What is the backup if it is unavailable or too expensive?",
      "How many users can it serve at once?",
    ],
    redFlags: [
      "No diagram, or a diagram that does not match what the engineers describe.",
      "Single AI model provider with no fallback plan.",
      "User data sent to third-party services without being shown on the data-flow diagram.",
      "Secrets (API keys) stored in the application rather than a secrets vault.",
      "No limits on how long an agent can run or how much it can spend.",
    ],
    timebox: "60–90 min",
    checklist: [
      { id: "AR-01", check: "Is there an up-to-date architecture diagram showing all major components?", how: "Ask for the diagram and the date it was last updated. Ask an engineer to walk through it — if they say 'that's old', mark Fail.", evidence: "Architecture diagram with version/date", severity: "major" },
      { id: "AR-02", check: "Does each component (agent, tool, model, knowledge base, database) have a written responsibility?", how: "Pick 3 boxes on the diagram. For each, find one sentence that explains what it does. Missing explanations = Partial.", evidence: "Component catalogue", severity: "minor" },
      { id: "AR-03", check: "Is there a data-flow diagram showing where personal or confidential data travels, including to external AI providers?", how: "Follow the arrows from 'User' to the AI model. Check data leaving the company network is marked and approved.", evidence: "Data-flow diagram", severity: "critical" },
      { id: "AR-04", check: "Are key design choices recorded as decisions with reasons (ADRs)?", how: "Ask for ADRs. There should be at least: choice of model, choice of agent framework, choice of vector database / knowledge store.", evidence: "ADR folder", severity: "minor" },
      { id: "AR-05", check: "Is there a fallback if the AI model provider is slow, down, or rate-limited?", how: "Ask 'What happens if the model API fails?' Accept answers like: retry with limits, switch to backup model, show a friendly message and hand to a human.", evidence: "Resilience section / ADR", severity: "major" },
      { id: "AR-06", check: "Are guardrail limits designed in: maximum steps per agent run, time-outs, and cost caps?", how: "Look for numbers such as 'max 10 tool calls', '60-second timeout', '$0.50 per conversation cap'. No limits = Fail.", evidence: "Config / design doc section on limits", severity: "critical" },
      { id: "AR-07", check: "Are secrets (API keys, passwords) kept in a secrets manager — not in code or documents?", how: "Ask where API keys live. Acceptable: a vault/secrets manager. Not acceptable: in code, in .env files committed to the repository, or in chat messages.", evidence: "Security design / screenshot of secret store", severity: "critical" },
      { id: "AR-08", check: "Are non-functional requirements stated (response time, users at once, uptime)?", how: "Find a table with targets such as 'answer within 5 seconds for 95% of requests', '200 concurrent users', '99.5% uptime'.", evidence: "NFR document", severity: "major" },
      { id: "AR-09", check: "Is the model choice justified (quality, cost, speed, data-residency) and swappable?", how: "Check there is a comparison or a reason for the chosen model, and that changing model is a configuration change rather than a rewrite.", evidence: "Model selection note", severity: "minor" },
      { id: "AR-10", check: "Has the architecture been reviewed by security and approved?", how: "Look for a security review record or sign-off with date and name.", evidence: "Security review sign-off", severity: "major" },
    ],
    lab: {
      title: "Lab: Read an agent architecture description",
      scenario:
        "A team sends this architecture summary for an internal 'IT Helpdesk Agent'. Decide which observations are real issues.",
      artifactTitle: "IT Helpdesk Agent — Architecture summary v0.3",
      artifact: `COMPONENTS
 1. Web chat (React) -> sends user messages to Agent API
 2. Agent API (Python) -> calls GPT-class model at provider X
 3. Tools: reset_password(), create_ticket(), run_shell_command()
 4. Knowledge base: IT wiki pages in a vector database

NOTES
 - API key for provider X is in config.py so it is easy to change.
 - The agent keeps calling tools until it thinks the problem is solved.
 - If provider X is down, users see an error page.
 - Diagram last updated: 14 months ago.
 - Response target: 95% of answers within 6 seconds.`,
      steps: [
        "Read the architecture summary.",
        "Use checklist AR-01 to AR-10 as your lens.",
        "Select every observation that is a REAL quality issue.",
      ],
      candidates: [
        { text: "API key stored in config.py (code) instead of a secrets manager.", isIssue: true, explain: "AR-07 Critical: keys in code leak through the repository." },
        { text: "No limit on how many tools the agent can call — it runs 'until it thinks it's solved'.", isIssue: true, explain: "AR-06 Critical: unbounded loops cause runaway cost and actions." },
        { text: "A 'run_shell_command' tool gives the agent very powerful, risky access.", isIssue: true, explain: "Over-powerful tools should be removed or locked behind human approval; raise it as a security finding (AR-10)." },
        { text: "No fallback when the model provider is down.", isIssue: true, explain: "AR-05: at least a friendly message + create a ticket for a human." },
        { text: "Diagram is 14 months old.", isIssue: true, explain: "AR-01: the diagram probably no longer matches reality." },
        { text: "A response-time target is defined.", isIssue: false, explain: "Good — this is a measurable non-functional requirement (AR-08)." },
      ],
    },
  },
  {
    id: "design",
    num: 3,
    title: "Design (Agent & Solution Design)",
    group: "Plan & Design",
    short: "Is each agent, tool and user interaction designed clearly and safely?",
    plainEnglish:
      "If architecture is the building blueprint, design is the interior plan of each room. For an agent we look at its job description (role), what tools it is allowed to use, what it remembers, how it talks to users, and what it does when it doesn't know. A good design reads like a clear job description for a new employee.",
    whyItMatters: [
      "Vague agent roles produce vague, inconsistent behaviour.",
      "Tool permissions decided at design time are the main safety control in agentic AI.",
      "Users trust AI more when the design tells them what it is, what it can do, and how to reach a human.",
    ],
    askFor: [
      "Agent specification for each agent (role, goal, tools, limits)",
      "Tool / API catalogue with permissions",
      "Conversation or workflow design (flowcharts, sample dialogues)",
      "UX mock-ups showing AI disclosure and feedback buttons",
      "Error-handling and escalation design",
      "Memory / context design (what is stored, for how long)",
    ],
    questionsToAsk: [
      "For each agent: what is its single job, and what is it NOT allowed to do?",
      "Which tools can each agent use? Can any tool change, delete or pay for something?",
      "What does the user see when the AI cannot answer?",
      "What does the agent remember between conversations, and how is that deleted?",
      "How does the user know they are talking to AI?",
    ],
    redFlags: [
      "One 'super agent' that does everything with access to every tool.",
      "No defined behaviour for 'I don't know'.",
      "Agent memory keeps personal data forever.",
      "No way for users to give feedback or reach a human.",
    ],
    timebox: "45–60 min",
    checklist: [
      { id: "DS-01", check: "Does every agent have a written specification: role, goal, inputs, outputs, and boundaries?", how: "Open the agent spec. For each agent tick: role ✓ goal ✓ inputs ✓ outputs ✓ 'must not' list ✓. Missing any = Partial.", evidence: "Agent specification document", severity: "major" },
      { id: "DS-02", check: "Is each agent given only the tools it needs (least privilege)?", how: "Compare each agent's job with its tool list. Any tool unrelated to its job = Fail. Example: a FAQ agent with a 'delete record' tool.", evidence: "Tool-to-agent permission matrix", severity: "critical" },
      { id: "DS-03", check: "Are risky actions (send, pay, delete, update records) marked as needing human confirmation?", how: "List every tool that changes something. Each must show 'requires approval' or a documented reason why not.", evidence: "Tool catalogue with risk flags", severity: "critical" },
      { id: "DS-04", check: "Is the 'I don't know' / low-confidence behaviour designed (say so, ask a question, or hand over to a human)?", how: "Find the design for when the agent lacks information. A sample dialogue showing it is the best evidence.", evidence: "Fallback design / sample dialogues", severity: "major" },
      { id: "DS-05", check: "Does the user interface tell users they are interacting with AI, and show sources where relevant?", how: "Look at the mock-ups. Is there an 'AI assistant' label? Are sources/citations shown for factual answers?", evidence: "UX mock-ups", severity: "major" },
      { id: "DS-06", check: "Is there a way for users to give feedback (thumbs up/down, report) and to reach a human?", how: "Check the mock-ups for feedback buttons and an 'escalate / talk to a person' option.", evidence: "UX mock-ups", severity: "minor" },
      { id: "DS-07", check: "Is memory designed: what is remembered, for how long, and how it is deleted?", how: "Find the memory section. It must state retention period and deletion method, especially for personal data.", evidence: "Memory / data retention design", severity: "major" },
      { id: "DS-08", check: "Are error messages user-friendly and free of technical details?", how: "Review error screens in mock-ups. They should not show stack traces, internal names or raw model output.", evidence: "UX error states", severity: "minor" },
      { id: "DS-09", check: "Are inputs and outputs between agents and tools defined with a clear format (schema)?", how: "Ask for the tool definitions. Each should list its fields and allowed values. 'Free text everywhere' = Partial.", evidence: "Tool schemas / API contracts", severity: "major" },
      { id: "DS-10", check: "Has the design been reviewed with real users or business stakeholders?", how: "Look for a design review meeting record, user testing notes, or stakeholder sign-off.", evidence: "Review minutes / sign-off", severity: "minor" },
    ],
    lab: {
      title: "Lab: Review an agent job description",
      scenario: "Below is the design spec for a 'Travel Booking Agent'. Spot the real design issues.",
      artifactTitle: "Agent spec — TravelBot",
      artifact: `ROLE: Help employees book business travel.
GOAL: Book the cheapest flight and hotel matching policy.
TOOLS:
  - search_flights        (read)
  - search_hotels         (read)
  - book_and_pay          (charges company card)  approval: none
  - read_hr_records       (full employee HR file)
MEMORY: Stores all conversations permanently to 'learn preferences'.
WHEN UNSURE: Agent picks the most likely option.
UI: Chat window titled "Travel Desk". Thumbs up/down on each reply.`,
      steps: ["Read the spec.", "Apply DS-01 to DS-10.", "Select the REAL issues."],
      candidates: [
        { text: "book_and_pay charges the company card with no human approval.", isIssue: true, explain: "DS-03 Critical: payments must require confirmation." },
        { text: "read_hr_records gives access to far more data than booking needs.", isIssue: true, explain: "DS-02 Critical: least privilege — it needs name and travel grade at most." },
        { text: "Conversations stored permanently with no retention limit.", isIssue: true, explain: "DS-07: define retention and deletion." },
        { text: "When unsure, the agent guesses instead of asking or escalating.", isIssue: true, explain: "DS-04: it should ask a clarifying question or hand over to a human." },
        { text: "The UI title 'Travel Desk' does not tell users it is AI.", isIssue: true, explain: "DS-05: AI disclosure is missing." },
        { text: "Thumbs up/down feedback exists on replies.", isIssue: false, explain: "Good practice (DS-06)." },
      ],
    },
  },
  {
    id: "folder-structure",
    num: 4,
    title: "Folder Structure",
    group: "Plan & Design",
    short: "Is the project organised so anyone can find code, prompts, tests and docs?",
    plainEnglish:
      "A project's folder structure is like a well-labelled kitchen. Spices on one shelf, plates in another cupboard, recipes in one binder. If someone new can walk in and cook a meal without asking where everything is, the kitchen is well organised. You do not need to read code to check this — you just look at the folder names.",
    whyItMatters: [
      "Messy structure hides missing parts — e.g. no tests folder usually means no tests.",
      "Agentic AI projects have extra items (prompts, evals, tool definitions, knowledge data) that need a clear home.",
      "Consistent structure across projects lets your team review many projects quickly.",
    ],
    askFor: [
      "Read access to the code repository (GitHub / GitLab / Azure DevOps)",
      "Screenshot or text export of the top two folder levels",
      "The README file",
    ],
    questionsToAsk: [
      "Where do the prompts live? Where do the evaluation tests live?",
      "Where are configuration settings, and how do they differ between test and production?",
      "Is there anything in the repository that should not be there (data dumps, secrets, personal data)?",
    ],
    redFlags: [
      "Prompts scattered inside code files instead of a prompts folder.",
      "No tests/ or evals/ folder.",
      "Folders like 'old', 'backup', 'final_v2', 'temp' in the main branch.",
      "Data files with customer information committed to the repository.",
    ],
    timebox: "20–30 min",
    checklist: [
      { id: "FS-01", check: "Is there a README at the top level explaining what the project is and how to run it?", how: "Open the repository home page. The README should show: purpose, setup steps, how to run tests, contacts.", evidence: "README.md", severity: "major" },
      { id: "FS-02", check: "Is source code separated from tests, docs, and configuration (e.g. src/, tests/, docs/, config/)?", how: "Look at the top-level folders. You should see clearly separate folders for code, tests and documentation.", evidence: "Folder tree screenshot", severity: "major" },
      { id: "FS-03", check: "Do prompts have a dedicated folder (e.g. prompts/) rather than being buried in code?", how: "Search the folder list for 'prompts'. If prompts are only inside code files, mark Partial.", evidence: "Folder tree", severity: "major" },
      { id: "FS-04", check: "Is there a dedicated folder for evaluations / test datasets (e.g. evals/)?", how: "Look for 'evals', 'evaluation' or 'datasets'. None = Fail.", evidence: "Folder tree", severity: "major" },
      { id: "FS-05", check: "Are agents, tools and RAG/knowledge components in clearly named folders?", how: "Check for folders like agents/, tools/, rag/ or retrieval/, mcp/. Names should match the architecture diagram.", evidence: "Folder tree vs architecture diagram", severity: "minor" },
      { id: "FS-06", check: "Is the repository free of junk folders (old/, backup/, temp/, copy of...)?", how: "Scan folder names for 'old', 'backup', 'tmp', 'test2', 'final'. Any found in main branch = Partial.", evidence: "Folder tree", severity: "minor" },
      { id: "FS-07", check: "Are secrets and environment files excluded (a .gitignore exists and .env files are not committed)?", how: "Ask an engineer to confirm .env is listed in .gitignore and to search the repo for 'API_KEY='. Any real key found = Fail.", evidence: ".gitignore + search result screenshot", severity: "critical" },
      { id: "FS-08", check: "Is no real customer / personal data stored in the repository?", how: "Look inside data/ or sample folders. Sample data should be fake or anonymised.", evidence: "Engineer confirmation + sample file check", severity: "critical" },
      { id: "FS-09", check: "Does the structure follow the team's / company's standard template?", how: "Compare against your organisation's reference template (see the Playbook page for one).", evidence: "Side-by-side comparison", severity: "minor" },
    ],
    lab: {
      title: "Lab: Inspect a repository folder tree",
      scenario: "Here is the folder tree for 'Sales Insight Agent'. Compare it to the reference structure and find the real issues.",
      artifactTitle: "sales-insight-agent/ (top two levels)",
      artifact: `sales-insight-agent/
├── app/
│   ├── main.py
│   ├── agent.py          (contains all prompts as text inside)
│   └── tools.py
├── old_version/
│   └── agent_backup_final2.py
├── data/
│   └── customers_2024_full_export.csv
├── .env                  (OPENAI_API_KEY=sk-live-...)
├── requirements.txt
└── notes.txt`,
      steps: ["Compare with the reference structure on the Playbook page.", "Apply FS-01 to FS-09.", "Select the REAL issues."],
      candidates: [
        { text: "There is no README.", isIssue: true, explain: "FS-01: nobody can onboard or run the project." },
        { text: ".env file containing a live API key is committed.", isIssue: true, explain: "FS-07 Critical: key must be revoked and moved to a vault." },
        { text: "A full customer export CSV is in the repository.", isIssue: true, explain: "FS-08 Critical: real personal data in the repo." },
        { text: "No tests/ or evals/ folder.", isIssue: true, explain: "FS-02 / FS-04: likely no automated tests or evaluations." },
        { text: "old_version/ backup folder in the main branch.", isIssue: true, explain: "FS-06: history belongs in version control, not copies." },
        { text: "Prompts are embedded inside agent.py.", isIssue: true, explain: "FS-03: prompts should be in a prompts/ folder, versioned separately." },
        { text: "requirements.txt exists to list dependencies.", isIssue: false, explain: "Good — dependencies are declared." },
      ],
    },
  },
  {
    id: "file-structure",
    num: 5,
    title: "File Structure & Naming",
    group: "Plan & Design",
    short: "Are individual files well named, sized, and documented?",
    plainEnglish:
      "If folders are the kitchen cupboards, files are the labelled jars inside. A jar labelled 'stuff' is useless; a jar labelled 'Basmati rice — bought May 2026' is helpful. You check that file names say what's inside, that no single file is a giant 'everything' jar, and that important files carry a header explaining their purpose.",
    whyItMatters: [
      "Clear file names speed up reviews and bug fixing.",
      "Very large files are hard to review and usually hide quality problems.",
      "Config and prompt files need versions so you know what was live when something went wrong.",
    ],
    askFor: [
      "Repository access or a file list with sizes",
      "Naming convention document (if any)",
      "Sample of 3–5 key files (agent, prompt, config, test)",
    ],
    questionsToAsk: [
      "What naming convention does the team follow?",
      "Which is the largest file in the project and why is it so big?",
      "How do you know which version of a prompt or config is in production?",
    ],
    redFlags: [
      "Files named final.py, new_agent2.py, test123.txt, copy_of_prompt.md.",
      "One file with thousands of lines doing everything.",
      "Config values (model name, temperature) hard-coded in many different files.",
    ],
    timebox: "20–30 min",
    checklist: [
      { id: "FL-01", check: "Do file names describe their content and follow one naming style (e.g. snake_case or kebab-case)?", how: "Scan 20 file names. Count how many are unclear (e.g. 'utils2', 'final', 'new'). More than 2 = Partial.", evidence: "File list", severity: "minor" },
      { id: "FL-02", check: "Are files a reviewable size (no single code file far larger than the rest, e.g. > 500–800 lines)?", how: "Ask an engineer for the 5 largest code files with line counts. Very large files need a reason.", evidence: "Largest-files report", severity: "minor" },
      { id: "FL-03", check: "Is configuration (model name, temperature, limits) kept in config files, not repeated across code?", how: "Ask: 'If we change the model, how many files must change?' The answer should be one.", evidence: "Config file + engineer answer", severity: "major" },
      { id: "FL-04", check: "Do prompt files follow a naming pattern with version (e.g. summarise_ticket.v3.md)?", how: "Open the prompts folder. Names should include purpose and version, or versions should be tracked in a registry file.", evidence: "Prompts folder listing", severity: "major" },
      { id: "FL-05", check: "Do key files start with a short header/comment explaining purpose and owner?", how: "Open 3 key files (an agent, a tool, a prompt). Look for a description at the top.", evidence: "Screenshots of file headers", severity: "minor" },
      { id: "FL-06", check: "Are dependencies pinned to exact versions (requirements.txt / package-lock / poetry.lock)?", how: "Open the dependency file. Versions should look like 'langchain==0.3.4', not just 'langchain'.", evidence: "Dependency file", severity: "major" },
      { id: "FL-07", check: "Is there a CHANGELOG or release notes file?", how: "Look for CHANGELOG.md or a releases page listing what changed and when.", evidence: "CHANGELOG", severity: "minor" },
      { id: "FL-08", check: "Is there a LICENSE / third-party notice where open-source components are used?", how: "Check for a LICENSE file and ask whether licenses of used libraries/models were checked.", evidence: "LICENSE / licence check report", severity: "minor" },
    ],
    lab: {
      title: "Lab: Judge file names and config",
      scenario: "Below is a file listing from a 'Contract Summariser' project. Identify the real issues.",
      artifactTitle: "Files in src/ and prompts/",
      artifact: `src/
  agent_final_NEW.py          2,950 lines
  helper.py                     140 lines
  helper2.py                    160 lines
  retrieval_service.py          310 lines
prompts/
  summarise_contract.v4.md
  summarise_contract_copy.md
requirements.txt
  langchain
  openai
  pydantic==2.9.2
Note: model name "gpt-x-large" appears in 7 different files.`,
      steps: ["Look at names, sizes and config usage.", "Apply FL-01 to FL-08.", "Select the REAL issues."],
      candidates: [
        { text: "agent_final_NEW.py is unclear and almost 3,000 lines long.", isIssue: true, explain: "FL-01 & FL-02: rename and split into smaller modules." },
        { text: "helper.py / helper2.py names don't say what they do.", isIssue: true, explain: "FL-01: vague names." },
        { text: "Model name repeated in 7 files instead of one config.", isIssue: true, explain: "FL-03 Major: changing models becomes risky." },
        { text: "langchain and openai are not pinned to versions.", isIssue: true, explain: "FL-06: an update can silently break the app." },
        { text: "A duplicate prompt 'summarise_contract_copy.md' with no version.", isIssue: true, explain: "FL-04: unclear which prompt is live." },
        { text: "retrieval_service.py has a clear name and reasonable size.", isIssue: false, explain: "Good example." },
      ],
    },
  },
];
