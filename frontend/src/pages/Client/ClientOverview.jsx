import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FolderKanban,
  FolderOpen,
  Clock,
  CheckCircle2,
  Inbox,
  PlusCircle,
} from "lucide-react";
import StatCard from "../../components/common/StatCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import { dashboardService } from "../../services/dashboardService";
import { extractErrorMessage } from "../../utils/formatters";

export default function ClientOverview() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await dashboardService.getClientDashboard();
      setStats(data);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load client analytics."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) return <LoadingSpinner label="Loading client analytics..." />;
  if (error) return <ErrorState message={error} onRetry={loadStats} />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Client Overview
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Track your posted projects, active hires, and incoming proposals.
          </p>
        </div>
        <Button onClick={() => navigate("/client/post-project")}>
          <PlusCircle className="h-4 w-4" />
          Post a Project
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Projects"
          value={stats?.totalProjects ?? 0}
          icon={FolderKanban}
          accent="purple"
        />
        <StatCard
          title="Open Projects"
          value={stats?.openProjects ?? 0}
          icon={FolderOpen}
          accent="cyan"
        />
        <StatCard
          title="In Progress"
          value={stats?.inProgressProjects ?? 0}
          icon={Clock}
          accent="purple"
        />
        <StatCard
          title="Completed Projects"
          value={stats?.completedProjects ?? 0}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Proposals Received"
          value={stats?.totalProposalsReceived ?? 0}
          icon={Inbox}
          accent="pink"
        />
      </div>
    </div>
  );
}
