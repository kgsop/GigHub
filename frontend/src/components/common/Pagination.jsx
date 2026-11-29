import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  className = "",
}) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = [];
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/10 bg-card/70 px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-cyan/40 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <ChevronLeft className="h-4 w-4" />
        Prev
      </button>

      {start > 1 && (
        <>
          <button
            type="button"
            onClick={() => onPageChange(1)}
            className="h-9 w-9 rounded-xl border border-white/10 bg-card/70 text-xs font-medium text-ink-secondary hover:border-purple/50 hover:text-white"
          >
            1
          </button>
          {start > 2 && <span className="px-1 text-xs text-ink-secondary">...</span>}
        </>
      )}

      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          className={`h-9 w-9 rounded-xl border text-xs font-semibold transition-all ${
            page === currentPage
              ? "border-cyan/60 bg-brand-gradient text-white shadow-neon"
              : "border-white/10 bg-card/70 text-ink-secondary hover:border-purple/50 hover:text-white"
          }`}
        >
          {page}
        </button>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && (
            <span className="px-1 text-xs text-ink-secondary">...</span>
          )}
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            className="h-9 w-9 rounded-xl border border-white/10 bg-card/70 text-xs font-medium text-ink-secondary hover:border-purple/50 hover:text-white"
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/10 bg-card/70 px-3 text-xs font-medium text-ink-secondary transition-colors hover:border-cyan/40 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
