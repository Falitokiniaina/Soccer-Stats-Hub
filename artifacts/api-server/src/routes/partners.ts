import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { db } from "@workspace/db";
import { partnersTable } from "@workspace/db";
import { eq, asc, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAuth";

const router = Router();

const CreatePartnerSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(2000).optional().nullable(),
  logoUrl: z.string().url().optional().nullable(),
  website: z.string().url().optional().nullable(),
  category: z.string().max(100).optional().nullable(),
  displayOrder: z.number().int().optional().nullable(),
  active: z.boolean().optional().nullable(),
});

const PatchPartnerSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  logoUrl: z.string().url().nullable().optional(),
  website: z.string().url().nullable().optional(),
  category: z.string().max(100).nullable().optional(),
  displayOrder: z.number().int().optional(),
  active: z.boolean().optional(),
});

router.get("/partners", async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await db
      .select()
      .from(partnersTable)
      .where(eq(partnersTable.active, true))
      .orderBy(asc(partnersTable.displayOrder), desc(partnersTable.createdAt));
    res.json(list.map(formatPartner));
  } catch {
    res.status(500).json({ error: "Failed to fetch partners" });
  }
});

router.post("/partners", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const parsed = CreatePartnerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }
  try {
    const d = parsed.data;
    const [p] = await db.insert(partnersTable).values({
      name: d.name,
      description: d.description ?? null,
      logoUrl: d.logoUrl ?? null,
      website: d.website ?? null,
      category: d.category ?? null,
      displayOrder: d.displayOrder ?? 0,
      active: d.active ?? true,
    }).returning();
    res.status(201).json(formatPartner(p));
  } catch {
    res.status(500).json({ error: "Failed to create partner" });
  }
});

router.patch("/partners/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const parsed = PatchPartnerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const d = parsed.data;
    const updates: Record<string, unknown> = {};
    if (d.name !== undefined) updates.name = d.name;
    if (d.description !== undefined) updates.description = d.description;
    if (d.logoUrl !== undefined) updates.logoUrl = d.logoUrl;
    if (d.website !== undefined) updates.website = d.website;
    if (d.category !== undefined) updates.category = d.category;
    if (d.displayOrder !== undefined) updates.displayOrder = d.displayOrder;
    if (d.active !== undefined) updates.active = d.active;
    const [p] = await db.update(partnersTable).set(updates as any).where(eq(partnersTable.id, id)).returning();
    if (!p) { res.status(404).json({ error: "Partner not found" }); return; }
    res.json(formatPartner(p));
  } catch {
    res.status(500).json({ error: "Failed to update partner" });
  }
});

router.delete("/partners/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [deleted] = await db.delete(partnersTable).where(eq(partnersTable.id, id)).returning();
    if (!deleted) { res.status(404).json({ error: "Partner not found" }); return; }
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete partner" });
  }
});

function formatPartner(p: typeof partnersTable.$inferSelect) {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    logoUrl: p.logoUrl,
    website: p.website,
    category: p.category,
    displayOrder: p.displayOrder,
    active: p.active,
    createdAt: p.createdAt.toISOString(),
  };
}

export default router;
