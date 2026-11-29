import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, DollarSign, User, Mail, Send, CheckCircle2 } from "lucide-react";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/common/Button";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import ErrorState from "../../components/common/ErrorState";
import Modal from "../../components/common/Modal";
import FormInput from "../../components/common/FormInput";
import { projectService } from "../../services/projectService";
import { proposalService } from "../../services/proposalService";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { extractErrorMessage, formatCurrency, formatDate } from "../../utils/formatters";

export default function PublicProjectDetailsPage({ embedded = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    coverLetter: "",
    proposedBudget: "",
    estimatedDays: "",
  });
  const [formErrors, setFormErrors] = useState({});

  const loadProject = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await projectService.getProjectById(id);
      setProject(res.project);
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to load project details."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProject();
  }, [id]);

  const validateForm = () => {
    const errs = {};
    if (!form.coverLetter.trim() || form.coverLetter.trim().length < 15) {
      errs.coverLetter = "Cover letter must be at least 15 characters.";
    }
    if (!form.proposedBudget || Number(form.proposedBudget) <= 0) {
      errs.proposedBudget = "Proposed budget must be greater than 0.";
    }
    if (!form.estimatedDays || Number(form.estimatedDays) <= 0) {
      errs.estimatedDays = "Estimated delivery days must be at least 1.";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmitProposal = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      await proposalService.submitProposal(project._id, {
        coverLetter: form.coverLetter.trim(),
        proposedBudget: Number(form.proposedBudget),
        estimatedDays: Number(form.estimatedDays),
      });

      window.dispatchEvent(new CustomEvent("gighub:proposal-submitted"));
      toast.success("Proposal submitted successfully!");
      setModalOpen(false);
      setForm({ coverLetter: "", proposedBudget: "", estimatedDays: "" });
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to submit proposal."));
    } finally {
      setSubmitting(false);
    }
  };

  const canApply =
    isAuthenticated && user?.role === "freelancer" && project?.status === "open";

  const content = (
    <div className={embedded ? "space-y-6" : "mx-auto w-full max-w-4xl flex-1 px-4 pt-28 pb-16 sm:px-6"}>
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-ink-secondary hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {loading ? (
        <LoadingSpinner label="Loading project details..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadProject} />
      ) : project ? (
        <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <StatusBadge status={project.status} />
              <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                {project.title}
              </h1>
            </div>
            <div className="rounded-2xl border border-cyan/30 bg-cyan/10 px-4 py-2.5 text-right">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan">
                Project Budget
              </p>
              <p className="font-display text-2xl font-bold text-white">
                {formatCurrency(project.budget)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-abyss/70 p-4 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-purple-glow" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-ink-secondary">Client</p>
                <p className="text-sm font-semibold text-white">
                  {project.client?.name || "Client"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-cyan" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-ink-secondary">Contact</p>
                <p className="text-sm font-semibold text-white truncate">
                  {project.client?.email || "Hidden"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-pink-glow" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-ink-secondary">Deadline</p>
                <p className="text-sm font-semibold text-white">
                  {formatDate(project.deadline)}
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-display text-base font-bold uppercase tracking-wider text-ink-secondary">
              Description
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-primary/90 sm:text-base">
              {project.description}
            </p>
          </div>

          <div>
            <h2 className="font-display text-base font-bold uppercase tracking-wider text-ink-secondary">
              Required Skills
            </h2>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {(project.skills || []).map((skill) => (
                <span
                  key={skill}
                  className="rounded-xl border border-purple/30 bg-purple/10 px-3 py-1.5 text-xs font-semibold text-purple-glow"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            {canApply ? (
              <Button size="lg" onClick={() => setModalOpen(true)}>
                <Send className="h-4 w-4" />
                Submit Proposal
              </Button>
            ) : !isAuthenticated ? (
              <Button size="lg" onClick={() => navigate("/login")}>
                Login as Freelancer to Apply
              </Button>
            ) : project.status !== "open" ? (
              <span className="inline-flex items-center gap-2 text-sm text-ink-secondary">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                This project is currently {project.status} and not accepting new proposals.
              </span>
            ) : (
              <span className="text-sm text-ink-secondary">
                Only freelancer accounts can submit proposals.
              </span>
            )}
          </div>
        </div>
      ) : null}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Submit Your Proposal"
        subtitle={`Applying for: ${project?.title || ""}`}
      >
        <form onSubmit={handleSubmitProposal} className="space-y-4">
          <FormInput
            label="Cover Letter"
            name="coverLetter"
            as="textarea"
            rows={4}
            required
            value={form.coverLetter}
            onChange={(e) => setForm((p) => ({ ...p, coverLetter: e.target.value }))}
            placeholder="Describe your relevant experience and approach for this project..."
            error={formErrors.coverLetter}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              label="Proposed Budget ($)"
              name="proposedBudget"
              type="number"
              min="1"
              required
              icon={DollarSign}
              value={form.proposedBudget}
              onChange={(e) => setForm((p) => ({ ...p, proposedBudget: e.target.value }))}
              placeholder="1500"
              error={formErrors.proposedBudget}
            />
            <FormInput
              label="Estimated Delivery (Days)"
              name="estimatedDays"
              type="number"
              min="1"
              required
              value={form.estimatedDays}
              onChange={(e) => setForm((p) => ({ ...p, estimatedDays: e.target.value }))}
              placeholder="14"
              error={formErrors.estimatedDays}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Send Proposal
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );

  if (embedded) return content;

  return (
    <div className="min-h-screen bg-void text-ink-primary flex flex-col">
      <Navbar />
      {content}
      <Footer />
    </div>
  );
}
