import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateTeacher, getListTeachersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(2, "Name required"),
  email: z.string().email("Valid email required"),
  employeeId: z.string().min(1, "Employee ID required"),
  phone: z.string().optional(),
  qualification: z.string().optional(),
  experience: z.coerce.number().optional(),
  salary: z.coerce.number().optional(),
  joinDate: z.string().optional(),
  subjects: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function NewTeacherPage() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const createTeacher = useCreateTeacher();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", employeeId: "", phone: "", qualification: "", subjects: "", joinDate: "" },
  });

  const onSubmit = (data: FormValues) => {
    const subjects = data.subjects ? data.subjects.split(",").map(s => s.trim()).filter(Boolean) : [];
    createTeacher.mutate({
      data: {
        name: data.name,
        email: data.email,
        employeeId: data.employeeId,
        phone: data.phone || null,
        qualification: data.qualification || null,
        experience: data.experience ?? null,
        salary: data.salary ?? null,
        joinDate: data.joinDate || null,
        subjects,
        status: "active",
      } as any
    }, {
      onSuccess: () => {
        toast.success("Teacher added successfully");
        qc.invalidateQueries({ queryKey: getListTeachersQueryKey() });
        setLocation("/teachers");
      },
      onError: (e) => toast.error(e.message || "Failed to add teacher"),
    });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/teachers"><ArrowLeft className="w-4 h-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Add Teacher</h1>
          <p className="text-sm text-muted-foreground">Add a new faculty member</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Teacher Information</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Prof. Robert Williams" {...field} data-testid="teacher-name" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="employeeId" render={({ field }) => (
                  <FormItem><FormLabel>Employee ID</FormLabel><FormControl><Input placeholder="EMP001" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" placeholder="teacher@school.edu" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="qualification" render={({ field }) => (
                  <FormItem><FormLabel>Qualification</FormLabel><FormControl><Input placeholder="M.Sc. Mathematics" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="experience" render={({ field }) => (
                  <FormItem><FormLabel>Experience (years)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="salary" render={({ field }) => (
                  <FormItem><FormLabel>Salary ($)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="joinDate" render={({ field }) => (
                  <FormItem><FormLabel>Join Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="subjects" render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Subjects (comma separated)</FormLabel>
                    <FormControl><Input placeholder="Mathematics, Physics" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={createTeacher.isPending} data-testid="submit-teacher">
                  {createTeacher.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Adding...</> : "Add Teacher"}
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/teachers">Cancel</Link>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
