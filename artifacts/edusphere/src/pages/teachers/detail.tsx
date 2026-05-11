import { useGetTeacher } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Mail, Phone, Calendar, BookOpen, Briefcase, DollarSign } from "lucide-react";
import { Link, useParams } from "wouter";

export default function TeacherDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: teacher, isLoading } = useGetTeacher(Number(id));

  if (isLoading) {
    return (
      <div className="max-w-3xl space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="max-w-3xl">
        <Button variant="ghost" asChild><Link href="/teachers"><ArrowLeft className="w-4 h-4 mr-2" />Back</Link></Button>
        <p className="text-muted-foreground mt-4">Teacher not found</p>
      </div>
    );
  }

  const t = teacher as any;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/teachers"><ArrowLeft className="w-4 h-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.name}</h1>
          <p className="text-sm text-muted-foreground">ID: {t.employeeId}</p>
        </div>
        <Badge variant={t.status === "active" ? "default" : "secondary"} className="ml-auto">
          {t.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Contact Information</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <p className="text-sm">{t.email}</p>
            </div>
            {t.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <p className="text-sm">{t.phone}</p>
              </div>
            )}
            {t.joinDate && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <p className="text-sm">Joined {t.joinDate}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Professional Details</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {t.qualification && (
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-muted-foreground" />
                <p className="text-sm">{t.qualification}</p>
              </div>
            )}
            {t.experience != null && (
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-muted-foreground" />
                <p className="text-sm">{t.experience} years experience</p>
              </div>
            )}
            {t.salary != null && (
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-muted-foreground" />
                <p className="text-sm">${t.salary?.toLocaleString()} / year</p>
              </div>
            )}
          </CardContent>
        </Card>

        {t.subjects && t.subjects.length > 0 && (
          <Card className="md:col-span-2">
            <CardHeader><CardTitle className="text-base">Subjects</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {t.subjects.map((s: string) => (
                  <Badge key={s} variant="secondary">{s}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
