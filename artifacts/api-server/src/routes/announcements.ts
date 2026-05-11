import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, announcementsTable } from "@workspace/db";
import { CreateAnnouncementBody, DeleteAnnouncementParams } from "@workspace/api-zod";
import type { AuthRequest } from "../lib/auth-middleware";

const router: IRouter = Router();

router.get("/announcements", async (req: AuthRequest, res): Promise<void> => {
  const tenantId = req.user?.tenantId ?? 1;

  const announcements = await db
    .select()
    .from(announcementsTable)
    .where(eq(announcementsTable.tenantId, tenantId))
    .orderBy(announcementsTable.createdAt);

  res.json(announcements.map(a => ({
    ...a,
    authorName: a.authorName ?? "Admin",
    isPinned: a.isPinned ?? false,
  })));
});

router.post("/announcements", async (req: AuthRequest, res): Promise<void> => {
  const parsed = CreateAnnouncementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const tenantId = req.user?.tenantId ?? 1;
  const authorName = req.user?.name ?? "Admin";

  const [announcement] = await db
    .insert(announcementsTable)
    .values({
      ...parsed.data,
      authorName,
      tenantId,
      isPinned: parsed.data.isPinned ?? false,
    })
    .returning();

  res.status(201).json({
    ...announcement,
    authorName: announcement.authorName ?? "Admin",
    isPinned: announcement.isPinned ?? false,
  });
});

router.delete("/announcements/:id", async (req, res): Promise<void> => {
  const params = DeleteAnnouncementParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db.delete(announcementsTable).where(eq(announcementsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
