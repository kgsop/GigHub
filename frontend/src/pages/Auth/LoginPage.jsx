import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Sparkles, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import FormInput from "../../components/common/FormInput";
import Button from "../../components/common/Button";
import { extractErrorMessage, getDashboardPathForRole } from "../../utils/formatters";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.email.trim()) {
      errs.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Enter a valid email address.";
    }
    if (!form.password) {
      errs.password = "Password is required.";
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
      const loggedInUser = await login({
        email: form.email.trim(),
        password: form.password,
      });
      toast.success(`Welcome back, ${loggedInUser?.name || "User"}!`);
      const from = location.state?.from?.pathname;
      navigate(from || getDashboardPathForRole(loggedInUser?.role), { replace: true });
    } catch (err) {
      const msg = extractErrorMessage(err, "Invalid email or password.");
      setServerError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-void px-4 py-12">
      <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-purple/20 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-cyan/15 blur-[140px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-md"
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
              Sign In to Your Account
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">
              Access your Client, Freelancer, or Admin workspace.
            </p>
          </div>

          {serverError && (
            <div className="mb-5 rounded-xl border border-pink/40 bg-pink/10 px-4 py-3 text-xs font-medium text-pink-glow">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput
              label="Email Address"
              name="email"
              type="email"
              icon={Mail}
              required
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="you@example.com"
              error={errors.email}
            />

            <FormInput
              label="Password"
              name="password"
              type="password"
              icon={Lock}
              required
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              placeholder="Enter your password"
              error={errors.password}
            />

            <Button type="submit" size="lg" loading={loading} className="w-full mt-2">
              Login
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-secondary">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-cyan hover:text-cyan-glow transition-colors"
            >
              Create one
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
