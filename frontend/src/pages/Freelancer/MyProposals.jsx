import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, ArrowUpRight, DollarSign, Clock } from "lucide-react";
import { dashboardService } from "../../services/dashboardService";
import { proposalService } from "../../services/proposalService";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import Pagination from "../../components/common/Pagination";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { extractErrorMessage, formatCurrency, formatDate } from "../../utils/formatters";

export default function MyProposals() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [proposalsData, setProposalsData] = useState({
    proposals: [],
    totalProposals: 0,
    totalPages: 1,
    currentPage: 1,
  });
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProposals = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [statsRes, listRes] = await Promise.all([
        dashboardService.getFreelancerDashboard(),
        proposalService.getMyProposals({
          page,
          limit: 10,
          status: statusFilter || undefined,
        }),
      ]);

      setSummary(statsRes);
      setProposalsData({
        proposals: listRes.proposals || [],
        totalProposals: listRes.totalProposals || 0,
        totalPages: listRes.totalPages || 1,
        currentPage: listRes.currentPage || 1,
      });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load your proposals."));
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  useEffect(() => {
    const handleSubmitted = () => {
      fetchProposals();
    };
    window.addEventListener("gighub:proposal-submitted", handleSubmitted);
    return () => {
      window.removeEventListener("gighub:proposal-submitted", handleSubmitted);
    };
  }, [fetchProposals]);

  if (loading) return <LoadingSpinner label="Loading your proposals..." />;
  if (error) return <ErrorState message={error} onRetry={fetchProposals} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">My Proposals</h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Track all proposals you&apos;ve submitted across marketplace projects.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter proposals by status"
          className="rounded-xl border border-white/15 bg-card px-4 py-2.5 text-sm font-medium text-white focus:border-cyan/60 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Live backend aggregate counts */}
      {summary && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="glass-card rounded-2xl p-4">
            <p className="text-xs text-ink-secondary">Total Submitted</p>
            <p className="mt-1 font-display text-2xl font-bold text-white">
              {summary.totalProposals}
            </p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-xs text-amber-300">Pending</p>
            <p className="mt-1 font-display text-2xl font-bold text-white">
              {summary.pendingProposals}
            </p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-xs text-emerald-300">Accepted</p>
            <p className="mt-1 font-display text-2xl font-bold text-white">
              {summary.acceptedProposals}
            </p>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <p className="text-xs text-pink-glow">Rejected</p>
            <p className="mt-1 font-display text-2xl font-bold text-white">
              {summary.rejectedProposals}
            </p>
          </div>
        </div>
      )}

      {proposalsData.proposals.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={statusFilter ? `No ${statusFilter} proposals` : "No proposals submitted yet"}
          description={
            statusFilter
              ? "Try clearing the status filter to view all of your proposals."
              : "Explore open projects and submit your first proposal to get started."
          }
          action={
            <Button onClick={() => navigate("/freelancer/projects")}>
              Browse Open Projects
            </Button>
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {proposalsData.proposals.map((item) => {
              const project = item.project || {};
              const skills = Array.isArray(project.skills) ? project.skills : [];

              return (
                <div
                  key={item._id}
                  className="glass-card rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-display text-lg font-bold text-white">
                          {project.title || "Unavailable Project"}
                        </h3>
                        <StatusBadge status={item.status} />
                        {project.status && <StatusBadge status={project.status} />}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-ink-secondary">
                        <span className="inline-flex items-center gap-1 text-cyan">
                          <DollarSign className="h-3.5 w-3.5" />
                          Proposed: <strong className="text-white">{formatCurrency(item.proposedBudget)}</strong>
                        </span>
                        {project.budget !== undefined && (
                          <span>
                            Project Budget: <strong className="text-white">{formatCurrency(project.budget)}</strong>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-purple-glow" />
                          {item.estimatedDays} days
                        </span>
                        <span>Submitted {formatDate(item.createdAt)}</span>
                      </div>
                    </div>

                    {project._id && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(`/freelancer/projects/${project._id}`)}
                      >
                        View Project
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>

                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-ink-secondary"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.coverLetter && (
                    <p className="rounded-xl border border-white/5 bg-abyss/70 p-3.5 text-sm leading-relaxed text-ink-primary/90">
                      {item.coverLetter}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <Pagination
            currentPage={proposalsData.currentPage}
            totalPages={proposalsData.totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
