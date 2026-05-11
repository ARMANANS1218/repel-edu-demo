import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { tenantsTable } from "./tenants";
import { classesTable } from "./students";
import { studentsTable } from "./students";

export const examsTable = pgTable("exams", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  classId: integer("class_id").notNull().references(() => classesTable.id),
  date: text("date").notNull(),
  startTime: text("start_time"),
  endTime: text("end_time"),
  totalMarks: integer("total_marks").notNull().default(100),
  passingMarks: integer("passing_marks").notNull().default(40),
  status: text("status").notNull().default("scheduled"),
  tenantId: integer("tenant_id").notNull().references(() => tenantsTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const examMarksTable = pgTable("exam_marks", {
  id: serial("id").primaryKey(),
  examId: integer("exam_id").notNull().references(() => examsTable.id),
  studentId: integer("student_id").notNull().references(() => studentsTable.id),
  marksObtained: real("marks_obtained").notNull(),
  grade: text("grade"),
  remarks: text("remarks"),
  tenantId: integer("tenant_id").notNull().references(() => tenantsTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertExamSchema = createInsertSchema(examsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertExamMarkSchema = createInsertSchema(examMarksTable).omit({ id: true, createdAt: true });

export type InsertExam = z.infer<typeof insertExamSchema>;
export type Exam = typeof examsTable.$inferSelect;
export type InsertExamMark = z.infer<typeof insertExamMarkSchema>;
export type ExamMark = typeof examMarksTable.$inferSelect;
