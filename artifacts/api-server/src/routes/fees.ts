import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, feesTable, studentsTable } from "@workspace/db";
import {
  CreateFeeBody,
  UpdateFeeBody,
  GetFeeParams,
  UpdateFeeParams,
  RecordFeePaymentParams,
  RecordFeePaymentBody,
} from "@workspace/api-zod";
import type { AuthRequest } from "../lib/auth-middleware";

const router: IRouter = Router();

async function formatFee(f: typeof feesTable.$inferSelect) {
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, f.studentId));
  return {
    ...f,
    studentName: student?.name ?? null,
    paidDate: f.paidDate ?? null,
    term: f.term ?? null,
    transactionId: f.transactionId ?? null,
    paymentMethod: f.paymentMethod ?? null,
  };
}

router.get("/fees/stats", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId ?? 1;
  const fees = await db.select().from(feesTable).where(eq(feesTable.tenantId, tenantId));

  const totalCollected = fees.filter(f => f.status === "paid").reduce((sum, f) => sum + (f.paidAmount ?? 0), 0);
  const totalPending = fees.filter(f => f.status === "pending").reduce((sum, f) => sum + f.amount, 0);
  const totalOverdue = fees.filter(f => f.status === "overdue").reduce((sum, f) => sum + f.amount, 0);
  const overdueCount = fees.filter(f => f.status === "overdue").length;
  const total = totalCollected + totalPending + totalOverdue;
  const collectionRate = total > 0 ? Math.round((totalCollected / total) * 100) : 0;

  const thisMonth = new Date();
  const monthStr = `${thisMonth.getFullYear()}-${String(thisMonth.getMonth() + 1).padStart(2, "0")}`;
  const collectedThisMonth = fees
    .filter(f => f.status === "paid" && f.paidDate?.startsWith(monthStr))
    .reduce((sum, f) => sum + (f.paidAmount ?? 0), 0);

  res.json({ totalCollected, totalPending, totalOverdue, collectionRate, overdueCount, collectedThisMonth });
});

router.get("/fees", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId ?? 1;
  const fees = await db
    .select()
    .from(feesTable)
    .where(eq(feesTable.tenantId, tenantId))
    .orderBy(feesTable.createdAt);

  const formatted = await Promise.all(fees.map(formatFee));
  res.json(formatted);
});

router.post("/fees", async (req: AuthRequest, res): Promise<void> => {
  const parsed = CreateFeeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const tenantId = req.user?.tenantId ?? 1;
  const [fee] = await db
    .insert(feesTable)
    .values({ ...parsed.data, tenantId, paidAmount: 0 })
    .returning();

  const formatted = await formatFee(fee);
  res.status(201).json(formatted);
});

router.get("/fees/:id", async (req, res): Promise<void> => {
  const params = GetFeeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [fee] = await db.select().from(feesTable).where(eq(feesTable.id, params.data.id));
  if (!fee) {
    res.status(404).json({ error: "Fee not found" });
    return;
  }

  const formatted = await formatFee(fee);
  res.json(formatted);
});

router.patch("/fees/:id", async (req, res): Promise<void> => {
  const params = UpdateFeeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateFeeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [fee] = await db
    .update(feesTable)
    .set(parsed.data)
    .where(eq(feesTable.id, params.data.id))
    .returning();

  if (!fee) {
    res.status(404).json({ error: "Fee not found" });
    return;
  }

  const formatted = await formatFee(fee);
  res.json(formatted);
});

router.post("/fees/:id/pay", async (req, res): Promise<void> => {
  const params = RecordFeePaymentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = RecordFeePaymentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const today = new Date().toISOString().split("T")[0];
  const [fee] = await db
    .update(feesTable)
    .set({
      paidAmount: parsed.data.amount,
      paidDate: parsed.data.paidDate ?? today,
      paymentMethod: parsed.data.paymentMethod,
      transactionId: parsed.data.transactionId ?? null,
      status: "paid",
    })
    .where(eq(feesTable.id, params.data.id))
    .returning();

  if (!fee) {
    res.status(404).json({ error: "Fee not found" });
    return;
  }

  const formatted = await formatFee(fee);
  res.json(formatted);
});

export default router;
