import { Info } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import StatusBadge from "../../components/common/StatusBadge";
import { formatDate, getInitials } from "../../utils/formatters";

export default function ClientProfile() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient font-display text-xl font-bold text-white shadow-neon">
            {getInitials(user?.name)}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-2xl font-bold text-white">
                {user?.name}
              </h2>
              <StatusBadge status={user?.role} />
            </div>
            <p className="mt-1 text-sm text-ink-secondary">{user?.email}</p>
            <p className="mt-0.5 text-xs text-ink-secondary">
              Member since {formatDate(user?.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-abyss/70 p-4 text-xs text-ink-secondary">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan" />
          <span>
            Profile details are loaded from <code className="text-cyan">GET /api/users/profile</code>. Profile editing is not yet exposed by the backend.
          </span>
        </div>
      </div>
    </div>
  );
}
