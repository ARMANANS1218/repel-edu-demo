import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateFee, useListStudents, getListFeesQueryKey } from "@workspace/api-client-react";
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
  studentId: z.coerce.number().positive("Select a student"),
  feeType: z.string().min(1, "Fee type required"),
  amount: z.coerce.number().positive("Amount required"),
  dueDate: z.string().min(1, "Due date required"),
  academicYear: z.string().min(1, "Academic year required"),
  term: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function NewFeePage() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { data: studentsData } = useListStudents({ page: 1, limit: 500 });
  const createFee = useCreateFee();
  const students = (studentsData?.data ?? []) as any[];

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { feeType: "", academicYear: "2025-2026", term: "", dueDate: "" },
  });

  const onSubmit = (data: FormValues) => {
    createFee.mutate({
      data: {
        ...data,
        term: data.term || null,
        status: "pending",
      } as any
    }, {
      onSuccess: () => {
        toast.success("Fee record created");
        qc.invalidateQueries({ queryKey: getListFeesQueryKey() });
        setLocation("/fees");
      },
      onError: (e) => toast.error(e.message || "Failed to create fee"),
    });
  };

  return (
    <div className="max-w-xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/fees"><ArrowLeft className="w-4 h-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create Fee Record</h1>
          <p className="text-sm text-muted-foreground">Add a new fee for a student</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Fee Details</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="studentId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Student</FormLabel>
                  <Select onValueChange={field.onChange} value={String(field.value || "")}>
                    <FormControl><SelectTrigger data-testid="student-select"><SelectValue placeholder="Select student" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {students.map((s: any) => (
                        <SelectItem key={s.id} value={String(s.id)}>{s.name} ({s.rollNumber})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="feeType" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fee Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {["Tuition", "Lab", "Sports", "Transport", "Library", "Examination", "Other"].map(t => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="amount" render={({ field }) => (
                  <FormItem><FormLabel>Amount ($)</FormLabel><FormControl><Input type="number" {...field} data-testid="fee-amount" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="dueDate" render={({ field }) => (
                  <FormItem><FormLabel>Due Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="term" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Term (optional)</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select term" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="Term 1">Term 1</SelectItem>
                        <SelectItem value="Term 2">Term 2</SelectItem>
                        <SelectItem value="Term 3">Term 3</SelectItem>
                        <SelectItem value="Annual">Annual</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="academicYear" render={({ field }) => (
                  <FormItem className="col-span-2"><FormLabel>Academic Year</FormLabel><FormControl><Input placeholder="2025-2026" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={createFee.isPending} data-testid="submit-fee">
                  {createFee.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating...</> : "Create Fee"}
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/fees">Cancel</Link>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
