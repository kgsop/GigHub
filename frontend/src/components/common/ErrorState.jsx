import { AlertTriangle, RefreshCw } from "lucide-react";
import Button from "./Button";

export default function ErrorState({
  title = "Unable to load data",
  message = "Something went wrong while communicating with the server.",
  onRetry = null,
}) {
  return (
    <div className="glass-card flex flex-col items-center justify-center rounded-2xl border-pink/25 px-6 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-pink/30 bg-pink/10 text-pink-glow">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h3 className="font-display text-lg font-semibold text-ink-primary">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-ink-secondary">{message}</p>
      {onRetry && (
        <div className="mt-5">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}
