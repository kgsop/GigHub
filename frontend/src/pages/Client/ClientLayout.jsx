import {
  LayoutDashboard,
  FolderKanban,
  PlusCircle,
  Inbox,
  Users,
  CheckCircle2,
  UserCircle,
  Settings,
} from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";

const CLIENT_LINKS = [
  { label: "Overview", to: "/client/overview", icon: LayoutDashboard },
  { label: "My Projects", to: "/client/projects", icon: FolderKanban },
  { label: "Post a Project", to: "/client/post-project", icon: PlusCircle },
  { label: "Manage Proposals", to: "/client/proposals", icon: Inbox },
  { label: "Hired Freelancers", to: "/client/hired", icon: Users },
  { label: "Completed Projects", to: "/client/completed", icon: CheckCircle2 },
  { label: "Profile", to: "/client/profile", icon: UserCircle },
  { label: "Settings", to: "/client/settings", icon: Settings },
];

export default function ClientLayout() {
  return <DashboardLayout links={CLIENT_LINKS} title="Client Workspace" />;
}
