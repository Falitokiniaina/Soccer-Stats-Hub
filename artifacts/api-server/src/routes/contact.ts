import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { db } from "@workspace/db";
import { contactMessagesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAuth";

const router = Router();

const CreateContactSchema = z.object({
  name: z.string().min(2).max(200),
  email: z.string().email(),
  subject: z.string().max(300).optional().nullable(),
  message: z.string().min(5).max(5000),
});

const PatchContactSchema = z.object({
  isRead: z.boolean().optional(),
});

router.post("/contact", async (req: Request, res: Response): Promise<void> => {
  const parsed = CreateContactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }
  try {
    const d = parsed.data;
    const [m] = await db.insert(contactMessagesTable).values({
      name: d.name,
      email: d.email,
      subject: d.subject ?? null,
      message: d.message,
    }).returning();
    res.status(201).json(formatMessage(m));
  } catch {
    res.status(500).json({ error: "Failed to submit message" });
  }
});

router.get("/contact/messages", requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await db
      .select()
      .from(contactMessagesTable)
      .orderBy(desc(contactMessagesTable.createdAt));
    res.json(list.map(formatMessage));
  } catch {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

router.patch("/contact/messages/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const parsed = PatchContactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const updates: Record<string, unknown> = {};
    if (parsed.data.isRead !== undefined) updates.isRead = parsed.data.isRead;
    const [m] = await db.update(contactMessagesTable).set(updates as any).where(eq(contactMessagesTable.id, id)).returning();
    if (!m) { res.status(404).json({ error: "Message not found" }); return; }
    res.json(formatMessage(m));
  } catch {
    res.status(500).json({ error: "Failed to update message" });
  }
});

router.delete("/contact/messages/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [deleted] = await db.delete(contactMessagesTable).where(eq(contactMessagesTable.id, id)).returning();
    if (!deleted) { res.status(404).json({ error: "Message not found" }); return; }
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete message" });
  }
});

function formatMessage(m: typeof contactMessagesTable.$inferSelect) {
  return {
    id: m.id,
    name: m.name,
    email: m.email,
    subject: m.subject,
    message: m.message,
    isRead: m.isRead,
    createdAt: m.createdAt.toISOString(),
  };
}

export default router;
