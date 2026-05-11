import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateExam, useListClasses, getListExamsQueryKey } from "@workspace/api-client-react";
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
  name: z.string().min(2, "Exam name required"),
  subject: z.string().min(1, "Subject required"),
  classId: z.coerce.number().positive("Select a class"),
  date: z.string().min(1, "Date required"),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  totalMarks: z.coerce.number().min(1).default(100),
  passingMarks: z.coerce.number().min(1).default(40),
});

type FormValues = z.infer<typeof schema>;

export default function NewExamPage() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { data: classes = [] } = useListClasses();
  const createExam = useCreateExam();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", subject: "", date: "", startTime: "", endTime: "", totalMarks: 100, passingMarks: 40 },
  });

  const onSubmit = (data: FormValues) => {
    createExam.mutate({
      data: {
        ...data,
        startTime: data.startTime || null,
        endTime: data.endTime || null,
        status: "scheduled",
      } as any
    }, {
      onSuccess: () => {
        toast.success("Exam scheduled successfully");
        qc.invalidateQueries({ queryKey: getListExamsQueryKey() });
        setLocation("/exams");
      },
      onError: (e) => toast.error(e.message || "Failed to schedule exam"),
    });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/exams"><ArrowLeft className="w-4 h-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Schedule Exam</h1>
          <p className="text-sm text-muted-foreground">Create a new examination</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Exam Details</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem className="col-span-2"><FormLabel>Exam Name</FormLabel><FormControl><Input placeholder="Mid-Term Mathematics" {...field} data-testid="exam-name" /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="subject" render={({ field }) => (
                  <FormItem><FormLabel>Subject</FormLabel><FormControl><Input placeholder="Mathematics" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="classId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Class</FormLabel>
                    <Select onValueChange={field.onChange} value={String(field.value || "")}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {(classes as any[]).map((c: any) => (
                          <SelectItem key={c.id} value={String(c.id)}>{c.name} - {c.section}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="date" render={({ field }) => (
                  <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="startTime" render={({ field }) => (
                  <FormItem><FormLabel>Start Time</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="endTime" render={({ field }) => (
                  <FormItem><FormLabel>End Time</FormLabel><FormControl><Input type="time" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="totalMarks" render={({ field }) => (
                  <FormItem><FormLabel>Total Marks</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="passingMarks" render={({ field }) => (
                  <FormItem><FormLabel>Passing Marks</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={createExam.isPending} data-testid="submit-exam">
                  {createExam.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Scheduling...</> : "Schedule Exam"}
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/exams">Cancel</Link>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
