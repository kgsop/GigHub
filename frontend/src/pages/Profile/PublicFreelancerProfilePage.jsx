import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Star, MessageSquare } from "lucide-react";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ErrorState from "../../components/common/ErrorState";
import EmptyState from "../../components/common/EmptyState";
import { reviewService } from "../../services/reviewService";
import { userService } from "../../services/userService";
import { extractErrorMessage, formatDate, getInitials } from "../../utils/formatters";

export default function PublicFreelancerProfilePage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [freelancer, setFreelancer] = useState(location.state?.freelancer || null);
  const [ratingInfo, setRatingInfo] = useState({ averageRating: 0, totalReviews: 0 });
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const [reviewsRes, ratingRes] = await Promise.all([
          reviewService.getFreelancerReviews(id),
          reviewService.getFreelancerRating(id),
        ]);

        if (active) {
          setReviews(reviewsRes.reviews || []);
          setRatingInfo({
            averageRating: ratingRes.averageRating || 0,
            totalReviews: ratingRes.totalReviews || 0,
          });
        }

        if (!freelancer) {
          const listRes = await userService.searchFreelancers({ limit: 50 });
          const match = (listRes.freelancers || []).find((f) => f._id === id);
          if (active && match) setFreelancer(match);
        }
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, "Failed to load freelancer profile."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, [id, freelancer]);

  return (
    <div className="min-h-screen bg-void text-ink-primary flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-28 pb-16 sm:px-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-ink-secondary hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {loading ? (
          <LoadingSpinner label="Loading freelancer profile..." />
        ) : error ? (
          <ErrorState message={error} />
        ) : (
          <div className="space-y-8">
            <div className="glass-card rounded-3xl p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient font-display text-xl font-bold text-white shadow-neon">
                    {getInitials(freelancer?.name || "FL")}
                  </div>
                  <div>
                    <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                      {freelancer?.name || "Freelancer Profile"}
                    </h1>
                    <p className="mt-1 text-sm text-ink-secondary">
                      Member since {formatDate(freelancer?.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-center">
                  <div className="flex items-center justify-center gap-1.5 font-display text-2xl font-bold text-amber-300">
                    <Star className="h-5 w-5 fill-amber-300" />
                    {Number(ratingInfo.averageRating).toFixed(1)}
                  </div>
                  <p className="text-xs text-ink-secondary">
                    {ratingInfo.totalReviews} {ratingInfo.totalReviews === 1 ? "review" : "reviews"}
                  </p>
                </div>
              </div>

              {freelancer?.bio && (
                <p className="mt-5 text-sm leading-relaxed text-ink-primary/90">
                  {freelancer.bio}
                </p>
              )}

              {Array.isArray(freelancer?.skills) && freelancer.skills.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {freelancer.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-xl border border-purple/30 bg-purple/10 px-3 py-1 text-xs font-semibold text-purple-glow"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-white">
                Client Reviews ({reviews.length})
              </h2>
              {reviews.length === 0 ? (
                <EmptyState
                  icon={MessageSquare}
                  title="No reviews yet"
                  description="This freelancer hasn't received any client reviews yet."
                />
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="glass-card rounded-2xl p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-white">
                            {rev.client?.name || "Verified Client"}
                          </p>
                          <p className="text-xs text-ink-secondary">
                            Project: {rev.project?.title || "Completed Project"} • {formatDate(rev.createdAt)}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-300">
                          <Star className="h-3.5 w-3.5 fill-amber-300" />
                          {rev.rating}/5
                        </span>
                      </div>
                      {rev.comment && (
                        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                          {rev.comment}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
