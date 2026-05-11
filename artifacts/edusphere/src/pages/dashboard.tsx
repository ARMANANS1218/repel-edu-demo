import {
  useGetSchoolDashboard,
  useGetAttendanceTrend,
  useGetFeeTrend,
  useGetRecentActivity,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  GraduationCap, Users, BookCheck, CalendarCheck,
  CreditCard, TrendingUp, Megaphone, AlertTriangle,
  UserPlus, Activity,
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

function StatCard({ title, value, sub, icon: Icon, color, loading }: {
  title: string;
  value: string | number;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  loading?: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
            {loading ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <p className="text-2xl font-bold tracking-tight">{value}</p>
            )}
            {sub && !loading && (
              <p className="text-xs text-muted-foreground">{sub}</p>
            )}
          </div>
          <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const activityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  student_enrolled: UserPlus,
  fee_paid: CreditCard,
  exam_scheduled: CalendarCheck,
  attendance_marked: CalendarCheck,
  announcement_created: Megaphone,
  teacher_added: Users,
  fee_overdue: AlertTriangle,
  exam_completed: BookCheck,
};

export default function SchoolDashboard() {
  const { data: dashboard, isLoading: dashLoading } = useGetSchoolDashboard();
  const { data: attendanceTrend } = useGetAttendanceTrend();
  const { data: feeTrend } = useGetFeeTrend();
  const { data: activity } = useGetRecentActivity();

  const stats = [
    { title: "Total Students", value: dashboard?.totalStudents ?? 0, sub: `+${dashboard?.newStudentsThisMonth ?? 0} this month`, icon: GraduationCap, color: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" },
    { title: "Total Teachers", value: dashboard?.totalTeachers ?? 0, sub: "Active faculty", icon: Users, color: "bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400" },
    { title: "Classes", value: dashboard?.totalClasses ?? 0, sub: "Active sections", icon: BookCheck, color: "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" },
    { title: "Attendance Today", value: `${dashboard?.attendanceToday ?? 0}%`, sub: "Present rate", icon: CalendarCheck, color: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" },
    { title: "Fees Collected", value: `$${(dashboard?.feesCollected ?? 0).toLocaleString()}`, sub: `$${(dashboard?.feesPending ?? 0).toLocaleString()} pending`, icon: CreditCard, color: "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" },
    { title: "Upcoming Exams", value: dashboard?.upcomingExams ?? 0, sub: "Scheduled", icon: TrendingUp, color: "bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400" },
    { title: "Announcements", value: dashboard?.announcements ?? 0, sub: "Total posted", icon: Megaphone, color: "bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400" },
    { title: "Overdue Fees", value: dashboard?.overdueFeesCount ?? 0, sub: "Need follow-up", icon: AlertTriangle, color: "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">School Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.slice(0, 8).map((s, i) => (
          <motion.div key={s.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <StatCard {...s} loading={dashLoading} />
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Attendance Trend</CardTitle>
            <CardDescription>Monthly attendance rate over 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={attendanceTrend ?? []}>
                <defs>
                  <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickFormatter={v => `${v}%`} />
                <Tooltip formatter={(v: number) => [`${v}%`, "Attendance"]} />
                <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#attGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Fee Collection</CardTitle>
            <CardDescription>Monthly fees collected ($)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={feeTrend ?? []}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, "Collected"]} />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
          <CardDescription>Latest actions in your school</CardDescription>
        </CardHeader>
        <CardContent>
          {!activity || activity.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">No activity yet</p>
          ) : (
            <div className="space-y-3">
              {(activity as any[]).map((item: any, i: number) => {
                const Icon = activityIcons[item.type] ?? Activity;
                return (
                  <div key={item.id} className="flex items-start gap-3 py-2 border-b last:border-0">
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{item.description}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {item.actor} · {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
