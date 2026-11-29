import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { projectService } from "../../services/projectService";
import ProjectCard from "../../components/cards/ProjectCard";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import ConfirmationDialog from "../../components/common/ConfirmationDialog";
import { extractErrorMessage } from "../../utils/formatters";

export default function ActiveProjects() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmProject, setConfirmProject] = useState(null);
  const [completing, setCompleting] = useState(false);

  const userId = user?.id || user?._id;

  const fetchActiveProjects = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await projectService.getProjects({
        status: "in progress",
        limit: 50,
      });
      const assigned = (res.projects || []).filter(
        (p) =>
          p.assignedFreelancer === userId ||
          p.assignedFreelancer?._id === userId
      );
      setProjects(assigned);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load active projects."));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchActiveProjects();
  }, [fetchActiveProjects]);

  const handleMarkComplete = async () => {
    if (!confirmProject) return;
    setCompleting(true);
    try {
      await projectService.completeProject(confirmProject._id);
      toast.success("Project marked as completed!");
      setConfirmProject(null);
      fetchActiveProjects();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to complete project."));
    } finally {
      setCompleting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading active projects..." />;
  if (error) return <ErrorState message={error} onRetry={fetchActiveProjects} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Active Projects
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Projects currently assigned to you and in progress. Mark them completed when delivered.
        </p>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No active projects"
          description="Once a client accepts your proposal, the project will appear here."
          action={
            <Button onClick={() => navigate("/freelancer/projects")}>
              Explore Open Projects
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {projects.map((project, idx) => (
            <ProjectCard
              key={project._id}
              project={project}
              index={idx}
              onViewDetails={(p) => navigate(`/freelancer/projects/${p._id}`)}
              actionSlot={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setConfirmProject(project)}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark Completed
                </Button>
              }
            />
          ))}
        </div>
      )}

      <ConfirmationDialog
        isOpen={Boolean(confirmProject)}
        onClose={() => setConfirmProject(null)}
        onConfirm={handleMarkComplete}
        loading={completing}
        title="Mark Project as Completed?"
        message={`Are you sure you want to mark "${confirmProject?.title}" as completed? This allows the client to submit a review.`}
        confirmLabel="Yes, Complete Project"
      />
    </div>
  );
}
