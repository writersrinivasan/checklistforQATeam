import { Suspense } from "react";
import { EditProjectPage } from "@/components/ProjectForm";
import { Loading } from "@/components/ui";

type Params = Promise<{ id: string }>;

async function Inner({ params }: { params: Params }) {
  const { id } = await params;
  return <EditProjectPage id={id} />;
}

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Loading />}>
      <Inner params={params} />
    </Suspense>
  );
}
