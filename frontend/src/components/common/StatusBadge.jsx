const STATUS_STYLES = {
  open: "bg-cyan/15 text-cyan border-cyan/35",
  "in progress": "bg-purple/20 text-purple-glow border-purple/40",
  completed: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  pending: "bg-amber-500/15 text-amber-300 border-amber-400/35",
  accepted: "bg-emerald-500/15 text-emerald-300 border-emerald-400/35",
  rejected: "bg-pink/15 text-pink-glow border-pink/35",
  client: "bg-purple/20 text-purple-glow border-purple/35",
  freelancer: "bg-cyan/15 text-cyan border-cyan/35",
  admin: "bg-pink/20 text-pink-glow border-pink/35",
};

export default function StatusBadge({ status, className = "" }) {
  const key = String(status || "").toLowerCase();
  const style =
    STATUS_STYLES[key] || "bg-white/10 text-ink-secondary border-white/15";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize tracking-wide ${style} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
