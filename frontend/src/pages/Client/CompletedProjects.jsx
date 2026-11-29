import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Star } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { projectService } from "../../services/projectService";
import { reviewService } from "../../services/reviewService";
import ProjectCard from "../../components/cards/ProjectCard";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import FormInput from "../../components/common/FormInput";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import { extractErrorMessage } from "../../utils/formatters";

export default function ClientCompletedProjects() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
        (p) => p.client?._id === userId || p.client === userId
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

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;

    setSubmitting(true);
    try {
      await reviewService.createReview(reviewTarget._id, {
        rating: Number(rating),
        comment: comment.trim(),
      });
      toast.success("Review submitted successfully!");
      setReviewTarget(null);
      setRating(5);
      setComment("");
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to submit review."));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading completed projects..." />;
  if (error) return <ErrorState message={error} onRetry={fetchCompleted} />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Completed Projects
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Completed projects delivered by your freelancers. Leave a review to rate their work.
        </p>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No completed projects yet"
          description="Once an assigned freelancer marks a project as completed, it will appear here for review."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {projects.map((project, idx) => (
            <ProjectCard
              key={project._id}
              project={project}
              index={idx}
              onViewDetails={(p) => navigate(`/client/projects/${p._id}`)}
              actionSlot={
                <Button
                  size="sm"
                  onClick={() => {
                    setReviewTarget(project);
                    setRating(5);
                    setComment("");
                  }}
                >
                  <Star className="h-3.5 w-3.5" />
                  Review Freelancer
                </Button>
              }
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Review Freelancer"
        subtitle={`Project: ${reviewTarget?.title || ""}`}
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Rating (1 to 5 Stars) <span className="text-pink">*</span>
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRating(num)}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all ${
                    num <= rating
                      ? "border-amber-400/60 bg-amber-500/20 text-amber-300"
                      : "border-white/10 bg-abyss text-ink-secondary hover:border-white/25"
                  }`}
                  aria-label={`Rate ${num} stars`}
                >
                  <Star
                    className={`h-5 w-5 ${
                      num <= rating ? "fill-amber-300" : ""
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-semibold text-white">
                {rating} / 5
              </span>
            </div>
          </div>

          <FormInput
            label="Review Comment"
            name="comment"
            as="textarea"
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience working with this freelancer..."
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setReviewTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit Review
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
