import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { CreateUserBody, UpdateUserBody, GetUserParams, UpdateUserParams, DeleteUserParams, ListUsersQueryParams } from "@workspace/api-zod";
import { hashPassword } from "./auth";
import type { AuthRequest } from "../lib/auth-middleware";

const router: IRouter = Router();

router.get("/users", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId;

  const users = await db
    .select()
    .from(usersTable)
    .where(tenantId ? eq(usersTable.tenantId, tenantId) : undefined);

  res.json(users.map(u => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    tenantId: u.tenantId ?? null,
    tenantName: null,
    avatar: u.avatar ?? null,
    phone: u.phone ?? null,
    status: u.status,
    createdAt: u.createdAt,
  })));
});

router.post("/users", async (req: AuthRequest, res): Promise<void> => {
  const parsed = CreateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const tenantId = req.user?.tenantId ?? null;
  const [user] = await db
    .insert(usersTable)
    .values({
      ...parsed.data,
      password: hashPassword(parsed.data.password),
      tenantId,
      status: "active",
    })
    .returning();

  res.status(201).json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    tenantId: user.tenantId ?? null,
    tenantName: null,
    avatar: user.avatar ?? null,
    phone: user.phone ?? null,
    status: user.status,
    createdAt: user.createdAt,
  });
});

router.get("/users/:id", async (req, res): Promise<void> => {
  const params = GetUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, params.data.id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    tenantId: user.tenantId ?? null,
    tenantName: null,
    avatar: user.avatar ?? null,
    phone: user.phone ?? null,
    status: user.status,
    createdAt: user.createdAt,
  });
});

router.patch("/users/:id", async (req, res): Promise<void> => {
  const params = UpdateUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [user] = await db
    .update(usersTable)
    .set(parsed.data)
    .where(eq(usersTable.id, params.data.id))
    .returning();

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    tenantId: user.tenantId ?? null,
    tenantName: null,
    avatar: user.avatar ?? null,
    phone: user.phone ?? null,
    status: user.status,
    createdAt: user.createdAt,
  });
});

router.delete("/users/:id", async (req, res): Promise<void> => {
  const params = DeleteUserParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(usersTable).where(eq(usersTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
