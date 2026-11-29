import { LayoutDashboard, Compass, Users, Settings } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";

const ADMIN_LINKS = [
  { label: "Overview", to: "/admin/overview", icon: LayoutDashboard },
  { label: "All Projects", to: "/projects", icon: Compass },
  { label: "All Freelancers", to: "/freelancers", icon: Users },
  { label: "Settings", to: "/admin/settings", icon: Settings },
];

export default function AdminLayout() {
  return <DashboardLayout links={ADMIN_LINKS} title="Admin Command Center" />;
}
