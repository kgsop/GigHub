import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import SearchBar from "../../components/common/SearchBar";
import FilterPanel from "../../components/common/FilterPanel";
import Pagination from "../../components/common/Pagination";
import ProjectCard from "../../components/cards/ProjectCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import { projectService } from "../../services/projectService";
import { extractErrorMessage } from "../../utils/formatters";

const DEFAULT_FILTERS = {
  search: "",
  skills: "",
  minBudget: "",
  maxBudget: "",
  status: "",
  sort: "newest",
  page: 1,
  limit: 9,
};

export default function ExploreProjectsPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [data, setData] = useState({ projects: [], totalPages: 1, currentPage: 1, totalProjects: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProjects = useCallback(async (params) => {
    setLoading(true);
    setError("");
    try {
      const res = await projectService.getProjects(params);
      setData({
        projects: res.projects || [],
        totalPages: res.totalPages || 1,
        currentPage: res.currentPage || 1,
        totalProjects: res.totalProjects || 0,
      });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load projects."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProjects(filters);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters, fetchProjects]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === "page" ? value : 1,
    }));
  };

  return (
    <div className="min-h-screen bg-void text-ink-primary flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-28 pb-16 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan">
            Open Marketplace
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Explore <span className="gradient-text">Projects</span>
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Search live opportunities by keyword, budget range, skills, and status.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <SearchBar
              value={filters.search}
              onChange={(val) => updateFilter("search", val)}
              placeholder="Search projects by title or description..."
            />
            <select
              value={filters.sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              aria-label="Sort projects"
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
              onChange={(e) => updateFilter("skills", e.target.value)}
              placeholder="Skills (e.g. React, Node)"
              className="rounded-xl border border-white/10 bg-abyss/80 px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-cyan/60 focus:outline-none"
            />
            <input
              type="number"
              min="0"
              value={filters.minBudget}
              onChange={(e) => updateFilter("minBudget", e.target.value)}
              placeholder="Min Budget ($)"
              className="rounded-xl border border-white/10 bg-abyss/80 px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-cyan/60 focus:outline-none"
            />
            <input
              type="number"
              min="0"
              value={filters.maxBudget}
              onChange={(e) => updateFilter("maxBudget", e.target.value)}
              placeholder="Max Budget ($)"
              className="rounded-xl border border-white/10 bg-abyss/80 px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-cyan/60 focus:outline-none"
            />
            <select
              value={filters.status}
              onChange={(e) => updateFilter("status", e.target.value)}
              aria-label="Filter by status"
              className="rounded-xl border border-white/10 bg-abyss/80 px-3.5 py-2.5 text-sm text-ink-primary focus:border-cyan/60 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="in progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </FilterPanel>
        </div>

        <div className="mt-8">
          {loading ? (
            <LoadingSpinner label="Loading marketplace projects..." />
          ) : error ? (
            <ErrorState message={error} onRetry={() => fetchProjects(filters)} />
          ) : data.projects.length === 0 ? (
            <EmptyState
              title="No projects found"
              description="Try adjusting your search keywords or clearing some filters."
            />
          ) : (
            <>
              <p className="mb-4 text-xs font-medium text-ink-secondary">
                Showing {data.projects.length} of {data.totalProjects} projects
              </p>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {data.projects.map((project, idx) => (
                  <ProjectCard
                    key={project._id}
                    project={project}
                    index={idx}
                    onViewDetails={(p) => navigate(`/projects/${p._id}`)}
                  />
                ))}
              </div>
              <Pagination
                className="mt-10"
                currentPage={data.currentPage}
                totalPages={data.totalPages}
                onPageChange={(p) => updateFilter("page", p)}
              />
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
