import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import SearchBar from "../../components/common/SearchBar";
import FilterPanel from "../../components/common/FilterPanel";
import Pagination from "../../components/common/Pagination";
import FreelancerCard from "../../components/cards/FreelancerCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import { userService } from "../../services/userService";
import { extractErrorMessage } from "../../utils/formatters";

const DEFAULT_FILTERS = {
  name: "",
  skills: "",
  minRating: "",
  sort: "rating_desc",
  page: 1,
  limit: 9,
};

export default function PublicFreelancersPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [data, setData] = useState({
    freelancers: [],
    totalPages: 1,
    currentPage: 1,
    totalFreelancers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchFreelancers = useCallback(async (params) => {
    setLoading(true);
    setError("");
    try {
      const res = await userService.searchFreelancers(params);
      setData({
        freelancers: res.freelancers || [],
        totalPages: res.totalPages || 1,
        currentPage: res.currentPage || 1,
        totalFreelancers: res.totalFreelancers || 0,
      });
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load freelancers."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFreelancers(filters);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters, fetchFreelancers]);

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
            Verified Talent
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Find <span className="gradient-text">Freelancers</span>
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Discover specialists by name, skills, and verified client ratings.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <SearchBar
              value={filters.name}
              onChange={(val) => updateFilter("name", val)}
              placeholder="Search freelancers by name..."
            />
            <select
              value={filters.sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              aria-label="Sort freelancers"
              className="rounded-xl border border-white/10 bg-abyss/80 px-4 py-2.5 text-sm text-ink-primary focus:border-cyan/60 focus:outline-none"
            >
              <option value="rating_desc">Highest Rated</option>
              <option value="rating_asc">Lowest Rated</option>
              <option value="newest">Newest Members</option>
              <option value="oldest">Earliest Members</option>
            </select>
          </div>

          <FilterPanel onReset={() => setFilters(DEFAULT_FILTERS)}>
            <input
              type="text"
              value={filters.skills}
              onChange={(e) => updateFilter("skills", e.target.value)}
              placeholder="Skills (e.g. React, MongoDB)"
              className="rounded-xl border border-white/10 bg-abyss/80 px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-cyan/60 focus:outline-none sm:col-span-2"
            />
            <select
              value={filters.minRating}
              onChange={(e) => updateFilter("minRating", e.target.value)}
              aria-label="Minimum rating"
              className="rounded-xl border border-white/10 bg-abyss/80 px-3.5 py-2.5 text-sm text-ink-primary focus:border-cyan/60 focus:outline-none sm:col-span-2"
            >
              <option value="">Any Rating</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4">4.0+ Stars</option>
              <option value="3">3.0+ Stars</option>
            </select>
          </FilterPanel>
        </div>

        <div className="mt-8">
          {loading ? (
            <LoadingSpinner label="Searching freelancers..." />
          ) : error ? (
            <ErrorState message={error} onRetry={() => fetchFreelancers(filters)} />
          ) : data.freelancers.length === 0 ? (
            <EmptyState
              title="No freelancers found"
              description="Try broadening your skill tags or lowering the minimum rating filter."
            />
          ) : (
            <>
              <p className="mb-4 text-xs font-medium text-ink-secondary">
                Showing {data.freelancers.length} of {data.totalFreelancers} freelancers
              </p>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {data.freelancers.map((freelancer, idx) => (
                  <FreelancerCard
                    key={freelancer._id}
                    freelancer={freelancer}
                    index={idx}
                    onViewProfile={(f) =>
                      navigate(`/freelancers/${f._id}`, { state: { freelancer: f } })
                    }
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
