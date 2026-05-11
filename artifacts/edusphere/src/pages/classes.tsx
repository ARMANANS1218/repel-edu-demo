import { useState } from "react";
import { useListClasses, useCreateClass, getListClassesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, BookCheck, Users, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const schema = z.object({
  name: z.string().min(1, "Class name required"),
  section: z.string().min(1, "Section required"),
  academicYear: z.string().min(1, "Academic year required"),
  room: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function ClassesPage() {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const { data: classes = [], isLoading } = useListClasses();
  const createClass = useCreateClass();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", section: "", academicYear: "2025-2026", room: "" },
  });

  const onSubmit = (data: FormValues) => {
    createClass.mutate({ data: { ...data, room: data.room || null } as any }, {
      onSuccess: () => {
        toast.success("Class created");
        qc.invalidateQueries({ queryKey: getListClassesQueryKey() });
        setOpen(false);
        form.reset({ name: "", section: "", academicYear: "2025-2026", room: "" });
      },
      onError: (e) => toast.error(e.message || "Failed to create class"),
    });
  };

  const classList = classes as any[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Classes</h1>
          <p className="text-sm text-muted-foreground mt-1">{classList.length} active sections</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="new-class-btn">
              <Plus className="w-4 h-4 mr-2" />
              New Class
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Class</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Class Name</FormLabel><FormControl><Input placeholder="Grade 10" {...field} data-testid="class-name" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="section" render={({ field }) => (
                    <FormItem><FormLabel>Section</FormLabel><FormControl><Input placeholder="A" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="academicYear" render={({ field }) => (
                    <FormItem><FormLabel>Academic Year</FormLabel><FormControl><Input placeholder="2025-2026" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="room" render={({ field }) => (
                    <FormItem><FormLabel>Room (optional)</FormLabel><FormControl><Input placeholder="101" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <Button type="submit" className="w-full" disabled={createClass.isPending}>
                  {createClass.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating...</> : "Create Class"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
      ) : classList.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <BookCheck className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">No classes yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {classList.map((cls: any, i) => (
            <motion.div key={cls.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-lg leading-tight">{cls.name}</h3>
                      <p className="text-sm text-muted-foreground">Section {cls.section}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                      {cls.section}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-muted/50 p-2 text-center">
                      <p className="text-lg font-bold">{cls.totalStudents ?? 0}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Students</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 p-2 text-center">
                      <p className="text-xs font-semibold truncate">{cls.room ?? "—"}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Room</p>
                    </div>
                  </div>
                  {cls.teacherName && (
                    <p className="text-xs text-muted-foreground mt-3">
                      Teacher: <span className="text-foreground font-medium">{cls.teacherName}</span>
                    </p>
                  )}
                  <p className="text-[10px] text-muted-foreground mt-1">{cls.academicYear}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
