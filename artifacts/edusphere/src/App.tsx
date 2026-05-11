import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/components/auth-provider";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import SuperAdminDashboard from "@/pages/super-admin/index";
import TenantsPage from "@/pages/super-admin/tenants";
import NewTenantPage from "@/pages/super-admin/new-tenant";
import PlansPage from "@/pages/super-admin/plans";
import SchoolDashboard from "@/pages/dashboard";
import StudentsPage from "@/pages/students/index";
import NewStudentPage from "@/pages/students/new";
import StudentDetailPage from "@/pages/students/detail";
import TeachersPage from "@/pages/teachers/index";
import NewTeacherPage from "@/pages/teachers/new";
import TeacherDetailPage from "@/pages/teachers/detail";
import ClassesPage from "@/pages/classes";
import AttendancePage from "@/pages/attendance";
import ExamsPage from "@/pages/exams/index";
import NewExamPage from "@/pages/exams/new";
import ExamDetailPage from "@/pages/exams/detail";
import FeesPage from "@/pages/fees/index";
import NewFeePage from "@/pages/fees/new";
import AnnouncementsPage from "@/pages/announcements";
import UsersPage from "@/pages/users";
import TeacherPortal from "@/pages/portals/teacher";
import StudentPortal from "@/pages/portals/student";
import ParentPortal from "@/pages/portals/parent";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({
  component: Component,
  allowedRoles,
}: {
  component: React.ComponentType;
  allowedRoles?: string[];
}) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Redirect to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Redirect to="/" />;
  }

  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function RootRedirect() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Redirect to="/login" />;
  }

  switch (user.role) {
    case "super_admin":
      return <Redirect to="/super-admin" />;
    case "school_admin":
      return <Redirect to="/dashboard" />;
    case "teacher":
      return <Redirect to="/teacher" />;
    case "student":
      return <Redirect to="/student" />;
    case "parent":
      return <Redirect to="/parent" />;
    default:
      return <Redirect to="/login" />;
  }
}

const ADMIN_ROLES = ["school_admin"];
const SUPER_ADMIN_ROLES = ["super_admin"];
const ALL_ROLES = ["super_admin", "school_admin", "teacher", "student", "parent"];

function Router() {
  return (
    <Switch>
      <Route path="/" component={RootRedirect} />
      <Route path="/login" component={Login} />

      {/* Super Admin */}
      <Route path="/super-admin">
        {() => <ProtectedRoute component={SuperAdminDashboard} allowedRoles={SUPER_ADMIN_ROLES} />}
      </Route>
      <Route path="/super-admin/tenants">
        {() => <ProtectedRoute component={TenantsPage} allowedRoles={SUPER_ADMIN_ROLES} />}
      </Route>
      <Route path="/super-admin/tenants/new">
        {() => <ProtectedRoute component={NewTenantPage} allowedRoles={SUPER_ADMIN_ROLES} />}
      </Route>
      <Route path="/super-admin/plans">
        {() => <ProtectedRoute component={PlansPage} allowedRoles={SUPER_ADMIN_ROLES} />}
      </Route>

      {/* School Admin */}
      <Route path="/dashboard">
        {() => <ProtectedRoute component={SchoolDashboard} allowedRoles={ADMIN_ROLES} />}
      </Route>
      <Route path="/students/new">
        {() => <ProtectedRoute component={NewStudentPage} allowedRoles={ADMIN_ROLES} />}
      </Route>
      <Route path="/students/:id">
        {() => <ProtectedRoute component={StudentDetailPage} allowedRoles={[...ADMIN_ROLES, "teacher"]} />}
      </Route>
      <Route path="/students">
        {() => <ProtectedRoute component={StudentsPage} allowedRoles={[...ADMIN_ROLES, "teacher"]} />}
      </Route>
      <Route path="/teachers/new">
        {() => <ProtectedRoute component={NewTeacherPage} allowedRoles={ADMIN_ROLES} />}
      </Route>
      <Route path="/teachers/:id">
        {() => <ProtectedRoute component={TeacherDetailPage} allowedRoles={ADMIN_ROLES} />}
      </Route>
      <Route path="/teachers">
        {() => <ProtectedRoute component={TeachersPage} allowedRoles={ADMIN_ROLES} />}
      </Route>
      <Route path="/classes">
        {() => <ProtectedRoute component={ClassesPage} allowedRoles={[...ADMIN_ROLES, "teacher"]} />}
      </Route>
      <Route path="/attendance">
        {() => <ProtectedRoute component={AttendancePage} allowedRoles={[...ADMIN_ROLES, "teacher"]} />}
      </Route>
      <Route path="/exams/new">
        {() => <ProtectedRoute component={NewExamPage} allowedRoles={ADMIN_ROLES} />}
      </Route>
      <Route path="/exams/:id">
        {() => <ProtectedRoute component={ExamDetailPage} allowedRoles={[...ADMIN_ROLES, "teacher"]} />}
      </Route>
      <Route path="/exams">
        {() => <ProtectedRoute component={ExamsPage} allowedRoles={[...ADMIN_ROLES, "teacher", "student"]} />}
      </Route>
      <Route path="/fees/new">
        {() => <ProtectedRoute component={NewFeePage} allowedRoles={ADMIN_ROLES} />}
      </Route>
      <Route path="/fees">
        {() => <ProtectedRoute component={FeesPage} allowedRoles={[...ADMIN_ROLES, "parent", "student"]} />}
      </Route>
      <Route path="/announcements">
        {() => <ProtectedRoute component={AnnouncementsPage} allowedRoles={ALL_ROLES} />}
      </Route>
      <Route path="/users">
        {() => <ProtectedRoute component={UsersPage} allowedRoles={ADMIN_ROLES} />}
      </Route>

      {/* Role Portals */}
      <Route path="/teacher">
        {() => <ProtectedRoute component={TeacherPortal} allowedRoles={["teacher"]} />}
      </Route>
      <Route path="/teacher/attendance">
        {() => <ProtectedRoute component={AttendancePage} allowedRoles={["teacher"]} />}
      </Route>
      <Route path="/student">
        {() => <ProtectedRoute component={StudentPortal} allowedRoles={["student"]} />}
      </Route>
      <Route path="/parent">
        {() => <ProtectedRoute component={ParentPortal} allowedRoles={["parent"]} />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster position="top-right" />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
