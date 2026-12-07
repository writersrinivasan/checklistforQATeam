import { PageTitle } from "@/components/ui";
import { LabsList } from "@/components/LabsList";

export default function LabsPage() {
  return (
    <div>
      <PageTitle
        title="Hands-on labs"
        subtitle="18 practice exercises built on realistic artifacts: charters, architecture notes, code, prompts, RAG test logs, MCP inventories, traces, eval reports, pipelines and decks. Read the artifact, spot the real issues, check your answers."
      />
      <LabsList />
    </div>
  );
}
