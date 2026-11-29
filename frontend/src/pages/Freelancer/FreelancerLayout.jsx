import {
  LayoutDashboard,
  Compass,
  FileText,
  Briefcase,
  CheckCircle2,
  UserCircle,
  Settings,
} from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";

const FREELANCER_LINKS = [
  { label: "Overview", to: "/freelancer/overview", icon: LayoutDashboard },
  { label: "Browse Projects", to: "/freelancer/projects", icon: Compass },
  { label: "My Proposals", to: "/freelancer/proposals", icon: FileText },
  { label: "Active Projects", to: "/freelancer/active", icon: Briefcase },
  { label: "Completed Projects", to: "/freelancer/completed", icon: CheckCircle2 },
  { label: "My Profile", to: "/freelancer/profile", icon: UserCircle },
  { label: "Settings", to: "/freelancer/settings", icon: Settings },
];

export default function FreelancerLayout() {
  return (
    <DashboardLayout links={FREELANCER_LINKS} title="Freelancer Workspace" />
  );
}
