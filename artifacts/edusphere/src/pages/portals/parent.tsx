import { useListAnnouncements, useListFees, useListExams, useListStudents } from "@workspace/api-client-react";
import { useAuth } from "@/components/auth-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Megaphone, CreditCard, FileText, GraduationCap } from "lucide-react";

export default function ParentPortal() {
  const { user } = useAuth();
  const { data: announcements = [] } = useListAnnouncements();
  const { data: fees = [] } = useListFees();
  const { data: exams = [] } = useListExams();

  const announcementList = (announcements as any[]).slice(0, 5);
  const pendingFees = (fees as any[]).filter((f: any) => f.status !== "paid").slice(0, 5);
  const upcomingExams = (exams as any[]).filter((e: any) => e.status === "scheduled").slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Welcome, {user?.name}</h1>
        <p className="text-sm text-muted-foreground mt-1">Parent Portal — Track your child's progress</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Upcoming Exams", value: upcomingExams.length, icon: FileText, color: "bg-blue-50 text-blue-700 dark:bg-blue-900/20" },
          { label: "Outstanding Fees", value: pendingFees.length, icon: CreditCard, color: "bg-amber-50 text-amber-700 dark:bg-amber-900/20" },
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
              <CreditCard className="w-4 h-4" /> Outstanding Fees
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingFees.length === 0 ? (
              <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">All fees are paid. Great!</p>
            ) : (
              <div className="space-y-3">
                {pendingFees.map((fee: any) => (
                  <div key={fee.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium">{fee.feeType}</p>
                      <p className="text-xs text-muted-foreground">Due {fee.dueDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">${fee.amount.toLocaleString()}</p>
                      <Badge variant={fee.status === "overdue" ? "destructive" : "secondary"} className="text-[10px]">{fee.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Megaphone className="w-4 h-4" /> School Announcements
            </CardTitle>
          </CardHeader>
          <CardContent>
            {announcementList.length === 0 ? (
              <p className="text-sm text-muted-foreground">No announcements</p>
            ) : (
              <div className="space-y-3">
                {announcementList.map((a: any) => (
                  <div key={a.id} className="border-b last:border-0 pb-3 last:pb-0">
                    <p className="text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{a.content}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{new Date(a.createdAt).toLocaleDateString()}</p>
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
