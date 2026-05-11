import { useState } from "react";
import { useListPlans, useCreatePlan, useUpdatePlan, getListPlansQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Plus, CheckCircle, Loader2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const schema = z.object({
  name: z.string().min(1, "Name required"),
  price: z.coerce.number().min(0, "Price required"),
  maxStudents: z.coerce.number().min(1),
  maxTeachers: z.coerce.number().min(1),
});

type FormValues = z.infer<typeof schema>;

export default function PlansPage() {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const { data: plans = [], isLoading } = useListPlans();
  const createPlan = useCreatePlan();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", price: 0, maxStudents: 500, maxTeachers: 50 },
  });

  const onSubmit = (data: FormValues) => {
    createPlan.mutate({ data: { ...data, billingCycle: "monthly", features: [], isActive: true, maxStorage: 20 } as any }, {
      onSuccess: () => {
        toast.success("Plan created");
        qc.invalidateQueries({ queryKey: getListPlansQueryKey() });
        setOpen(false);
        form.reset();
      },
      onError: (e) => toast.error(e.message || "Failed to create plan"),
    });
  };

  const planColors = ["from-blue-500/10 to-indigo-500/10", "from-violet-500/10 to-purple-500/10", "from-amber-500/10 to-orange-500/10"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Subscription Plans</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage pricing tiers for EduSphere</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="new-plan-btn">
              <Plus className="w-4 h-4 mr-2" />
              New Plan
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Subscription Plan</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Plan Name</FormLabel>
                    <FormControl><Input placeholder="Enterprise" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="price" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monthly Price ($)</FormLabel>
                    <FormControl><Input type="number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="maxStudents" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Students</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="maxTeachers" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Teachers</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                <Button type="submit" className="w-full" disabled={createPlan.isPending}>
                  {createPlan.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating...</> : "Create Plan"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-72 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(plans as any[]).map((plan: any, i) => (
            <motion.div key={plan.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className={`relative overflow-hidden bg-gradient-to-br ${planColors[i % planColors.length]} border`}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-1">
                    <CreditCard className="w-5 h-5 text-primary" />
                    <h3 className="font-bold text-lg">{plan.name}</h3>
                  </div>
                  <div className="mb-6">
                    <span className="text-4xl font-bold">${plan.price}</span>
                    <span className="text-muted-foreground text-sm">/month</span>
                  </div>
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Max Students</span>
                      <span className="font-semibold">{plan.maxStudents?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Max Teachers</span>
                      <span className="font-semibold">{plan.maxTeachers}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Storage</span>
                      <span className="font-semibold">{plan.maxStorage} GB</span>
                    </div>
                  </div>
                  {plan.features && plan.features.length > 0 && (
                    <div className="space-y-1">
                      {plan.features.map((f: string) => (
                        <div key={f} className="flex items-center gap-2 text-xs">
                          <CheckCircle className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                          <span>{f}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <Badge variant={plan.isActive ? "default" : "secondary"} className="mt-4 text-[10px]">
                    {plan.isActive ? "Active" : "Inactive"}
                  </Badge>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
