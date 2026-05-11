import { useListAnnouncements, useListClasses, useListExams } from "@workspace/api-client-react";
import { useAuth } from "@/components/auth-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Megaphone, BookCheck, CalendarCheck, FileText } from "lucide-react";
import { Link } from "wouter";

export default function TeacherPortal() {
  const { user } = useAuth();
  const { data: announcements = [] } = useListAnnouncements();
  const { data: classes = [] } = useListClasses();
  const { data: exams = [] } = useListExams();

  const classList = classes as any[];
  const announcementList = (announcements as any[]).slice(0, 5);
  const examList = (exams as any[]).filter((e: any) => e.status === "scheduled").slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Welcome, {user?.name}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "My Classes", value: classList.length, icon: BookCheck, color: "bg-blue-50 text-blue-700 dark:bg-blue-900/20" },
          { label: "Upcoming Exams", value: examList.length, icon: FileText, color: "bg-amber-50 text-amber-700 dark:bg-amber-900/20" },
          { label: "Announcements", value: announcementList.length, icon: Megaphone, color: "bg-violet-50 text-violet-700 dark:bg-violet-900/20" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className={`p-4 rounded-xl ${s.color}`}>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs font-medium uppercase tracking-wide opacity-70">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarCheck className="w-4 h-4" /> Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/teacher/attendance">
                <CalendarCheck className="w-4 h-4 mr-2" /> Mark Today's Attendance
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/exams">
                <FileText className="w-4 h-4 mr-2" /> View Exam Schedule
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/announcements">
                <Megaphone className="w-4 h-4 mr-2" /> View Announcements
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Megaphone className="w-4 h-4" /> Recent Announcements
            </CardTitle>
          </CardHeader>
          <CardContent>
            {announcementList.length === 0 ? (
              <p className="text-muted-foreground text-sm">No announcements</p>
            ) : (
              <div className="space-y-3">
                {announcementList.map((a: any) => (
                  <div key={a.id} className="border-b last:border-0 pb-3 last:pb-0">
                    <p className="text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{a.content}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
