import { useGetStudent } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Mail, Phone, Calendar, Droplets, Users, MapPin, BookOpen, GraduationCap } from "lucide-react";
import { Link, useParams } from "wouter";

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: student, isLoading } = useGetStudent(Number(id));

  if (isLoading) {
    return (
      <div className="max-w-3xl space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="max-w-3xl">
        <Button variant="ghost" asChild><Link href="/students"><ArrowLeft className="w-4 h-4 mr-2" />Back</Link></Button>
        <p className="text-muted-foreground mt-4">Student not found</p>
      </div>
    );
  }

  const s = student as any;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/students"><ArrowLeft className="w-4 h-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{s.name}</h1>
          <p className="text-sm text-muted-foreground">Roll No. {s.rollNumber}</p>
        </div>
        <Badge variant={s.status === "active" ? "default" : "secondary"} className="ml-auto">
          {s.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-base">Personal Information</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-y-4 gap-x-6">
              {[
                { icon: Mail, label: "Email", value: s.email },
                { icon: Calendar, label: "Date of Birth", value: s.dateOfBirth ?? "—" },
                { icon: Users, label: "Gender", value: s.gender ? s.gender.charAt(0).toUpperCase() + s.gender.slice(1) : "—" },
                { icon: Droplets, label: "Blood Group", value: s.bloodGroup ?? "—" },
                { icon: BookOpen, label: "Class", value: s.className ?? "—" },
                { icon: GraduationCap, label: "Admission Date", value: s.admissionDate ?? "—" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-2">
                  <Icon className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-sm font-medium">{value}</p>
                  </div>
                </div>
              ))}
              {s.address && (
                <div className="flex items-start gap-2 col-span-2">
                  <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Address</p>
                    <p className="text-sm font-medium">{s.address}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Parent / Guardian</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {s.parentName && (
                <div>
                  <p className="text-xs text-muted-foreground">Name</p>
                  <p className="text-sm font-medium">{s.parentName}</p>
                </div>
              )}
              {s.parentPhone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <p className="text-sm">{s.parentPhone}</p>
                </div>
              )}
              {s.parentEmail && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <p className="text-sm truncate">{s.parentEmail}</p>
                </div>
              )}
              {!s.parentName && !s.parentPhone && !s.parentEmail && (
                <p className="text-sm text-muted-foreground">No parent information</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
