import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, examsTable, examMarksTable, classesTable, studentsTable } from "@workspace/db";
import {
  CreateExamBody,
  UpdateExamBody,
  GetExamParams,
  UpdateExamParams,
  DeleteExamParams,
  ListExamMarksParams,
  EnterExamMarksParams,
  EnterExamMarksBody,
} from "@workspace/api-zod";
import type { AuthRequest } from "../lib/auth-middleware";

const router: IRouter = Router();

function computeGrade(marks: number, total: number): string {
  const pct = (marks / total) * 100;
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 40) return "D";
  return "F";
}

async function formatExam(e: typeof examsTable.$inferSelect) {
  const [cls] = await db.select().from(classesTable).where(eq(classesTable.id, e.classId));
  return {
    ...e,
    className: cls ? `${cls.name} - ${cls.section}` : null,
    startTime: e.startTime ?? null,
    endTime: e.endTime ?? null,
  };
}

router.get("/exams", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId ?? 1;

  const exams = await db
    .select()
    .from(examsTable)
    .where(eq(examsTable.tenantId, tenantId))
    .orderBy(examsTable.date);

  const formatted = await Promise.all(exams.map(formatExam));
  res.json(formatted);
});

router.post("/exams", async (req: AuthRequest, res): Promise<void> => {
  const parsed = CreateExamBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const tenantId = req.user?.tenantId ?? 1;
  const [exam] = await db
    .insert(examsTable)
    .values({ ...parsed.data, tenantId })
    .returning();

  const formatted = await formatExam(exam);
  res.status(201).json(formatted);
});

router.get("/exams/:id", async (req, res): Promise<void> => {
  const params = GetExamParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, params.data.id));
  if (!exam) {
    res.status(404).json({ error: "Exam not found" });
    return;
  }

  const formatted = await formatExam(exam);
  res.json(formatted);
});

router.patch("/exams/:id", async (req, res): Promise<void> => {
  const params = UpdateExamParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateExamBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [exam] = await db
    .update(examsTable)
    .set(parsed.data)
    .where(eq(examsTable.id, params.data.id))
    .returning();

  if (!exam) {
    res.status(404).json({ error: "Exam not found" });
    return;
  }

  const formatted = await formatExam(exam);
  res.json(formatted);
});

router.delete("/exams/:id", async (req, res): Promise<void> => {
  const params = DeleteExamParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(examsTable).where(eq(examsTable.id, params.data.id));
  res.sendStatus(204);
});

router.get("/exams/:id/marks", async (req, res): Promise<void> => {
  const params = ListExamMarksParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const marks = await db
    .select()
    .from(examMarksTable)
    .where(eq(examMarksTable.examId, params.data.id));

  const enriched = await Promise.all(marks.map(async (m) => {
    const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, m.studentId));
    return {
      ...m,
      studentName: student?.name ?? null,
      grade: m.grade ?? null,
      remarks: m.remarks ?? null,
    };
  }));

  res.json(enriched);
});

router.post("/exams/:id/marks", async (req: AuthRequest, res): Promise<void> => {
  const params = EnterExamMarksParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = EnterExamMarksBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const tenantId = req.user?.tenantId ?? 1;
  const [exam] = await db.select().from(examsTable).where(eq(examsTable.id, params.data.id));
  if (!exam) {
    res.status(404).json({ error: "Exam not found" });
    return;
  }

  const upserted = await Promise.all(parsed.data.marks.map(async (m) => {
    const grade = computeGrade(m.marksObtained, exam.totalMarks);
    const existing = await db
      .select()
      .from(examMarksTable)
      .where(and(eq(examMarksTable.examId, params.data.id), eq(examMarksTable.studentId, m.studentId)));

    if (existing.length > 0) {
      const [updated] = await db
        .update(examMarksTable)
        .set({ marksObtained: m.marksObtained, grade, remarks: m.remarks ?? null })
        .where(and(eq(examMarksTable.examId, params.data.id), eq(examMarksTable.studentId, m.studentId)))
        .returning();
      return updated;
    } else {
      const [inserted] = await db
        .insert(examMarksTable)
        .values({
          examId: params.data.id,
          studentId: m.studentId,
          marksObtained: m.marksObtained,
          grade,
          remarks: m.remarks ?? null,
          tenantId,
        })
        .returning();
      return inserted;
    }
  }));

  await db.update(examsTable).set({ status: "completed" }).where(eq(examsTable.id, params.data.id));

  const enriched = await Promise.all(upserted.map(async (m) => {
    const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, m.studentId));
    return {
      ...m,
      studentName: student?.name ?? null,
      grade: m.grade ?? null,
      remarks: m.remarks ?? null,
    };
  }));

  res.json(enriched);
});

export default router;
