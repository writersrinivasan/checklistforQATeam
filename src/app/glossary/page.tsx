import { GLOSSARY } from "@/data/phases";
import { PageTitle } from "@/components/ui";

export default function GlossaryPage() {
  const terms = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term));
  return (
    <div>
      <PageTitle title="Glossary" subtitle="AI and engineering terms explained in everyday language. Keep this open during review meetings." />
      <div className="grid gap-3 md:grid-cols-2">
        {terms.map((g) => (
          <div key={g.term} className="card p-4">
            <div className="font-semibold text-indigo-700">{g.term}</div>
            <p className="mt-1 text-sm text-slate-700">{g.meaning}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
