import { useState } from "react";
import { useListTenants, useSuspendTenant, useActivateTenant, useListPlans, getListTenantsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2, Search, Plus, Ban, CheckCircle, MoreHorizontal } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function TenantsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const qc = useQueryClient();

  const { data, isLoading } = useListTenants({
    page,
    limit: 20,
    status: statusFilter === "all" ? undefined : (statusFilter as any),
    search: search || undefined,
  });

  const suspend = useSuspendTenant();
  const activate = useActivateTenant();

  const handleSuspend = (id: number, name: string) => {
    suspend.mutate({ id }, {
      onSuccess: () => {
        toast.success(`${name} suspended`);
        qc.invalidateQueries({ queryKey: getListTenantsQueryKey() });
      },
      onError: () => toast.error("Failed to suspend tenant"),
    });
  };

  const handleActivate = (id: number, name: string) => {
    activate.mutate({ id }, {
      onSuccess: () => {
        toast.success(`${name} activated`);
        qc.invalidateQueries({ queryKey: getListTenantsQueryKey() });
      },
      onError: () => toast.error("Failed to activate tenant"),
    });
  };

  const tenants = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tenants</h1>
          <p className="text-sm text-muted-foreground mt-1">{data?.total ?? 0} schools on the platform</p>
        </div>
        <Button asChild data-testid="new-tenant-btn">
          <Link href="/super-admin/tenants/new">
            <Plus className="w-4 h-4 mr-2" />
            New School
          </Link>
        </Button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search schools..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
            data-testid="tenant-search"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-36" data-testid="status-filter">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="trial">Trial</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-44 w-full rounded-xl" />)}
        </div>
      ) : tenants.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <Building2 className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">No schools found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tenants.map(tenant => (
            <Card key={tenant.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                      {tenant.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm leading-tight">{tenant.name}</h3>
                      <p className="text-xs text-muted-foreground">{tenant.slug}{tenant.domain ? ` · ${tenant.domain}` : ""}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={tenant.status === "active" ? "default" : tenant.status === "trial" ? "secondary" : "destructive"} className="text-[10px]">
                      {tenant.status}
                    </Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {tenant.status !== "suspended" ? (
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleSuspend(tenant.id, tenant.name)}
                            data-testid={`suspend-${tenant.id}`}
                          >
                            <Ban className="w-4 h-4 mr-2" />
                            Suspend
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem
                            onClick={() => handleActivate(tenant.id, tenant.name)}
                            data-testid={`activate-${tenant.id}`}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Activate
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-lg bg-muted/50 p-2">
                    <p className="text-lg font-bold text-foreground">{tenant.totalStudents ?? 0}</p>
                    <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">Students</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2">
                    <p className="text-lg font-bold text-foreground">{tenant.totalTeachers ?? 0}</p>
                    <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">Teachers</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2">
                    <p className="text-lg font-bold text-foreground truncate">{tenant.planName ?? "—"}</p>
                    <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">Plan</p>
                  </div>
                </div>

                {tenant.adminEmail && (
                  <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                    Admin: <span className="text-foreground font-medium">{tenant.adminName}</span>
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
