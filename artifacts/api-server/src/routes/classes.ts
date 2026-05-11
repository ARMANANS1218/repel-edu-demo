import { Router, type IRouter } from "express";
import { eq, count } from "drizzle-orm";
import { db, classesTable, studentsTable, teachersTable } from "@workspace/db";
import {
  CreateClassBody,
  UpdateClassBody,
  GetClassParams,
  UpdateClassParams,
  DeleteClassParams,
} from "@workspace/api-zod";
import type { AuthRequest } from "../lib/auth-middleware";

const router: IRouter = Router();

async function formatClass(c: typeof classesTable.$inferSelect) {
  let teacherName: string | null = null;
  if (c.teacherId) {
    const [teacher] = await db.select().from(teachersTable).where(eq(teachersTable.id, c.teacherId));
    teacherName = teacher?.name ?? null;
  }

  const [studentCount] = await db
    .select({ count: count() })
    .from(studentsTable)
    .where(eq(studentsTable.classId, c.id));

  return {
    id: c.id,
    name: c.name,
    section: c.section,
    academicYear: c.academicYear,
    teacherId: c.teacherId ?? null,
    teacherName,
    totalStudents: studentCount?.count ?? 0,
    room: c.room ?? null,
    tenantId: c.tenantId,
  };
}

router.get("/classes", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId ?? 1;

  const classes = await db
    .select()
    .from(classesTable)
    .where(eq(classesTable.tenantId, tenantId))
    .orderBy(classesTable.name);

  const formatted = await Promise.all(classes.map(formatClass));
  res.json(formatted);
});

router.post("/classes", async (req: AuthRequest, res): Promise<void> => {
  const parsed = CreateClassBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const tenantId = req.user?.tenantId ?? 1;
  const [cls] = await db
    .insert(classesTable)
    .values({ ...parsed.data, tenantId })
    .returning();

  const formatted = await formatClass(cls);
  res.status(201).json(formatted);
});

router.get("/classes/:id", async (req, res): Promise<void> => {
  const params = GetClassParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [cls] = await db.select().from(classesTable).where(eq(classesTable.id, params.data.id));
  if (!cls) {
    res.status(404).json({ error: "Class not found" });
    return;
  }

  const formatted = await formatClass(cls);
  res.json(formatted);
});

router.patch("/classes/:id", async (req, res): Promise<void> => {
  const params = UpdateClassParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateClassBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [cls] = await db
    .update(classesTable)
    .set(parsed.data)
    .where(eq(classesTable.id, params.data.id))
    .returning();

  if (!cls) {
    res.status(404).json({ error: "Class not found" });
    return;
  }

  const formatted = await formatClass(cls);
  res.json(formatted);
});

router.delete("/classes/:id", async (req, res): Promise<void> => {
  const params = DeleteClassParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(classesTable).where(eq(classesTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
