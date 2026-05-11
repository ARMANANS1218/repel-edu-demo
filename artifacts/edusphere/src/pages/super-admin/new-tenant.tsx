import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateTenant, useListPlans, getListTenantsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(2, "School name required"),
  slug: z.string().min(2, "Slug required").regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, hyphens only"),
  adminEmail: z.string().email("Valid email required"),
  adminName: z.string().min(2, "Admin name required"),
  adminPassword: z.string().min(8, "Min 8 characters"),
  planId: z.coerce.number().positive("Select a plan"),
  address: z.string().optional(),
  phone: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function NewTenantPage() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { data: plans = [] } = useListPlans();
  const createTenant = useCreateTenant();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", slug: "", adminEmail: "", adminName: "", adminPassword: "Admin@123", address: "", phone: "" },
  });

  const onSubmit = (data: FormValues) => {
    createTenant.mutate({ data: data as any }, {
      onSuccess: () => {
        toast.success("School created successfully");
        qc.invalidateQueries({ queryKey: getListTenantsQueryKey() });
        setLocation("/super-admin/tenants");
      },
      onError: (e) => toast.error(e.message || "Failed to create school"),
    });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/super-admin/tenants">
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">New School</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Onboard a new school to EduSphere</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">School Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>School Name</FormLabel>
                    <FormControl><Input placeholder="Springfield Academy" {...field} data-testid="school-name" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="slug" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unique Slug</FormLabel>
                    <FormControl><Input placeholder="springfield" {...field} data-testid="school-slug" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="planId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subscription Plan</FormLabel>
                    <Select onValueChange={field.onChange} value={String(field.value || "")}>
                      <FormControl>
                        <SelectTrigger data-testid="plan-select">
                          <SelectValue placeholder="Select plan" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {plans.map((p: any) => (
                          <SelectItem key={p.id} value={String(p.id)}>{p.name} — ${p.price}/mo</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="adminName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Admin Name</FormLabel>
                    <FormControl><Input placeholder="Dr. Jane Smith" {...field} data-testid="admin-name" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="adminEmail" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Admin Email</FormLabel>
                    <FormControl><Input type="email" placeholder="admin@school.edu" {...field} data-testid="admin-email" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="adminPassword" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Initial Password</FormLabel>
                    <FormControl><Input type="password" {...field} data-testid="admin-password" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone (optional)</FormLabel>
                    <FormControl><Input placeholder="+1 (555) 000-0000" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="address" render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Address (optional)</FormLabel>
                    <FormControl><Input placeholder="123 Education Blvd, Springfield, IL" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={createTenant.isPending} data-testid="submit-tenant">
                  {createTenant.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating...</> : "Create School"}
                </Button>
                <Button type="button" variant="outline" asChild>
                  <Link href="/super-admin/tenants">Cancel</Link>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
