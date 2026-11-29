import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

const VARIANTS = {
  primary:
    "bg-brand-gradient button-gradient-flow text-white shadow-neon hover:shadow-[0_0_32px_rgba(139,92,246,0.48)] border border-white/15",
  secondary:
    "bg-card/90 text-ink-primary border border-white/15 hover:border-cyan/50 hover:bg-card hover:shadow-neon-cyan",
  outline:
    "bg-transparent text-ink-primary border border-white/15 hover:border-purple/60 hover:bg-purple/10",
  danger:
    "bg-pink/20 text-pink-200 border border-pink/40 hover:bg-pink/30 hover:shadow-neon-pink",
  ghost:
    "bg-transparent text-ink-secondary hover:text-white hover:bg-white/5 border border-transparent",
};

const SIZES = {
  sm: "px-3.5 py-2 text-xs rounded-lg gap-1.5",
  md: "px-5 py-2.5 text-sm rounded-xl gap-2",
  lg: "px-6 py-3.5 text-base rounded-xl gap-2.5",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  onClick,
  ...rest
}) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      whileHover={isDisabled ? undefined : { scale: 1.02 }}
      whileTap={isDisabled ? undefined : { scale: 0.98 }}
      disabled={isDisabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan/70 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </motion.button>
  );
}
