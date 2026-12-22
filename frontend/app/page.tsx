import { AuthGuard } from "@/components/auth-guard";
import { WorkspaceDashboard } from "@/components/workspace-dashboard";

export default function Home() {
  return (
    <AuthGuard>
      <WorkspaceDashboard />
    </AuthGuard>
  );
}
