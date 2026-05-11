import { Router, type IRouter } from "express";
import { eq, count } from "drizzle-orm";
import {
  db,
  studentsTable,
  teachersTable,
  classesTable,
  attendanceTable,
  feesTable,
  examsTable,
  announcementsTable,
  activityLogTable,
  tenantsTable,
  subscriptionPlansTable,
} from "@workspace/db";
import type { AuthRequest } from "../lib/auth-middleware";

const router: IRouter = Router();

router.get("/super-admin/stats", async (_req, res): Promise<void> => {
  const tenants = await db.select().from(tenantsTable);
  const activeTenants = tenants.filter(t => t.status === "active").length;
  const trialTenants = tenants.filter(t => t.status === "trial").length;
  const suspendedTenants = tenants.filter(t => t.status === "suspended").length;

  const allStudents = await db.select().from(studentsTable);
  const allTeachers = await db.select().from(teachersTable);

  const plans = await db.select().from(subscriptionPlansTable);
  const planMap = new Map(plans.map(p => [p.id, p.price]));

  const totalRevenue = tenants.reduce((sum, t) => {
    const price = planMap.get(t.planId ?? 0) ?? 0;
    return sum + price;
  }, 0);
  const mrr = totalRevenue;

  const thisMonth = new Date();
  const monthStr = `${thisMonth.getFullYear()}-${String(thisMonth.getMonth() + 1).padStart(2, "0")}`;
  const newTenantsThisMonth = tenants.filter(t => t.createdAt.toISOString().startsWith(monthStr)).length;

  res.json({
    totalTenants: tenants.length,
    activeTenants,
    trialTenants,
    suspendedTenants,
    totalStudents: allStudents.length,
    totalTeachers: allTeachers.length,
    totalRevenue,
    mrr,
    newTenantsThisMonth,
  });
});

router.get("/super-admin/revenue", async (_req, res): Promise<void> => {
  const plans = await db.select().from(subscriptionPlansTable);
  const tenants = await db.select().from(tenantsTable);

  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const label = d.toLocaleString("default", { month: "short" });
    months.push({ month: label, value: Math.random() * 5000 + 10000 });
  }

  const planMap = new Map(plans.map(p => [p.id, { name: p.name, price: p.price }]));
  const byPlan = plans.map(p => {
    const planTenants = tenants.filter(t => t.planId === p.id);
    return {
      plan: p.name,
      count: planTenants.length,
      revenue: planTenants.length * p.price,
    };
  });

  res.json({ monthly: months, byPlan });
});

router.get("/dashboard/school", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId ?? 1;

  const [studentCount] = await db.select({ count: count() }).from(studentsTable).where(eq(studentsTable.tenantId, tenantId));
  const [teacherCount] = await db.select({ count: count() }).from(teachersTable).where(eq(teachersTable.tenantId, tenantId));
  const [classCount] = await db.select({ count: count() }).from(classesTable).where(eq(classesTable.tenantId, tenantId));

  const today = new Date().toISOString().split("T")[0];
  const todayAttendance = await db.select().from(attendanceTable).where(eq(attendanceTable.tenantId, tenantId));
  const todayRecords = todayAttendance.filter(a => a.date === today);
  const presentToday = todayRecords.filter(a => a.status === "present").length;
  const attendanceToday = todayRecords.length > 0 ? Math.round((presentToday / todayRecords.length) * 100) : 0;

  const fees = await db.select().from(feesTable).where(eq(feesTable.tenantId, tenantId));
  const feesCollected = fees.filter(f => f.status === "paid").reduce((sum, f) => sum + (f.paidAmount ?? 0), 0);
  const feesPending = fees.filter(f => f.status !== "paid").reduce((sum, f) => sum + f.amount, 0);
  const overdueFeesCount = fees.filter(f => f.status === "overdue").length;

  const upcomingExams = await db.select({ count: count() }).from(examsTable).where(eq(examsTable.tenantId, tenantId));
  const [announcementCount] = await db.select({ count: count() }).from(announcementsTable).where(eq(announcementsTable.tenantId, tenantId));

  const thisMonth = new Date();
  const monthStr = `${thisMonth.getFullYear()}-${String(thisMonth.getMonth() + 1).padStart(2, "0")}`;
  const allStudents = await db.select().from(studentsTable).where(eq(studentsTable.tenantId, tenantId));
  const newStudentsThisMonth = allStudents.filter(s => s.admissionDate?.startsWith(monthStr)).length;

  res.json({
    totalStudents: studentCount?.count ?? 0,
    totalTeachers: teacherCount?.count ?? 0,
    totalClasses: classCount?.count ?? 0,
    attendanceToday,
    feesCollected,
    feesPending,
    upcomingExams: upcomingExams[0]?.count ?? 0,
    announcements: announcementCount?.count ?? 0,
    newStudentsThisMonth,
    overdueFeesCount,
  });
});

router.get("/dashboard/attendance-trend", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId ?? 1;
  const records = await db.select().from(attendanceTable).where(eq(attendanceTable.tenantId, tenantId));

  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const label = d.toLocaleString("default", { month: "short" });
    const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const monthRecords = records.filter(r => r.date.startsWith(monthStr));
    const present = monthRecords.filter(r => r.status === "present").length;
    const rate = monthRecords.length > 0 ? Math.round((present / monthRecords.length) * 100) : 0;
    months.push({ month: label, value: rate });
  }

  res.json(months);
});

router.get("/dashboard/fee-trend", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId ?? 1;
  const fees = await db.select().from(feesTable).where(eq(feesTable.tenantId, tenantId));

  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const label = d.toLocaleString("default", { month: "short" });
    const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const collected = fees
      .filter(f => f.status === "paid" && f.paidDate?.startsWith(monthStr))
      .reduce((sum, f) => sum + (f.paidAmount ?? 0), 0);
    months.push({ month: label, value: collected });
  }

  res.json(months);
});

router.get("/dashboard/recent-activity", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId ?? 1;

  const activities = await db
    .select()
    .from(activityLogTable)
    .where(eq(activityLogTable.tenantId, tenantId))
    .orderBy(activityLogTable.createdAt)
    .limit(10);

  res.json(activities.map(a => ({
    ...a,
    actor: a.actor ?? null,
  })));
});

export default router;
