import { Suspense } from "react";
import { PhaseRunner } from "@/components/PhaseRunner";
import { Loading } from "@/components/ui";

type Params = Promise<{ id: string; phaseId: string }>;

async function Inner({ params }: { params: Params }) {
  const { id, phaseId } = await params;
  return <PhaseRunner id={id} phaseId={phaseId} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Loading />}>
      <Inner params={params} />
    </Suspense>
  );
}
