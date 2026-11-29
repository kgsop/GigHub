import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { projectService } from "../../services/projectService";
import ProjectCard from "../../components/cards/ProjectCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import { extractErrorMessage } from "../../utils/formatters";

export default function FreelancerCompletedProjects() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userId = user?.id || user?._id;

  const fetchCompleted = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await projectService.getProjects({
        status: "completed",
        limit: 50,
      });
      const mine = (res.projects || []).filter(
        (p) =>
          p.assignedFreelancer === userId ||
          p.assignedFreelancer?._id === userId
      );
      setProjects(mine);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load completed projects."));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchCompleted();
  }, [fetchCompleted]);

  if (loading) return <LoadingSpinner label="Loading completed projects..." />;
  if (error) return <ErrorState message={error} onRetry={fetchCompleted} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Completed Projects
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          History of projects you have successfully delivered.
        </p>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No completed projects yet"
          description="Completed contracts will appear here once you mark an active project as completed."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {projects.map((project, idx) => (
            <ProjectCard
              key={project._id}
              project={project}
              index={idx}
              onViewDetails={(p) => navigate(`/freelancer/projects/${p._id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
