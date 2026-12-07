import type { Phase, PhaseGroup } from "@/lib/types";
import { planDesignPhases } from "./phases-plan-design";
import { buildPhases } from "./phases-build";
import { verifyPhases } from "./phases-verify";
import { communicatePhases } from "./phases-communicate";

export const PHASES: Phase[] = [
  ...planDesignPhases,
  ...buildPhases,
  ...verifyPhases,
  ...communicatePhases,
].sort((a, b) => a.num - b.num);

export const GROUPS: PhaseGroup[] = ["Plan & Design", "Build", "Verify & Operate", "Communicate"];

export function getPhase(id: string): Phase | undefined {
  return PHASES.find((p) => p.id === id);
}

export const TOTAL_CHECKS = PHASES.reduce((n, p) => n + p.checklist.length, 0);

/** Project templates: which phases are in scope for common project types. */
export const PROJECT_TEMPLATES: { name: string; description: string; phases: string[] }[] = [
  {
    name: "Full Agentic AI Product",
    description: "End-to-end review of a production agentic AI product (all 18 phases).",
    phases: PHASES.map((p) => p.id),
  },
  {
    name: "RAG Chatbot / Knowledge Assistant",
    description: "Q&A assistant answering from company documents.",
    phases: [
      "planning", "architecture", "design", "folder-structure", "file-structure", "coding",
      "prompt-library", "rag", "guardrails", "testing", "evals", "observability", "cicd",
      "e2e-pipeline", "quality-docs", "presentation",
    ],
  },
  {
    name: "Multi-Agent Workflow",
    description: "Several agents with tools (MCP) automating a business process.",
    phases: PHASES.map((p) => p.id),
  },
  {
    name: "MCP / Tool Integration",
    description: "Connecting AI to internal systems through MCP servers or tools.",
    phases: [
      "planning", "architecture", "design", "coding", "mcp", "guardrails", "testing",
      "observability", "cicd", "quality-docs", "presentation",
    ],
  },
  {
    name: "Quick Health Check (Lite)",
    description: "Half-day check when many projects arrive at once — highest-risk areas only.",
    phases: ["planning", "architecture", "prompt-library", "guardrails", "evals", "observability", "quality-docs"],
  },
];

export const GLOSSARY: { term: string; meaning: string }[] = [
  { term: "Agent", meaning: "An AI program that can plan steps and take actions (use tools) to reach a goal, not just answer a question." },
  { term: "Agentic AI", meaning: "Systems where one or more AI agents work semi-independently: deciding, using tools and handing work to each other." },
  { term: "LLM (Large Language Model)", meaning: "The AI 'brain' that reads and writes text, e.g. Claude, GPT, Gemini, Llama." },
  { term: "Prompt", meaning: "The instructions and context given to the AI. A 'system prompt' is the standing instruction that defines the agent's role and rules." },
  { term: "Prompt library", meaning: "A managed, versioned collection of all prompts used by a product." },
  { term: "Token", meaning: "A small piece of text (~¾ of a word). AI providers charge per token, so tokens = cost." },
  { term: "Hallucination", meaning: "When the AI states something false with confidence." },
  { term: "RAG (Retrieval-Augmented Generation)", meaning: "The AI first searches company documents, then answers using what it found — an 'open-book exam'." },
  { term: "Vector database", meaning: "A special search index that finds text by meaning rather than exact words. Used for RAG." },
  { term: "Chunking", meaning: "Cutting documents into small pieces so the right piece can be found and given to the AI." },
  { term: "Embedding", meaning: "Converting text into numbers that capture meaning, so similar texts can be found." },
  { term: "Grounded / faithful answer", meaning: "An answer fully supported by the retrieved source documents." },
  { term: "MCP (Model Context Protocol)", meaning: "An open standard — a 'universal socket' — for connecting AI applications to tools and data sources through MCP servers." },
  { term: "Tool / function calling", meaning: "The AI asking the system to run an action, e.g. 'search_orders' or 'send_email'." },
  { term: "Orchestration", meaning: "Coordinating several agents/steps: who runs when, what is passed on, and when to stop." },
  { term: "Human-in-the-loop (HITL)", meaning: "A person reviews or approves before the AI's action takes effect." },
  { term: "Guardrails", meaning: "Automatic checks on AI inputs and outputs that block attacks, harmful content or data leaks." },
  { term: "Prompt injection", meaning: "An attack where text (from a user, document or website) tries to override the AI's instructions." },
  { term: "Red-teaming", meaning: "Deliberately attacking the AI to find weaknesses before real attackers do." },
  { term: "PII", meaning: "Personally Identifiable Information — names, emails, phone numbers, IDs, card numbers." },
  { term: "Evals", meaning: "Structured tests that score AI output quality against a dataset and thresholds." },
  { term: "Golden dataset", meaning: "A trusted set of test questions/tasks with expert-approved expected answers." },
  { term: "LLM-as-judge", meaning: "Using an AI model to grade another AI's answers. Must be checked against human grading." },
  { term: "Regression", meaning: "Something that used to work and now doesn't after a change." },
  { term: "Observability", meaning: "Being able to see inside a running system: logs, metrics, traces, dashboards and alerts." },
  { term: "Trace", meaning: "A step-by-step record of one request: what went in, which prompts, tools, documents, and what came out." },
  { term: "Latency / p95", meaning: "Response time. 'p95 = 4s' means 95% of requests finished within 4 seconds." },
  { term: "SLO", meaning: "Service Level Objective — a target such as '99.5% uptime'." },
  { term: "CI/CD", meaning: "Continuous Integration / Continuous Delivery — the automated assembly line that builds, tests and releases changes." },
  { term: "Pull request (PR)", meaning: "A proposed change to code that others review before it's merged." },
  { term: "Repository (repo)", meaning: "The online folder (e.g. GitHub) holding the project's code, prompts, tests and history." },
  { term: "Static analysis / linter", meaning: "Tools that automatically scan code for errors and bad practices without running it." },
  { term: "Canary release", meaning: "Releasing a change to a small % of users first to check it's safe." },
  { term: "Rollback", meaning: "Undoing a release by returning to the previous version." },
  { term: "Kill switch", meaning: "A fast way to turn off an AI feature and fall back to a safe mode." },
  { term: "ADR", meaning: "Architecture Decision Record — a short note of an important design decision and why it was made." },
  { term: "DPIA", meaning: "Data Protection Impact Assessment — a privacy risk review required by many data protection laws." },
  { term: "OWASP Top 10 for LLM", meaning: "A widely used list of the 10 biggest security risks for AI/LLM applications." },
  { term: "RAG status (rating)", meaning: "Red / Amber / Green rating. Don't confuse it with RAG the AI technique!" },
];
