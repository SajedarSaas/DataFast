import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";

export const dynamic = "force-dynamic";

export default async function SharePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ realtime?: string; insights?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  return (
    <AnalyticsDashboard
      mode="share"
      shareId={id}
      initialRealtime={sp.realtime === "1"}
      initialInsights={sp.insights !== "0"}
    />
  );
}
