import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, ArrowUpRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { projectService } from "../../services/projectService";
import { userService } from "../../services/userService";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import { extractErrorMessage, formatCurrency, getInitials } from "../../utils/formatters";

export default function HiredFreelancers() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [hires, setHires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userId = user?.id || user?._id;

  const loadHired = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [projRes, freeRes] = await Promise.all([
        projectService.getProjects({ limit: 50 }),
        userService.searchFreelancers({ limit: 50 }),
      ]);

      const freelancerMap = new Map();
      (freeRes.freelancers || []).forEach((f) => {
        freelancerMap.set(f._id, f);
      });

      const mineWithHires = (projRes.projects || [])
        .filter(
          (p) =>
            (p.client?._id === userId || p.client === userId) &&
            Boolean(p.assignedFreelancer)
        )
        .map((p) => {
          const fid =
            typeof p.assignedFreelancer === "object"
              ? p.assignedFreelancer._id
              : p.assignedFreelancer;
          return {
            project: p,
            freelancer: freelancerMap.get(fid) || { _id: fid, name: "Assigned Freelancer" },
          };
        });

      setHires(mineWithHires);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load hired freelancers."));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadHired();
  }, [loadHired]);

  if (loading) return <LoadingSpinner label="Loading hired freelancers..." />;
  if (error) return <ErrorState message={error} onRetry={loadHired} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Hired Freelancers
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Freelancers currently or previously assigned to your projects.
        </p>
      </div>

      {hires.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No hired freelancers yet"
          description="Accept a proposal on one of your open projects to hire a freelancer."
          action={
            <Button onClick={() => navigate("/client/proposals")}>
              Review Proposals
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {hires.map(({ project, freelancer }) => (
            <div key={project._id} className="glass-card rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gradient font-display text-sm font-bold text-white">
                    {getInitials(freelancer.name)}
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {freelancer.name}
                    </h3>
                    <p className="text-xs text-ink-secondary">
                      Project: {project.title}
                    </p>
                  </div>
                </div>
                <StatusBadge status={project.status} />
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-ink-secondary">
                <span>Budget: <strong className="text-cyan">{formatCurrency(project.budget)}</strong></span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    navigate(`/freelancers/${freelancer._id}`, {
                      state: { freelancer },
                    })
                  }
                >
                  View Profile
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
