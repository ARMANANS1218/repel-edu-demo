import { Router, type IRouter } from "express";
import { eq, like, and, count, sql } from "drizzle-orm";
import { db, tenantsTable, subscriptionPlansTable, usersTable } from "@workspace/db";
import {
  CreateTenantBody,
  UpdateTenantBody,
  GetTenantParams,
  UpdateTenantParams,
  DeleteTenantParams,
  SuspendTenantParams,
  ActivateTenantParams,
  ListTenantsQueryParams,
} from "@workspace/api-zod";
import { hashPassword } from "./auth";

const router: IRouter = Router();

async function getTenantWithStats(tenantId: number) {
  const [tenant] = await db
    .select()
    .from(tenantsTable)
    .where(eq(tenantsTable.id, tenantId));

  if (!tenant) return null;

  const [plan] = await db
    .select()
    .from(subscriptionPlansTable)
    .where(eq(subscriptionPlansTable.id, tenant.planId ?? 0));

  return {
    ...tenant,
    planName: plan?.name ?? null,
    domain: tenant.domain ?? null,
    logo: tenant.logo ?? null,
    primaryColor: tenant.primaryColor ?? null,
    address: tenant.address ?? null,
    phone: tenant.phone ?? null,
    trialEndsAt: tenant.trialEndsAt?.toISOString() ?? null,
  };
}

router.get("/tenants", async (req, res): Promise<void> => {
  const parsed = ListTenantsQueryParams.safeParse(req.query);
  const page = parsed.success ? (parsed.data.page ?? 1) : 1;
  const limit = parsed.success ? (parsed.data.limit ?? 20) : 20;
  const offset = (page - 1) * limit;

  const tenants = await db
    .select()
    .from(tenantsTable)
    .limit(limit)
    .offset(offset)
    .orderBy(tenantsTable.createdAt);

  const totalResult = await db.select({ count: count() }).from(tenantsTable);
  const total = totalResult[0]?.count ?? 0;

  const enriched = await Promise.all(tenants.map(async (t) => {
    const [plan] = await db.select().from(subscriptionPlansTable).where(eq(subscriptionPlansTable.id, t.planId ?? 0));
    return {
      ...t,
      planName: plan?.name ?? null,
      domain: t.domain ?? null,
      logo: t.logo ?? null,
      primaryColor: t.primaryColor ?? null,
      address: t.address ?? null,
      phone: t.phone ?? null,
      trialEndsAt: t.trialEndsAt?.toISOString() ?? null,
    };
  }));

  res.json({ data: enriched, total, page, limit });
});

router.post("/tenants", async (req, res): Promise<void> => {
  const parsed = CreateTenantBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { adminEmail, adminName, adminPassword, ...rest } = parsed.data;
  const trialEnds = new Date();
  trialEnds.setDate(trialEnds.getDate() + 30);

  const [tenant] = await db
    .insert(tenantsTable)
    .values({
      ...rest,
      adminEmail,
      adminName,
      status: "trial",
      trialEndsAt: trialEnds,
    })
    .returning();

  const password = adminPassword ?? "Admin@123";
  await db.insert(usersTable).values({
    email: adminEmail,
    password: hashPassword(password),
    name: adminName,
    role: "school_admin",
    tenantId: tenant.id,
    status: "active",
  });

  const enriched = await getTenantWithStats(tenant.id);
  res.status(201).json(enriched);
});

router.get("/tenants/:id", async (req, res): Promise<void> => {
  const params = GetTenantParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const tenant = await getTenantWithStats(params.data.id);
  if (!tenant) {
    res.status(404).json({ error: "Tenant not found" });
    return;
  }
  res.json(tenant);
});

router.patch("/tenants/:id", async (req, res): Promise<void> => {
  const params = UpdateTenantParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTenantBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  await db
    .update(tenantsTable)
    .set(parsed.data)
    .where(eq(tenantsTable.id, params.data.id));

  const tenant = await getTenantWithStats(params.data.id);
  if (!tenant) {
    res.status(404).json({ error: "Tenant not found" });
    return;
  }
  res.json(tenant);
});

router.delete("/tenants/:id", async (req, res): Promise<void> => {
  const params = DeleteTenantParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(tenantsTable).where(eq(tenantsTable.id, params.data.id));
  res.sendStatus(204);
});

router.patch("/tenants/:id/suspend", async (req, res): Promise<void> => {
  const params = SuspendTenantParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.update(tenantsTable).set({ status: "suspended" }).where(eq(tenantsTable.id, params.data.id));
  const tenant = await getTenantWithStats(params.data.id);
  res.json(tenant);
});

router.patch("/tenants/:id/activate", async (req, res): Promise<void> => {
  const params = ActivateTenantParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.update(tenantsTable).set({ status: "active" }).where(eq(tenantsTable.id, params.data.id));
  const tenant = await getTenantWithStats(params.data.id);
  res.json(tenant);
});

export default router;
