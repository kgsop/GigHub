import { useEffect, useState } from "react";
import { Star, Info, Award } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { reviewService } from "../../services/reviewService";
import { dashboardService } from "../../services/dashboardService";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import StatusBadge from "../../components/common/StatusBadge";
import { formatDate, getInitials } from "../../utils/formatters";

export default function FreelancerProfile() {
  const { user } = useAuth();
  const [rating, setRating] = useState({ averageRating: 0, totalReviews: 0 });
  const [reviews, setReviews] = useState([]);
  const [completedCount, setCompletedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const userId = user?.id || user?._id;

  useEffect(() => {
    let active = true;
    const loadProfileExtras = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }
      try {
        const [ratingRes, reviewsRes, dashRes] = await Promise.all([
          reviewService.getFreelancerRating(userId),
          reviewService.getFreelancerReviews(userId),
          dashboardService.getFreelancerDashboard(),
        ]);
        if (active) {
          setRating({
            averageRating: ratingRes.averageRating || 0,
            totalReviews: ratingRes.totalReviews || 0,
          });
          setReviews(reviewsRes.reviews || []);
          setCompletedCount(dashRes.completedProjects || 0);
        }
      } catch {
        // Non-fatal
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfileExtras();
    return () => {
      active = false;
    };
  }, [userId]);

  if (loading) return <LoadingSpinner label="Loading your profile..." />;

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient font-display text-xl font-bold text-white shadow-neon">
              {getInitials(user?.name)}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-2xl font-bold text-white">
                  {user?.name}
                </h2>
                <StatusBadge status={user?.role} />
              </div>
              <p className="mt-1 text-sm text-ink-secondary">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-center">
              <div className="flex items-center justify-center gap-1 font-display text-xl font-bold text-amber-300">
                <Star className="h-4 w-4 fill-amber-300" />
                {Number(rating.averageRating).toFixed(1)}
              </div>
              <p className="text-[11px] text-ink-secondary">
                {rating.totalReviews} reviews
              </p>
            </div>
            <div className="rounded-2xl border border-cyan/30 bg-cyan/10 px-4 py-2.5 text-center">
              <div className="flex items-center justify-center gap-1 font-display text-xl font-bold text-cyan">
                <Award className="h-4 w-4" />
                {completedCount}
              </div>
              <p className="text-[11px] text-ink-secondary">Completed</p>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Bio
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-primary/90">
              {user?.bio || "No bio provided at registration."}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Skills
            </h3>
            {Array.isArray(user?.skills) && user.skills.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {user.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-xl border border-purple/30 bg-purple/10 px-3 py-1 text-xs font-semibold text-purple-glow"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-sm text-ink-secondary">No skills listed.</p>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/10 bg-abyss/70 p-4 text-xs text-ink-secondary">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan" />
          <span>
            Profile editing is unavailable because the backend currently provides{" "}
            <code className="text-cyan">GET /api/users/profile</code> without an update endpoint.
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-display text-xl font-bold text-white">
          Received Reviews ({reviews.length})
        </h3>
        {reviews.length === 0 ? (
          <div className="glass-card rounded-2xl p-6 text-sm text-ink-secondary">
            You haven&apos;t received any client reviews yet.
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev._id} className="glass-card rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">
                      {rev.client?.name || "Client"}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {rev.project?.title || "Project"} • {formatDate(rev.createdAt)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-amber-300" />
                    {rev.rating}/5
                  </span>
                </div>
                {rev.comment && (
                  <p className="mt-2.5 text-sm text-ink-secondary">{rev.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
