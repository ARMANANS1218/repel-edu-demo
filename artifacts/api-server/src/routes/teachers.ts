import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, teachersTable } from "@workspace/db";
import {
  CreateTeacherBody,
  UpdateTeacherBody,
  GetTeacherParams,
  UpdateTeacherParams,
  DeleteTeacherParams,
} from "@workspace/api-zod";
import type { AuthRequest } from "../lib/auth-middleware";

const router: IRouter = Router();

function formatTeacher(t: typeof teachersTable.$inferSelect) {
  return {
    ...t,
    phone: t.phone ?? null,
    subjects: t.subjects ?? [],
    qualification: t.qualification ?? null,
    experience: t.experience ?? null,
    salary: t.salary ?? null,
    avatar: t.avatar ?? null,
    joinDate: t.joinDate ?? null,
  };
}

router.get("/teachers", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId ?? 1;

  const teachers = await db
    .select()
    .from(teachersTable)
    .where(eq(teachersTable.tenantId, tenantId))
    .orderBy(teachersTable.createdAt);

  res.json(teachers.map(formatTeacher));
});

router.post("/teachers", async (req: AuthRequest, res): Promise<void> => {
  const parsed = CreateTeacherBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const tenantId = req.user?.tenantId ?? 1;
  const [teacher] = await db
    .insert(teachersTable)
    .values({
      ...parsed.data,
      subjects: parsed.data.subjects ?? [],
      tenantId,
    })
    .returning();

  res.status(201).json(formatTeacher(teacher));
});

router.get("/teachers/:id", async (req, res): Promise<void> => {
  const params = GetTeacherParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [teacher] = await db.select().from(teachersTable).where(eq(teachersTable.id, params.data.id));
  if (!teacher) {
    res.status(404).json({ error: "Teacher not found" });
    return;
  }

  res.json(formatTeacher(teacher));
});

router.patch("/teachers/:id", async (req, res): Promise<void> => {
  const params = UpdateTeacherParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTeacherBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [teacher] = await db
    .update(teachersTable)
    .set(parsed.data)
    .where(eq(teachersTable.id, params.data.id))
    .returning();

  if (!teacher) {
    res.status(404).json({ error: "Teacher not found" });
    return;
  }

  res.json(formatTeacher(teacher));
});

router.delete("/teachers/:id", async (req, res): Promise<void> => {
  const params = DeleteTeacherParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(teachersTable).where(eq(teachersTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
