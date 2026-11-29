import { useEffect, useState } from "react";
import {
  Users,
  Briefcase,
  Code2,
  FolderKanban,
  FileText,
  CheckCircle2,
  Star,
  Info,
} from "lucide-react";
import StatCard from "../../components/common/StatCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ErrorState from "../../components/common/ErrorState";
import { dashboardService } from "../../services/dashboardService";
import { extractErrorMessage } from "../../utils/formatters";

export default function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await dashboardService.getAdminDashboard();
      setStats(data);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load admin analytics."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) return <LoadingSpinner label="Loading platform analytics..." />;
  if (error) return <ErrorState message={error} onRetry={loadStats} />;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Platform Overview
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Live marketplace-wide telemetry powered by MongoDB aggregation.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Users"
          value={stats?.totalUsers ?? 0}
          icon={Users}
          accent="purple"
        />
        <StatCard
          title="Total Clients"
          value={stats?.totalClients ?? 0}
          icon={Briefcase}
          accent="cyan"
        />
        <StatCard
          title="Total Freelancers"
          value={stats?.totalFreelancers ?? 0}
          icon={Code2}
          accent="pink"
        />
        <StatCard
          title="Total Projects"
          value={stats?.totalProjects ?? 0}
          icon={FolderKanban}
          accent="purple"
        />
        <StatCard
          title="Total Proposals"
          value={stats?.totalProposals ?? 0}
          icon={FileText}
          accent="cyan"
        />
        <StatCard
          title="Completed Projects"
          value={stats?.totalCompletedProjects ?? 0}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Total Reviews"
          value={stats?.totalReviews ?? 0}
          icon={Star}
          accent="pink"
        />
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-abyss/70 p-4 text-xs text-ink-secondary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan" />
        <span>
          Platform metrics are fetched directly from{" "}
          <code className="text-cyan">GET /api/dashboard/admin</code>. User moderation,
          project deletion overrides, and recent activity feed endpoints are not exposed
          by the current backend.
        </span>
      </div>
    </div>
  );
}
