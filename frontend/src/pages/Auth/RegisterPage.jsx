import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { User, Mail, Lock, Sparkles, Briefcase, Code2, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import FormInput from "../../components/common/FormInput";
import Button from "../../components/common/Button";
import { extractErrorMessage } from "../../utils/formatters";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole =
    searchParams.get("role") === "client" ? "client" : "freelancer";

  const { register } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: initialRole,
    skills: "",
    bio: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Full name is required.";
    if (!form.email.trim()) {
      errs.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Enter a valid email address.";
    }
    if (!form.password || form.password.length < 6) {
      errs.password = "Password must be at least 6 characters.";
    }
    if (form.confirmPassword !== form.password) {
      errs.confirmPassword = "Passwords do not match.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setLoading(true);
    try {
      const skillsArray = form.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        skills: skillsArray,
        bio: form.bio.trim(),
      });

      toast.success("Account created! Please sign in with your credentials.");
      navigate("/login");
    } catch (err) {
      const msg = extractErrorMessage(err, "Registration failed.");
      setServerError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-void px-4 py-12">
      <div className="pointer-events-none absolute -top-32 right-1/4 h-96 w-96 rounded-full bg-purple/20 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 h-96 w-96 rounded-full bg-pink/15 blur-[140px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-lg"
      >
        <Link to="/" className="mb-8 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient shadow-neon">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <span className="font-display text-2xl font-bold text-white">
            Gig<span className="gradient-text">Hub</span>
          </span>
        </Link>

        <div className="glass-card rounded-3xl p-7 sm:p-8 shadow-glass">
          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold text-white">
              Create Your GigHub Account
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">
              Choose your role and join the marketplace.
            </p>
          </div>

          {serverError && (
            <div className="mb-5 rounded-xl border border-pink/40 bg-pink/10 px-4 py-3 text-xs font-medium text-pink-glow">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selector */}
            <div>
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                I want to join as <span className="text-pink">*</span>
              </span>
              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    value: "freelancer",
                    label: "Freelancer",
                    sub: "Find work & submit proposals",
                    icon: Code2,
                  },
                  {
                    value: "client",
                    label: "Client",
                    sub: "Post projects & hire talent",
                    icon: Briefcase,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = form.role === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, role: opt.value }))}
                      className={`rounded-2xl border p-3.5 text-left transition-all ${
                        active
                          ? "border-cyan/60 bg-cyan/10 shadow-[0_0_20px_rgba(34,211,238,0.16)]"
                          : "border-white/10 bg-abyss/70 hover:border-white/25"
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 ${
                          active ? "text-cyan" : "text-ink-secondary"
                        }`}
                      />
                      <p className="mt-2 font-display text-sm font-bold text-white">
                        {opt.label}
                      </p>
                      <p className="text-[11px] text-ink-secondary">{opt.sub}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <FormInput
              label="Full Name"
              name="name"
              icon={User}
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Alex Mercer"
              error={errors.name}
            />

            <FormInput
              label="Email Address"
              name="email"
              type="email"
              icon={Mail}
              required
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="alex@example.com"
              error={errors.email}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                label="Password"
                name="password"
                type="password"
                icon={Lock}
                required
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Min 6 characters"
                error={errors.password}
              />

              <FormInput
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                icon={Lock}
                required
                value={form.confirmPassword}
                onChange={(e) =>
                  setForm((p) => ({ ...p, confirmPassword: e.target.value }))
                }
                placeholder="Re-enter password"
                error={errors.confirmPassword}
              />
            </div>

            {form.role === "freelancer" && (
              <>
                <FormInput
                  label="Skills (Comma-separated)"
                  name="skills"
                  value={form.skills}
                  onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))}
                  placeholder="React, Node.js, MongoDB, UI/UX"
                />
                <FormInput
                  label="Short Bio"
                  name="bio"
                  as="textarea"
                  rows={2}
                  value={form.bio}
                  onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Tell clients about your expertise..."
                />
              </>
            )}

            <Button type="submit" size="lg" loading={loading} className="w-full mt-2">
              Create Account
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-secondary">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-cyan hover:text-cyan-glow transition-colors"
            >
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
