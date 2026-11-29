import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Clock,
  CheckCircle2,
  Briefcase,
  Award,
  Star,
  Compass,
} from "lucide-react";
import StatCard from "../../components/common/StatCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import { dashboardService } from "../../services/dashboardService";
import { extractErrorMessage } from "../../utils/formatters";

export default function FreelancerOverview() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await dashboardService.getFreelancerDashboard();
      setStats(data);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load freelancer analytics."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading) return <LoadingSpinner label="Loading freelancer analytics..." />;
  if (error) return <ErrorState message={error} onRetry={loadStats} />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Freelancer Overview
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Real-time metrics across your proposals, active contracts, and client reviews.
          </p>
        </div>
        <Button onClick={() => navigate("/freelancer/projects")}>
          <Compass className="h-4 w-4" />
          Browse Projects
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Proposals"
          value={stats?.totalProposals ?? 0}
          icon={FileText}
          accent="purple"
        />
        <StatCard
          title="Pending Proposals"
          value={stats?.pendingProposals ?? 0}
          icon={Clock}
          accent="cyan"
        />
        <StatCard
          title="Accepted Proposals"
          value={stats?.acceptedProposals ?? 0}
          subtitle={`${stats?.rejectedProposals ?? 0} rejected`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Active Projects"
          value={stats?.activeProjects ?? 0}
          icon={Briefcase}
          accent="purple"
        />
        <StatCard
          title="Completed Projects"
          value={stats?.completedProjects ?? 0}
          icon={Award}
          accent="cyan"
        />
        <StatCard
          title="Average Rating"
          value={`${Number(stats?.averageRating ?? 0).toFixed(1)} / 5`}
          subtitle={`${stats?.totalReviews ?? 0} total reviews`}
          icon={Star}
          accent="pink"
        />
      </div>
    </div>
  );
}
