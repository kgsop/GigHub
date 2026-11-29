import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle, DollarSign, Calendar } from "lucide-react";
import { projectService } from "../../services/projectService";
import { useToast } from "../../context/ToastContext";
import FormInput from "../../components/common/FormInput";
import Button from "../../components/common/Button";
import { extractErrorMessage } from "../../utils/formatters";

export default function PostProject() {
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({
    title: "",
    description: "",
    budget: "",
    skills: "",
    deadline: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const minDate = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = "Project title is required.";
    if (!form.description.trim() || form.description.trim().length < 20) {
      errs.description = "Description must be at least 20 characters.";
    }
    if (!form.budget || Number(form.budget) <= 0) {
      errs.budget = "Budget must be a positive number.";
    }
    const skillsArr = form.skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (skillsArr.length === 0) {
      errs.skills = "Enter at least one required skill.";
    }
    if (!form.deadline || new Date(form.deadline) <= new Date()) {
      errs.deadline = "Deadline must be a future date.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const skillsArray = form.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      await projectService.createProject({
        title: form.title.trim(),
        description: form.description.trim(),
        budget: Number(form.budget),
        skills: skillsArray,
        deadline: form.deadline,
      });

      toast.success("Project published successfully!");
      navigate("/client/projects");
    } catch (err) {
      toast.error(extractErrorMessage(err, "Failed to create project."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Post a New Project
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Describe your requirements clearly to attract qualified freelancers.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="glass-card rounded-3xl p-6 sm:p-8 space-y-5"
      >
        <FormInput
          label="Project Title"
          name="title"
          required
          value={form.title}
          onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
          placeholder="e.g. Build a Futuristic SaaS Landing Page"
          error={errors.title}
        />

        <FormInput
          label="Project Description"
          name="description"
          as="textarea"
          rows={5}
          required
          value={form.description}
          onChange={(e) =>
            setForm((p) => ({ ...p, description: e.target.value }))
          }
          placeholder="Outline project scope, deliverables, and expectations..."
          error={errors.description}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            label="Budget (USD)"
            name="budget"
            type="number"
            min="1"
            icon={DollarSign}
            required
            value={form.budget}
            onChange={(e) => setForm((p) => ({ ...p, budget: e.target.value }))}
            placeholder="2500"
            error={errors.budget}
          />
          <FormInput
            label="Deadline"
            name="deadline"
            type="date"
            min={minDate}
            icon={Calendar}
            required
            value={form.deadline}
            onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))}
            error={errors.deadline}
          />
        </div>

        <FormInput
          label="Required Skills (Comma-separated)"
          name="skills"
          required
          value={form.skills}
          onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))}
          placeholder="React, Node.js, MongoDB, Tailwind CSS"
          hint="Separate multiple skills with commas."
          error={errors.skills}
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button
            variant="ghost"
            onClick={() => navigate("/client/projects")}
          >
            Cancel
          </Button>
          <Button type="submit" size="lg" loading={loading}>
            <PlusCircle className="h-4 w-4" />
            Publish Project
          </Button>
        </div>
      </form>
    </div>
  );
}
