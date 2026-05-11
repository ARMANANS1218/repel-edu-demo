import { useListExams } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, FileText, Eye, Calendar } from "lucide-react";
import { Link } from "wouter";

const statusVariant: Record<string, "default" | "secondary" | "outline"> = {
  scheduled: "secondary",
  completed: "default",
  cancelled: "outline",
};

export default function ExamsPage() {
  const { data: exams = [], isLoading } = useListExams();
  const list = exams as any[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Examinations</h1>
          <p className="text-sm text-muted-foreground mt-1">{list.length} exams total</p>
        </div>
        <Button asChild data-testid="new-exam-btn">
          <Link href="/exams/new">
            <Plus className="w-4 h-4 mr-2" />
            Schedule Exam
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : list.length === 0 ? (
            <div className="py-16 text-center">
              <FileText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No exams scheduled</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Exam</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((exam: any) => (
                  <TableRow key={exam.id} className="hover:bg-muted/30">
                    <TableCell>
                      <p className="font-medium text-sm">{exam.name}</p>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{exam.subject}</TableCell>
                    <TableCell className="text-sm">{exam.className ?? "—"}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm">
                        <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                        {exam.date}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{exam.totalMarks} <span className="text-muted-foreground text-xs">(pass: {exam.passingMarks})</span></TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[exam.status] ?? "secondary"} className="text-[10px]">
                        {exam.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/exams/${exam.id}`}>
                          <Eye className="w-4 h-4" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
