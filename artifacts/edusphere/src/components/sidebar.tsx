import { Link, useLocation } from "wouter";
import { useAuth } from "./auth-provider";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem 
} from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  BookOpen, 
  CalendarDays, 
  ClipboardList, 
  CreditCard, 
  Megaphone,
  Settings,
  Building2,
  Building
} from "lucide-react";

export function AppSidebar() {
  const { user } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  const superAdminNav = [
    { title: "Dashboard", url: "/super-admin", icon: LayoutDashboard },
    { title: "Tenants", url: "/super-admin/tenants", icon: Building2 },
    { title: "Plans", url: "/super-admin/plans", icon: CreditCard },
  ];

  const schoolAdminNav = [
    { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    { title: "Students", url: "/students", icon: GraduationCap },
    { title: "Teachers", url: "/teachers", icon: Users },
    { title: "Classes", url: "/classes", icon: BookOpen },
    { title: "Attendance", url: "/attendance", icon: ClipboardList },
    { title: "Exams", url: "/exams", icon: CalendarDays },
    { title: "Fees", url: "/fees", icon: CreditCard },
    { title: "Announcements", url: "/announcements", icon: Megaphone },
    { title: "Users", url: "/users", icon: Settings },
  ];

  const teacherNav = [
    { title: "Dashboard", url: "/teacher", icon: LayoutDashboard },
    { title: "Attendance", url: "/teacher/attendance", icon: ClipboardList },
  ];

  const studentNav = [
    { title: "Dashboard", url: "/student", icon: LayoutDashboard },
  ];

  const parentNav = [
    { title: "Dashboard", url: "/parent", icon: LayoutDashboard },
  ];

  let navItems = schoolAdminNav;
  if (user.role === "super_admin") navItems = superAdminNav;
  else if (user.role === "teacher") navItems = teacherNav;
  else if (user.role === "student") navItems = studentNav;
  else if (user.role === "parent") navItems = parentNav;

  return (
    <Sidebar>
      <SidebarHeader className="h-16 flex items-center px-4 border-b">
        <div className="flex items-center gap-2 font-bold text-lg text-primary">
          <Building className="w-6 h-6" />
          <span>EduSphere</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url || location.startsWith(item.url + "/")}>
                    <Link href={item.url}>
                      <item.icon className="w-4 h-4 mr-2" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
