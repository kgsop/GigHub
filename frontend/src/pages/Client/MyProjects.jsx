import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, PlusCircle, FolderKanban } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { projectService } from "../../services/projectService";
import SearchBar from "../../components/common/SearchBar";
import FilterPanel from "../../components/common/FilterPanel";
import Pagination from "../../components/common/Pagination";
import ProjectCard from "../../components/cards/ProjectCard";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import ConfirmationDialog from "../../components/common/ConfirmationDialog";
import { extractErrorMessage } from "../../utils/formatters";

const DEFAULT_FILTERS = {
  search: "",
  skills: "",
  minBudget: "",
  maxBudget: "",
  status: "",
  sort: "newest",
};

const PAGE_SIZE = 6;

export default function MyProjects() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [allMine, setAllMine] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const userId = user?.id || user?._id;

  const fetchMyProjects = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await projectService.getProjects({
        ...filters,
        limit: 50,
      });
      const mine = (res.projects || []).filter(
        (p) => p.client?._id === userId || p.client === userId
      );
      setAllMine(mine);
      setPage(1);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load your projects."));
    } finally {
      setLoading(false);
    }
  }, [filters, userId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMyProjects();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchMyProjects]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await projectService.deleteProject(deleteTarget._id);
      toast.success("Project deleted successfully.");
      setDeleteTarget(null);
      fetchMyProjects();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to delete project."));
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(allMine.length / PAGE_SIZE));
  const pagedProjects = allMine.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">My Projects</h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Manage all projects you&apos;ve posted on GigHub.
          </p>
        </div>
        <Button onClick={() => navigate("/client/post-project")}>
          <PlusCircle className="h-4 w-4" />
          Post a Project
        </Button>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <SearchBar
            value={filters.search}
            onChange={(val) => setFilters((p) => ({ ...p, search: val }))}
            placeholder="Search your projects..."
          />
          <select
            value={filters.sort}
            onChange={(e) => setFilters((p) => ({ ...p, sort: e.target.value }))}
            className="rounded-xl border border-white/10 bg-abyss/80 px-4 py-2.5 text-sm text-ink-primary focus:border-cyan/60 focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="budget_desc">Budget: High to Low</option>
            <option value="budget_asc">Budget: Low to High</option>
          </select>
        </div>

        <FilterPanel onReset={() => setFilters(DEFAULT_FILTERS)}>
          <input
            type="text"
            value={filters.skills}
            onChange={(e) => setFilters((p) => ({ ...p, skills: e.target.value }))}
            placeholder="Skills (e.g. React)"
            className="rounded-xl border border-white/10 bg-abyss/80 px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-cyan/60 focus:outline-none"
          />
          <input
            type="number"
            min="0"
            value={filters.minBudget}
            onChange={(e) => setFilters((p) => ({ ...p, minBudget: e.target.value }))}
            placeholder="Min Budget ($)"
            className="rounded-xl border border-white/10 bg-abyss/80 px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-cyan/60 focus:outline-none"
          />
          <input
            type="number"
            min="0"
            value={filters.maxBudget}
            onChange={(e) => setFilters((p) => ({ ...p, maxBudget: e.target.value }))}
            placeholder="Max Budget ($)"
            className="rounded-xl border border-white/10 bg-abyss/80 px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-cyan/60 focus:outline-none"
          />
          <select
            value={filters.status}
            onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
            className="rounded-xl border border-white/10 bg-abyss/80 px-3.5 py-2.5 text-sm text-ink-primary focus:border-cyan/60 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </FilterPanel>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your projects..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchMyProjects} />
      ) : allMine.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description="Post your first project to start receiving proposals from freelancers."
          action={
            <Button onClick={() => navigate("/client/post-project")}>
              Post a Project
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {pagedProjects.map((project, idx) => (
              <ProjectCard
                key={project._id}
                project={project}
                index={idx}
                onViewDetails={(p) => navigate(`/client/projects/${p._id}`)}
                actionSlot={
                  project.status === "open" ? (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setDeleteTarget(project)}
                      aria-label="Delete project"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  ) : null
                }
              />
            ))}
          </div>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        variant="danger"
        title="Delete Open Project?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Project"
      />
    </div>
  );
}
