import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, attendanceTable, studentsTable, classesTable } from "@workspace/db";
import { MarkAttendanceBody } from "@workspace/api-zod";
import type { AuthRequest } from "../lib/auth-middleware";

const router: IRouter = Router();

router.get("/attendance/stats", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId ?? 1;

  const records = await db
    .select()
    .from(attendanceTable)
    .where(eq(attendanceTable.tenantId, tenantId));

  const totalDays = new Set(records.map(r => r.date)).size;
  const presentCount = records.filter(r => r.status === "present").length;
  const absentCount = records.filter(r => r.status === "absent").length;
  const lateCount = records.filter(r => r.status === "late").length;
  const attendanceRate = records.length > 0
    ? Math.round((presentCount / records.length) * 100)
    : 0;

  const classes = await db.select().from(classesTable).where(eq(classesTable.tenantId, tenantId));
  const byClass = classes.map(cls => {
    const classRecords = records.filter(r => r.classId === cls.id);
    const classPresent = classRecords.filter(r => r.status === "present").length;
    const rate = classRecords.length > 0 ? Math.round((classPresent / classRecords.length) * 100) : 0;
    return {
      className: `${cls.name} - ${cls.section}`,
      rate,
    };
  });

  res.json({ totalDays, presentCount, absentCount, lateCount, attendanceRate, byClass });
});

router.get("/attendance", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId ?? 1;

  const records = await db
    .select()
    .from(attendanceTable)
    .where(eq(attendanceTable.tenantId, tenantId))
    .orderBy(attendanceTable.date);

  const enriched = await Promise.all(records.map(async (r) => {
    const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, r.studentId));
    return {
      ...r,
      studentName: student?.name ?? null,
      remarks: r.remarks ?? null,
    };
  }));

  res.json(enriched);
});

router.post("/attendance", async (req: AuthRequest, res): Promise<void> => {
  const parsed = MarkAttendanceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const tenantId = req.user?.tenantId ?? 1;
  const { classId, date, records } = parsed.data;

  await db
    .delete(attendanceTable)
    .where(and(
      eq(attendanceTable.classId, classId),
      eq(attendanceTable.date, date),
      eq(attendanceTable.tenantId, tenantId),
    ));

  const inserted = await db
    .insert(attendanceTable)
    .values(records.map(r => ({
      studentId: r.studentId,
      classId,
      date,
      status: r.status,
      remarks: r.remarks ?? null,
      tenantId,
    })))
    .returning();

  const enriched = await Promise.all(inserted.map(async (r) => {
    const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, r.studentId));
    return {
      ...r,
      studentName: student?.name ?? null,
      remarks: r.remarks ?? null,
    };
  }));

  res.status(201).json(enriched);
});

export default router;
