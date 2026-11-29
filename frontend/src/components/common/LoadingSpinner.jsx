export default function LoadingSpinner({ size = "md", label = "" }) {
  const sizes = {
    sm: "h-5 w-5 border-2",
    md: "h-8 w-8 border-2",
    lg: "h-12 w-12 border-[3px]",
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <div
        className={`animate-spin rounded-full border-purple/25 border-t-cyan border-r-purple ${sizes[size] || sizes.md}`}
        role="status"
        aria-label={label || "Loading"}
      />
      {label && <p className="text-sm text-ink-secondary">{label}</p>}
    </div>
  );
}
