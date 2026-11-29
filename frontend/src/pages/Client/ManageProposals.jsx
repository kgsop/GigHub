import { useCallback, useEffect, useState } from "react";
import { Inbox } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { projectService } from "../../services/projectService";
import { proposalService } from "../../services/proposalService";
import ProposalCard from "../../components/cards/ProposalCard";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import ConfirmationDialog from "../../components/common/ConfirmationDialog";
import { extractErrorMessage } from "../../utils/formatters";

export default function ManageProposals() {
  const { user } = useAuth();
  const toast = useToast();

  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [proposals, setProposals] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingProposals, setLoadingProposals] = useState(false);
  const [error, setError] = useState("");
  const [confirmAction, setConfirmAction] = useState(null); // { type: 'accept'|'reject', proposal }
  const [actionBusyId, setActionBusyId] = useState(null);

  const userId = user?.id || user?._id;

  const loadClientProjects = useCallback(async () => {
    setLoadingProjects(true);
    setError("");
    try {
      const res = await projectService.getProjects({ limit: 50 });
      const mine = (res.projects || []).filter(
        (p) => p.client?._id === userId || p.client === userId
      );
      setProjects(mine);
      if (mine.length > 0 && !selectedProjectId) {
        setSelectedProjectId(mine[0]._id);
      }
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load your projects."));
    } finally {
      setLoadingProjects(false);
    }
  }, [userId, selectedProjectId]);

  const loadProposals = useCallback(async (projectId) => {
    if (!projectId) {
      setProposals([]);
      return;
    }
    setLoadingProposals(true);
    try {
      const res = await proposalService.getProjectProposals(projectId);
      setProposals(res.proposals || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to fetch proposals."));
    } finally {
      setLoadingProposals(false);
    }
  }, [toast]);

  useEffect(() => {
    loadClientProjects();
  }, [loadClientProjects]);

  useEffect(() => {
    if (selectedProjectId) {
      loadProposals(selectedProjectId);
    }
  }, [selectedProjectId, loadProposals]);

  const executeProposalAction = async () => {
    if (!confirmAction) return;
    const { type, proposal } = confirmAction;
    setActionBusyId(proposal._id);
    try {
      if (type === "accept") {
        await proposalService.acceptProposal(proposal._id);
        toast.success("Proposal accepted! Freelancer assigned to project.");
      } else {
        await proposalService.rejectProposal(proposal._id);
        toast.info("Proposal rejected.");
      }
      setConfirmAction(null);
      await loadProposals(selectedProjectId);
      await loadClientProjects();
    } catch (err) {
      toast.error(extractErrorMessage(err, "Action failed."));
    } finally {
      setActionBusyId(null);
    }
  };

  if (loadingProjects) return <LoadingSpinner label="Loading your projects..." />;
  if (error) return <ErrorState message={error} onRetry={loadClientProjects} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Manage Proposals
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Review incoming proposals for your projects and hire talent.
          </p>
        </div>

        {projects.length > 0 && (
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            aria-label="Select project"
            className="rounded-xl border border-white/15 bg-card px-4 py-2.5 text-sm font-medium text-white focus:border-cyan/60 focus:outline-none"
          >
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title} ({p.status})
              </option>
            ))}
          </select>
        )}
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No projects available"
          description="Post a project first to receive proposals from freelancers."
        />
      ) : loadingProposals ? (
        <LoadingSpinner label="Loading proposals..." />
      ) : proposals.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No proposals yet"
          description="No freelancers have submitted a proposal for this project yet."
        />
      ) : (
        <div className="space-y-4">
          {proposals.map((prop) => (
            <ProposalCard
              key={prop._id}
              proposal={prop}
              showActions
              loadingActionId={actionBusyId}
              onAccept={(p) => setConfirmAction({ type: "accept", proposal: p })}
              onReject={(p) => setConfirmAction({ type: "reject", proposal: p })}
            />
          ))}
        </div>
      )}

      <ConfirmationDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={executeProposalAction}
        loading={Boolean(actionBusyId)}
        variant={confirmAction?.type === "reject" ? "danger" : "primary"}
        title={
          confirmAction?.type === "accept"
            ? "Accept Proposal & Hire Freelancer?"
            : "Reject Proposal?"
        }
        message={
          confirmAction?.type === "accept"
            ? `Accepting ${confirmAction?.proposal?.freelancer?.name || "this freelancer"}'s proposal will assign them to the project and automatically reject all other pending proposals.`
            : `Are you sure you want to reject ${confirmAction?.proposal?.freelancer?.name || "this freelancer"}'s proposal?`
        }
        confirmLabel={
          confirmAction?.type === "accept" ? "Accept & Hire" : "Reject Proposal"
        }
      />
    </div>
  );
}
