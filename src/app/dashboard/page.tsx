import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/signin");
  }
  return <AnalyticsDashboard mode="auth" />;
}
