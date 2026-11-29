import { Shield, Info } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import StatusBadge from "../../components/common/StatusBadge";
import { formatDate } from "../../utils/formatters";

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">
          Account Settings
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">
          View your account security and role configuration.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple/15 text-purple-glow border border-purple/30">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              Session &amp; Security
            </h3>
            <p className="text-xs text-ink-secondary">
              JWT Bearer authentication is active for your current session.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-xl border border-white/10 bg-abyss/70 p-4 text-sm">
          <div>
            <p className="text-xs text-ink-secondary">Account Name</p>
            <p className="mt-1 font-semibold text-white">{user?.name}</p>
          </div>
          <div>
            <p className="text-xs text-ink-secondary">Email</p>
            <p className="mt-1 font-semibold text-white">{user?.email}</p>
          </div>
          <div>
            <p className="text-xs text-ink-secondary">Role &amp; Joined</p>
            <div className="mt-1 flex items-center gap-2">
              <StatusBadge status={user?.role} />
              <span className="text-xs text-ink-secondary">
                {formatDate(user?.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-xs text-ink-secondary">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan" />
          <span>
            Password reset and profile mutation endpoints are not exposed by the current backend API.
          </span>
        </div>
      </div>
    </div>
  );
}
