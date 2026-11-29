import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleBasedRoute from "./routes/RoleBasedRoute";
import LoadingSpinner from "./components/common/LoadingSpinner";

// Eagerly load primary landing & auth pages
import HomePage from "./pages/Home/HomePage";
import LoginPage from "./pages/Auth/LoginPage";
import RegisterPage from "./pages/Auth/RegisterPage";

// Lazy-load secondary & dashboard pages
const ExploreProjectsPage = lazy(() =>
  import("./pages/Projects/ExploreProjectsPage")
);
const PublicProjectDetailsPage = lazy(() =>
  import("./pages/Projects/PublicProjectDetailsPage")
);
const PublicFreelancersPage = lazy(() =>
  import("./pages/Profile/PublicFreelancersPage")
);
const PublicFreelancerProfilePage = lazy(() =>
  import("./pages/Profile/PublicFreelancerProfilePage")
);
const LegalPage = lazy(() => import("./pages/Home/LegalPage"));
const SettingsPage = lazy(() => import("./pages/Profile/SettingsPage"));

// Freelancer
const FreelancerLayout = lazy(() =>
  import("./pages/Freelancer/FreelancerLayout")
);
const FreelancerOverview = lazy(() =>
  import("./pages/Freelancer/FreelancerOverview")
);
const BrowseProjects = lazy(() =>
  import("./pages/Freelancer/BrowseProjects")
);
const MyProposals = lazy(() => import("./pages/Freelancer/MyProposals"));
const ActiveProjects = lazy(() =>
  import("./pages/Freelancer/ActiveProjects")
);
const FreelancerCompletedProjects = lazy(() =>
  import("./pages/Freelancer/CompletedProjects")
);
const FreelancerProfile = lazy(() =>
  import("./pages/Freelancer/FreelancerProfile")
);

// Client
const ClientLayout = lazy(() => import("./pages/Client/ClientLayout"));
const ClientOverview = lazy(() => import("./pages/Client/ClientOverview"));
const MyProjects = lazy(() => import("./pages/Client/MyProjects"));
const PostProject = lazy(() => import("./pages/Client/PostProject"));
const ManageProposals = lazy(() => import("./pages/Client/ManageProposals"));
const HiredFreelancers = lazy(() =>
  import("./pages/Client/HiredFreelancers")
);
const ClientCompletedProjects = lazy(() =>
  import("./pages/Client/CompletedProjects")
);
const ClientProfile = lazy(() => import("./pages/Client/ClientProfile"));

// Admin
const AdminLayout = lazy(() => import("./pages/Admin/AdminLayout"));
const AdminOverview = lazy(() => import("./pages/Admin/AdminOverview"));

function PageFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-void">
      <LoadingSpinner size="lg" label="Loading GigHub..." />
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/projects" element={<ExploreProjectsPage />} />
        <Route path="/projects/:id" element={<PublicProjectDetailsPage />} />
        <Route path="/freelancers" element={<PublicFreelancersPage />} />
        <Route path="/freelancers/:id" element={<PublicFreelancerProfilePage />} />
        <Route
          path="/privacy"
          element={
            <LegalPage
              title="Privacy Policy"
              description="How GigHub handles account, project, and review data."
              sections={[
                {
                  heading: "Data Collection",
                  body: "GigHub collects only the account information required for authentication, project management, proposal submissions, and client reviews.",
                },
                {
                  heading: "Security",
                  body: "All authenticated requests are secured using JWT Bearer tokens and role-based access control.",
                },
              ]}
            />
          }
        />
        <Route
          path="/terms"
          element={
            <LegalPage
              title="Terms and Conditions"
              description="Guidelines for Clients, Freelancers, and Administrators using GigHub."
              sections={[
                {
                  heading: "Marketplace Conduct",
                  body: "Clients and freelancers agree to provide accurate project scopes, honest proposals, and fair reviews upon project completion.",
                },
                {
                  heading: "Project Lifecycle",
                  body: "Projects progress from Open to In Progress upon proposal acceptance, and to Completed when marked delivered by the assigned freelancer.",
                },
              ]}
            />
          }
        />

        {/* Freelancer Dashboard */}
        <Route
          path="/freelancer"
          element={
            <ProtectedRoute>
              <RoleBasedRoute allowedRoles={["freelancer"]}>
                <FreelancerLayout />
              </RoleBasedRoute>
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<FreelancerOverview />} />
          <Route path="projects" element={<BrowseProjects />} />
          <Route
            path="projects/:id"
            element={<PublicProjectDetailsPage embedded />}
          />
          <Route path="proposals" element={<MyProposals />} />
          <Route path="active" element={<ActiveProjects />} />
          <Route path="completed" element={<FreelancerCompletedProjects />} />
          <Route path="profile" element={<FreelancerProfile />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Client Dashboard */}
        <Route
          path="/client"
          element={
            <ProtectedRoute>
              <RoleBasedRoute allowedRoles={["client"]}>
                <ClientLayout />
              </RoleBasedRoute>
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<ClientOverview />} />
          <Route path="projects" element={<MyProjects />} />
          <Route
            path="projects/:id"
            element={<PublicProjectDetailsPage embedded />}
          />
          <Route path="post-project" element={<PostProject />} />
          <Route path="proposals" element={<ManageProposals />} />
          <Route path="hired" element={<HiredFreelancers />} />
          <Route path="completed" element={<ClientCompletedProjects />} />
          <Route path="profile" element={<ClientProfile />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <RoleBasedRoute allowedRoles={["admin"]}>
                <AdminLayout />
              </RoleBasedRoute>
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<AdminOverview />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
