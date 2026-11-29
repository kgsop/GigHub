import { motion } from "framer-motion";

const ACCENTS = {
  purple: "from-purple/25 to-purple/5 text-purple-glow border-purple/25",
  cyan: "from-cyan/25 to-cyan/5 text-cyan border-cyan/25",
  pink: "from-pink/25 to-pink/5 text-pink-glow border-pink/25",
  emerald: "from-emerald-500/25 to-emerald-500/5 text-emerald-300 border-emerald-400/25",
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = "purple",
  className = "",
}) {
  const accentStyle = ACCENTS[accent] || ACCENTS.purple;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`glass-card rounded-2xl p-5 hover:border-white/20 transition-all duration-200 ${className}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            {title}
          </p>
          <p className="font-display text-3xl font-bold tracking-tight text-ink-primary">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-ink-secondary">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${accentStyle}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
