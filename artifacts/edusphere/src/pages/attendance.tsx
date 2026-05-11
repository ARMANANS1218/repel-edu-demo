import { useState } from "react";
import {
  useListClasses,
  useListStudents,
  useListAttendance,
  useMarkAttendance,
  useGetAttendanceStats,
  getListAttendanceQueryKey,
  getGetAttendanceStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { CalendarCheck, CheckCircle, XCircle, Clock, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

type AttendanceStatus = "present" | "absent" | "late";

export default function AttendancePage() {
  const qc = useQueryClient();
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [statusMap, setStatusMap] = useState<Record<number, AttendanceStatus>>({});
  const [saving, setSaving] = useState(false);

  const { data: classes = [] } = useListClasses();
  const { data: students } = useListStudents({ page: 1, limit: 100 });
  const { data: stats } = useGetAttendanceStats({ classId: selectedClass ? Number(selectedClass) : undefined });
  const markAttendance = useMarkAttendance();

  const classList = classes as any[];
  const allStudents = (students?.data ?? []) as any[];
  const classStudents = selectedClass
    ? allStudents.filter((s: any) => String(s.classId) === selectedClass)
    : [];

  const getStatus = (studentId: number): AttendanceStatus =>
    statusMap[studentId] ?? "present";

  const toggleStatus = (studentId: number) => {
    setStatusMap(prev => {
      const current = prev[studentId] ?? "present";
      const next: AttendanceStatus =
        current === "present" ? "absent" : current === "absent" ? "late" : "present";
      return { ...prev, [studentId]: next };
    });
  };

  const handleSave = async () => {
    if (!selectedClass) {
      toast.error("Please select a class");
      return;
    }
    setSaving(true);
    const records = classStudents.map((s: any) => ({
      studentId: s.id,
      status: getStatus(s.id),
    }));

    markAttendance.mutate(
      { data: { classId: Number(selectedClass), date: selectedDate, records } },
      {
        onSuccess: () => {
          toast.success("Attendance saved successfully");
          qc.invalidateQueries({ queryKey: getListAttendanceQueryKey() });
          qc.invalidateQueries({ queryKey: getGetAttendanceStatsQueryKey() });
          setSaving(false);
        },
        onError: (e) => {
          toast.error(e.message || "Failed to save attendance");
          setSaving(false);
        },
      }
    );
  };

  const statusColors: Record<AttendanceStatus, string> = {
    present: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-700",
    absent: "bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-700",
    late: "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-700",
  };

  const statusIcon = {
    present: <CheckCircle className="w-4 h-4" />,
    absent: <XCircle className="w-4 h-4" />,
    late: <Clock className="w-4 h-4" />,
  };

  const present = classStudents.filter((s: any) => getStatus(s.id) === "present").length;
  const absent = classStudents.filter((s: any) => getStatus(s.id) === "absent").length;
  const late = classStudents.filter((s: any) => getStatus(s.id) === "late").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Attendance</h1>
          <p className="text-sm text-muted-foreground mt-1">Mark and track daily attendance</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Days", value: (stats as any)?.totalDays ?? 0, color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20" },
          { label: "Avg Rate", value: `${(stats as any)?.attendanceRate ?? 0}%`, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20" },
          { label: "Present Records", value: (stats as any)?.presentCount ?? 0, color: "text-green-600 bg-green-50 dark:bg-green-900/20" },
          { label: "Absent Records", value: (stats as any)?.absentCount ?? 0, color: "text-rose-600 bg-rose-50 dark:bg-rose-900/20" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className={`p-4 rounded-xl ${s.color}`}>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs font-medium uppercase tracking-wide opacity-75">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Mark Attendance</CardTitle>
          <CardDescription>Select class and date, then toggle each student's status</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-3 flex-wrap">
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger className="w-52" data-testid="class-selector">
                <SelectValue placeholder="Select class" />
              </SelectTrigger>
              <SelectContent>
                {classList.map((cls: any) => (
                  <SelectItem key={cls.id} value={String(cls.id)}>
                    {cls.name} - {cls.section}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="w-44"
              data-testid="date-picker"
            />
            {selectedClass && classStudents.length > 0 && (
              <div className="flex gap-2 ml-auto text-sm">
                <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 hover:bg-emerald-100">{present} Present</Badge>
                <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 hover:bg-rose-100">{absent} Absent</Badge>
                <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 hover:bg-amber-100">{late} Late</Badge>
              </div>
            )}
          </div>

          {!selectedClass ? (
            <div className="py-12 text-center">
              <CalendarCheck className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">Select a class to mark attendance</p>
            </div>
          ) : classStudents.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">No students in this class</p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {classStudents.map((student: any) => {
                  const status = getStatus(student.id);
                  return (
                    <button
                      key={student.id}
                      onClick={() => toggleStatus(student.id)}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${statusColors[status]}`}
                      data-testid={`attendance-${student.id}`}
                    >
                      <div className="w-8 h-8 rounded-full bg-white/50 flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {student.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{student.name}</p>
                        <p className="text-xs opacity-60">{student.rollNumber}</p>
                      </div>
                      <div className="flex-shrink-0">
                        {statusIcon[status]}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2">
                <Button onClick={handleSave} disabled={saving || markAttendance.isPending} data-testid="save-attendance">
                  {saving || markAttendance.isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
                  ) : (
                    <><Save className="w-4 h-4 mr-2" />Save Attendance</>
                  )}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
