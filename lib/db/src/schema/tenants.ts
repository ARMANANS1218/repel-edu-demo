import { pgTable, text, serial, timestamp, integer, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const subscriptionPlansTable = pgTable("subscription_plans", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  price: real("price").notNull().default(0),
  billingCycle: text("billing_cycle").notNull().default("monthly"),
  maxStudents: integer("max_students").notNull().default(500),
  maxTeachers: integer("max_teachers").notNull().default(50),
  maxStorage: integer("max_storage").notNull().default(10),
  features: text("features").array().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const tenantsTable = pgTable("tenants", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  domain: text("domain"),
  status: text("status").notNull().default("trial"),
  planId: integer("plan_id").references(() => subscriptionPlansTable.id),
  adminEmail: text("admin_email").notNull(),
  adminName: text("admin_name").notNull(),
  logo: text("logo"),
  primaryColor: text("primary_color"),
  address: text("address"),
  phone: text("phone"),
  totalStudents: integer("total_students").notNull().default(0),
  totalTeachers: integer("total_teachers").notNull().default(0),
  trialEndsAt: timestamp("trial_ends_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPlanSchema = createInsertSchema(subscriptionPlansTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTenantSchema = createInsertSchema(tenantsTable).omit({ id: true, createdAt: true, updatedAt: true });

export type InsertPlan = z.infer<typeof insertPlanSchema>;
export type Plan = typeof subscriptionPlansTable.$inferSelect;
export type InsertTenant = z.infer<typeof insertTenantSchema>;
export type Tenant = typeof tenantsTable.$inferSelect;
