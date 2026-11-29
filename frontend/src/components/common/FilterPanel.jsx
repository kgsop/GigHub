import { SlidersHorizontal, RotateCcw } from "lucide-react";
import Button from "./Button";

export default function FilterPanel({
  children,
  onReset,
  title = "Filters",
  className = "",
}) {
  return (
    <div className={`glass-card rounded-2xl p-4 sm:p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
          <SlidersHorizontal className="h-4 w-4 text-cyan" />
          <span>{title}</span>
        </div>
        {onReset && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {children}
      </div>
    </div>
  );
}
