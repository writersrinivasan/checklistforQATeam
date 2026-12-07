import { Suspense } from "react";
import { ProjectOverview } from "@/components/ProjectOverview";
import { Loading } from "@/components/ui";

type Params = Promise<{ id: string }>;

async function Inner({ params }: { params: Params }) {
  const { id } = await params;
  return <ProjectOverview id={id} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Loading />}>
      <Inner params={params} />
    </Suspense>
  );
}
