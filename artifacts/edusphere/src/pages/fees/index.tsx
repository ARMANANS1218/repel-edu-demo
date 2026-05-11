import { useState } from "react";
import {
  useListFees,
  useGetFeeStats,
  useRecordFeePayment,
  getListFeesQueryKey,
  getGetFeeStatsQueryKey,
  PaymentInputPaymentMethod,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard, Plus, Search, DollarSign, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function FeesPage() {
  const [search, setSearch] = useState("");
  const [payDialog, setPayDialog] = useState<{ feeId: number; amount: number } | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState<PaymentInputPaymentMethod>(PaymentInputPaymentMethod.online);
  const qc = useQueryClient();

  const { data: fees = [], isLoading } = useListFees();
  const { data: stats, isLoading: statsLoading } = useGetFeeStats();
  const recordPayment = useRecordFeePayment();

  const feeList = fees as any[];
  const filtered = feeList.filter(f =>
    !search ||
    f.studentName?.toLowerCase().includes(search.toLowerCase()) ||
    f.feeType.toLowerCase().includes(search.toLowerCase())
  );

  const handlePayment = () => {
    if (!payDialog) return;
    recordPayment.mutate({
      id: payDialog.feeId,
      data: {
        amount: Number(payAmount) || payDialog.amount,
        paymentMethod: payMethod,
        paidDate: new Date().toISOString().split("T")[0],
      }
    }, {
      onSuccess: () => {
        toast.success("Payment recorded");
        qc.invalidateQueries({ queryKey: getListFeesQueryKey() });
        qc.invalidateQueries({ queryKey: getGetFeeStatsQueryKey() });
        setPayDialog(null);
        setPayAmount("");
      },
      onError: (e) => toast.error(e.message || "Failed to record payment"),
    });
  };

  const statusVariant: Record<string, any> = {
    paid: "default",
    pending: "secondary",
    overdue: "destructive",
    partial: "outline",
  };

  const s = stats as any;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fee Management</h1>
          <p className="text-sm text-muted-foreground mt-1">Track and collect student fees</p>
        </div>
        <Button asChild data-testid="new-fee-btn">
          <Link href="/fees/new">
            <Plus className="w-4 h-4 mr-2" />
            Create Fee
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: "Collected", value: `$${(s?.totalCollected ?? 0).toLocaleString()}`, icon: DollarSign, color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400" },
          { label: "Pending", value: `$${(s?.totalPending ?? 0).toLocaleString()}`, icon: CreditCard, color: "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400" },
          { label: "Overdue", value: `$${(s?.totalOverdue ?? 0).toLocaleString()}`, icon: AlertTriangle, color: "bg-rose-50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400" },
          { label: "This Month", value: `$${(s?.collectedThisMonth ?? 0).toLocaleString()}`, icon: CheckCircle, color: "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400" },
          { label: "Overdue Count", value: s?.overdueCount ?? 0, icon: AlertTriangle, color: "bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400" },
          { label: "Collection Rate", value: `${s?.collectionRate ?? 0}%`, icon: TrendingUp, color: "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400" },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <Card>
              <CardContent className={`p-4 rounded-xl ${stat.color}`}>
                {statsLoading ? <Skeleton className="h-6 w-16 mb-1" /> : <p className="text-lg font-bold">{stat.value}</p>}
                <p className="text-[10px] font-medium uppercase tracking-wide opacity-70">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by student or fee type..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
              data-testid="fee-search"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center">
              <CreditCard className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No fees found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Fee Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((fee: any) => (
                  <TableRow key={fee.id} className="hover:bg-muted/30">
                    <TableCell className="font-medium text-sm">{fee.studentName ?? "—"}</TableCell>
                    <TableCell className="text-sm">{fee.feeType}</TableCell>
                    <TableCell className="text-sm font-semibold">${fee.amount.toLocaleString()}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{fee.dueDate}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{fee.paymentMethod ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[fee.status] ?? "secondary"} className="text-[10px]">
                        {fee.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {fee.status !== "paid" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => {
                            setPayDialog({ feeId: fee.id, amount: fee.amount });
                            setPayAmount(String(fee.amount));
                          }}
                          data-testid={`pay-${fee.id}`}
                        >
                          Record Payment
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!payDialog} onOpenChange={() => setPayDialog(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <label className="text-sm font-medium">Amount ($)</label>
              <Input
                type="number"
                value={payAmount}
                onChange={e => setPayAmount(e.target.value)}
                className="mt-1.5"
                data-testid="payment-amount"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Payment Method</label>
              <Select value={payMethod} onValueChange={(v) => setPayMethod(v as PaymentInputPaymentMethod)}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="online">Online</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={handlePayment} disabled={recordPayment.isPending} data-testid="confirm-payment">
              {recordPayment.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Recording...</> : "Confirm Payment"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TrendingUp({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}
