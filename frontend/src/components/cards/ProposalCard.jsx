import { Clock, DollarSign, Check, X } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import Button from "../common/Button";
import { formatCurrency, formatDate, getInitials } from "../../utils/formatters";

export default function ProposalCard({
  proposal,
  onAccept,
  onReject,
  loadingActionId = null,
  showActions = false,
}) {
  const freelancer = proposal?.freelancer || {};
  const skills = Array.isArray(freelancer?.skills) ? freelancer.skills : [];
  const isPending = proposal?.status === "pending";
  const isBusy = loadingActionId === proposal?._id;

  return (
    <div className="glass-card rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient font-display text-sm font-bold text-white">
            {getInitials(freelancer?.name)}
          </div>
          <div>
            <h4 className="font-display text-base font-bold text-ink-primary">
              {freelancer?.name || "Freelancer"}
            </h4>
            <p className="text-xs text-ink-secondary">
              {freelancer?.email || "Submitted proposal"} • {formatDate(proposal?.createdAt)}
            </p>
          </div>
        </div>
        <StatusBadge status={proposal?.status} />
      </div>

      {skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {skills.map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-ink-secondary"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      <p className="rounded-xl border border-white/5 bg-abyss/70 p-3.5 text-sm leading-relaxed text-ink-primary/90">
        {proposal?.coverLetter}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-ink-secondary">
          <span className="inline-flex items-center gap-1.5 text-cyan">
            <DollarSign className="h-4 w-4" />
            Proposed: <strong className="text-ink-primary">{formatCurrency(proposal?.proposedBudget)}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 text-purple-glow">
            <Clock className="h-4 w-4" />
            Delivery: <strong className="text-ink-primary">{proposal?.estimatedDays} days</strong>
          </span>
        </div>

        {showActions && isPending && (
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              size="sm"
              loading={isBusy}
              onClick={() => onReject && onReject(proposal)}
            >
              <X className="h-3.5 w-3.5" />
              Reject
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={isBusy}
              onClick={() => onAccept && onAccept(proposal)}
            >
              <Check className="h-3.5 w-3.5" />
              Accept Proposal
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
