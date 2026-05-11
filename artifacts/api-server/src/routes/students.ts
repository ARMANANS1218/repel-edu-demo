import { Router, type IRouter } from "express";
import { eq, and, count, sql, like } from "drizzle-orm";
import { db, studentsTable, classesTable } from "@workspace/db";
import {
  CreateStudentBody,
  UpdateStudentBody,
  GetStudentParams,
  UpdateStudentParams,
  DeleteStudentParams,
  ListStudentsQueryParams,
} from "@workspace/api-zod";
import type { AuthRequest } from "../lib/auth-middleware";

const router: IRouter = Router();

async function formatStudent(s: typeof studentsTable.$inferSelect) {
  const [cls] = await db.select().from(classesTable).where(eq(classesTable.id, s.classId));
  return {
    ...s,
    className: cls ? `${cls.name} - ${cls.section}` : null,
    avatar: s.avatar ?? null,
    parentName: s.parentName ?? null,
    parentEmail: s.parentEmail ?? null,
    parentPhone: s.parentPhone ?? null,
    dateOfBirth: s.dateOfBirth ?? null,
    gender: s.gender ?? null,
    address: s.address ?? null,
    bloodGroup: s.bloodGroup ?? null,
    admissionDate: s.admissionDate ?? null,
  };
}

router.get("/students/stats", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId ?? 1;

  const allStudents = await db.select().from(studentsTable).where(eq(studentsTable.tenantId, tenantId));
  const active = allStudents.filter(s => s.status === "active").length;
  const inactive = allStudents.filter(s => s.status !== "active").length;

  const thisMonth = new Date();
  const monthStr = `${thisMonth.getFullYear()}-${String(thisMonth.getMonth() + 1).padStart(2, "0")}`;
  const newThisMonth = allStudents.filter(s => s.admissionDate?.startsWith(monthStr)).length;

  const classes = await db.select().from(classesTable).where(eq(classesTable.tenantId, tenantId));
  const byClass = await Promise.all(classes.map(async (cls) => {
    const classStudents = allStudents.filter(s => s.classId === cls.id);
    return {
      className: `${cls.name} - ${cls.section}`,
      count: classStudents.length,
    };
  }));

  res.json({
    total: allStudents.length,
    active,
    inactive,
    newThisMonth,
    byClass,
  });
});

router.get("/students", async (req: AuthRequest, res): Promise<void> => {
  const parsed = ListStudentsQueryParams.safeParse(req.query);
  const page = parsed.success ? (parsed.data.page ?? 1) : 1;
  const limit = parsed.success ? (parsed.data.limit ?? 20) : 20;
  const offset = (page - 1) * limit;
  const tenantId = req.user?.tenantId ?? 1;

  let query = db.select().from(studentsTable).where(eq(studentsTable.tenantId, tenantId));

  const students = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.tenantId, tenantId))
    .limit(limit)
    .offset(offset)
    .orderBy(studentsTable.createdAt);

  const totalResult = await db.select({ count: count() }).from(studentsTable).where(eq(studentsTable.tenantId, tenantId));
  const total = totalResult[0]?.count ?? 0;

  const formatted = await Promise.all(students.map(formatStudent));

  res.json({ data: formatted, total, page, limit });
});

router.post("/students", async (req: AuthRequest, res): Promise<void> => {
  const parsed = CreateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const tenantId = req.user?.tenantId ?? 1;
  const [student] = await db
    .insert(studentsTable)
    .values({ ...parsed.data, tenantId })
    .returning();

  const formatted = await formatStudent(student);
  res.status(201).json(formatted);
});

router.get("/students/:id", async (req, res): Promise<void> => {
  const params = GetStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const formatted = await formatStudent(student);
  res.json(formatted);
});

router.patch("/students/:id", async (req, res): Promise<void> => {
  const params = UpdateStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [student] = await db
    .update(studentsTable)
    .set(parsed.data)
    .where(eq(studentsTable.id, params.data.id))
    .returning();

  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  const formatted = await formatStudent(student);
  res.json(formatted);
});

router.delete("/students/:id", async (req, res): Promise<void> => {
  const params = DeleteStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(studentsTable).where(eq(studentsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
