import { motion } from "framer-motion";
import { Calendar, DollarSign, ArrowUpRight, User } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import { formatCurrency, formatDate } from "../../utils/formatters";

export default function ProjectCard({
  project,
  onViewDetails,
  actionSlot = null,
  index = 0,
}) {
  const skills = Array.isArray(project?.skills) ? project.skills : [];
  const clientName =
    typeof project?.client === "object" ? project.client?.name : "Client";

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.24) }}
      className="neon-border-card group flex flex-col justify-between rounded-2xl p-5"
    >
      <div>
        <div className="mb-3 flex items-start justify-between gap-3">
          <StatusBadge status={project?.status || "open"} />
          <div className="flex items-center gap-1 rounded-lg border border-cyan/25 bg-cyan/10 px-2.5 py-1 text-xs font-bold text-cyan">
            <DollarSign className="h-3.5 w-3.5" />
            <span>{formatCurrency(project?.budget).replace("$", "")}</span>
          </div>
        </div>

        <h3 className="font-display text-lg font-bold text-ink-primary group-hover:text-cyan transition-colors line-clamp-2">
          {project?.title}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-ink-secondary line-clamp-3">
          {project?.description}
        </p>

        {skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-ink-primary/90"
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

      <div className="mt-5 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between text-xs text-ink-secondary">
          <span className="inline-flex items-center gap-1.5 truncate">
            <User className="h-3.5 w-3.5 text-purple-glow" />
            <span className="truncate">{clientName || "Verified Client"}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 shrink-0">
            <Calendar className="h-3.5 w-3.5 text-cyan" />
            {formatDate(project?.deadline)}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2">
          {onViewDetails && (
            <button
              type="button"
              onClick={() => onViewDetails(project)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-ink-primary transition-all hover:border-cyan/50 hover:bg-cyan/10 hover:text-cyan"
            >
              View Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
          {actionSlot}
        </div>
      </div>
    </motion.article>
  );
}
