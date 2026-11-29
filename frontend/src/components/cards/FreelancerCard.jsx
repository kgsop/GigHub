import { motion } from "framer-motion";
import { Star, ArrowUpRight } from "lucide-react";
import { getInitials } from "../../utils/formatters";

export default function FreelancerCard({
  freelancer,
  onViewProfile,
  index = 0,
}) {
  const skills = Array.isArray(freelancer?.skills) ? freelancer.skills : [];
  const rating = Number(freelancer?.averageRating || 0).toFixed(1);
  const reviewsCount = Number(freelancer?.totalReviews || 0);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.24) }}
      className="neon-border-card group flex flex-col justify-between rounded-2xl p-5"
    >
      <div>
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-gradient font-display text-base font-bold text-white shadow-neon">
            {getInitials(freelancer?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-display text-lg font-bold text-ink-primary group-hover:text-cyan transition-colors">
              {freelancer?.name}
            </h3>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                {rating}
              </span>
              <span>({reviewsCount} {reviewsCount === 1 ? "review" : "reviews"})</span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-ink-secondary line-clamp-2">
          {freelancer?.bio || "Independent specialist ready for high-impact projects."}
        </p>

        {skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-purple/25 bg-purple/10 px-2.5 py-1 text-xs font-medium text-purple-glow"
              >
                {skill}
              </span>
            ))}
            {skills.length > 4 && (
              <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-ink-secondary">
                +{skills.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      {onViewProfile && (
        <div className="mt-5 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => onViewProfile(freelancer)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-ink-primary transition-all hover:border-purple/50 hover:bg-purple/15 hover:text-white"
          >
            View Profile
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </motion.article>
  );
}
