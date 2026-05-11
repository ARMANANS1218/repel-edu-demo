import { useState } from "react";
import {
  useGetExam,
  useListExamMarks,
  useListStudents,
  useEnterExamMarks,
  getListExamMarksQueryKey,
  getGetExamQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { Link, useParams } from "wouter";
import { toast } from "sonner";

export default function ExamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const examId = Number(id);
  const qc = useQueryClient();
  const { data: exam, isLoading: examLoading } = useGetExam(examId);
  const { data: marks = [] } = useListExamMarks(examId);
  const { data: students } = useListStudents({ page: 1, limit: 100 });
  const enterMarks = useEnterExamMarks();

  const [marksMap, setMarksMap] = useState<Record<number, string>>({});

  const examData = exam as any;
  const marksList = marks as any[];
  const studentsList = (students?.data ?? []) as any[];

  const classStudents = examData
    ? studentsList.filter((s: any) => s.classId === examData.classId)
    : [];

  const getExistingMark = (studentId: number) => {
    return marksList.find((m: any) => m.studentId === studentId);
  };

  const handleSaveMarks = () => {
    const records = classStudents
      .filter((s: any) => marksMap[s.id] !== undefined && marksMap[s.id] !== "")
      .map((s: any) => ({
        studentId: s.id,
        marksObtained: Number(marksMap[s.id]),
      }));

    if (records.length === 0) {
      toast.error("Enter marks for at least one student");
      return;
    }

    enterMarks.mutate({ id: examId, data: { marks: records } }, {
      onSuccess: () => {
        toast.success("Marks saved successfully");
        qc.invalidateQueries({ queryKey: getListExamMarksQueryKey(examId) });
        qc.invalidateQueries({ queryKey: getGetExamQueryKey(examId) });
        setMarksMap({});
      },
      onError: (e) => toast.error(e.message || "Failed to save marks"),
    });
  };

  if (examLoading) {
    return (
      <div className="max-w-4xl space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!examData) {
    return (
      <div className="max-w-4xl">
        <Button variant="ghost" asChild><Link href="/exams"><ArrowLeft className="w-4 h-4 mr-2" />Back</Link></Button>
        <p className="text-muted-foreground mt-4">Exam not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/exams"><ArrowLeft className="w-4 h-4" /></Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{examData.name}</h1>
          <p className="text-sm text-muted-foreground">{examData.subject} · {examData.className}</p>
        </div>
        <Badge variant={examData.status === "completed" ? "default" : "secondary"}>
          {examData.status}
        </Badge>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Date", value: examData.date },
          { label: "Total Marks", value: examData.totalMarks },
          { label: "Passing Marks", value: examData.passingMarks },
          { label: "Time", value: examData.startTime ? `${examData.startTime} – ${examData.endTime}` : "—" },
        ].map(s => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">{s.label}</p>
              <p className="font-semibold mt-1">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Marks Entry</CardTitle>
          <CardDescription>
            {marksList.length > 0
              ? `${marksList.length} marks recorded — you can update them below`
              : "Enter marks for each student"}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Roll No.</TableHead>
                <TableHead>Marks Obtained</TableHead>
                <TableHead>Grade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {classStudents.map((student: any) => {
                const existing = getExistingMark(student.id);
                const inputVal = marksMap[student.id] ?? (existing ? String(existing.marksObtained) : "");
                return (
                  <TableRow key={student.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0">
                          {student.name.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium">{student.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-mono">{student.rollNumber}</TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min={0}
                        max={examData.totalMarks}
                        value={inputVal}
                        onChange={e => setMarksMap(prev => ({ ...prev, [student.id]: e.target.value }))}
                        className="w-24 h-8 text-sm"
                        placeholder="—"
                        data-testid={`marks-${student.id}`}
                      />
                    </TableCell>
                    <TableCell>
                      {existing ? (
                        <Badge variant={existing.marksObtained >= examData.passingMarks ? "default" : "destructive"} className="text-[10px]">
                          {existing.grade ?? "—"}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-sm">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {classStudents.length > 0 && (
            <div className="p-4 border-t flex justify-end">
              <Button onClick={handleSaveMarks} disabled={enterMarks.isPending} data-testid="save-marks">
                {enterMarks.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
                ) : (
                  <><Save className="w-4 h-4 mr-2" />Save Marks</>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
