import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { db } from "@workspace/db";
import { associationsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middlewares/requireAuth";

const router = Router();

const CreateAssociationSchema = z.object({
  name: z.string().min(2).max(200),
  sport: z.string().min(1).max(100),
  region: z.string().min(1).max(200),
  country: z.string().min(2).max(100),
  description: z.string().min(10).max(5000),
  contactEmail: z.string().email().optional().nullable(),
  website: z.string().url().optional().nullable(),
  memberCount: z.number().int().nonnegative().optional().nullable(),
});

const PatchAssociationSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  sport: z.string().min(1).max(100).optional(),
  region: z.string().min(1).max(200).optional(),
  country: z.string().min(2).max(100).optional(),
  description: z.string().min(10).max(5000).optional(),
  contactEmail: z.string().email().nullable().optional(),
  website: z.string().url().nullable().optional(),
  memberCount: z.number().int().nonnegative().nullable().optional(),
  logoUrl: z.string().url().nullable().optional(),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
});

router.get("/associations", async (req: Request, res: Response): Promise<void> => {
  try {
    const { sport, region, search } = req.query as Record<string, string>;
    const conditions: ReturnType<typeof eq>[] = [eq(associationsTable.status, "approved")];
    if (sport) conditions.push(eq(associationsTable.sport, sport));
    if (region) conditions.push(eq(associationsTable.region, region));
    if (search) {
      conditions.push(sql`(${associationsTable.name} ILIKE ${`%${search}%`} OR ${associationsTable.description} ILIKE ${`%${search}%`})` as any);
    }
    const list = await db.select().from(associationsTable).where(and(...conditions));
    res.json(list.map(formatAssociation));
  } catch {
    res.status(500).json({ error: "Failed to fetch associations" });
  }
});

router.post("/associations", requireAuth, async (req: Request, res: Response): Promise<void> => {
  const parsed = CreateAssociationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }
  try {
    const { name, sport, region, country, description, contactEmail, website, memberCount } = parsed.data;
    const [assoc] = await db.insert(associationsTable).values({
      name, sport, region, country, description,
      contactEmail: contactEmail ?? null,
      website: website ?? null,
      memberCount: memberCount ?? null,
      status: "pending",
    }).returning();
    res.status(201).json(formatAssociation(assoc));
  } catch {
    res.status(500).json({ error: "Failed to create association" });
  }
});

router.get("/associations/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [assoc] = await db.select().from(associationsTable).where(eq(associationsTable.id, id));
    if (!assoc) { res.status(404).json({ error: "Association not found" }); return; }
    res.json(formatAssociation(assoc));
  } catch {
    res.status(500).json({ error: "Failed to fetch association" });
  }
});

router.patch("/associations/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const parsed = PatchAssociationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const updates: Record<string, unknown> = {};
    const d = parsed.data;
    if (d.name !== undefined) updates.name = d.name;
    if (d.sport !== undefined) updates.sport = d.sport;
    if (d.region !== undefined) updates.region = d.region;
    if (d.country !== undefined) updates.country = d.country;
    if (d.description !== undefined) updates.description = d.description;
    if (d.contactEmail !== undefined) updates.contactEmail = d.contactEmail;
    if (d.website !== undefined) updates.website = d.website;
    if (d.memberCount !== undefined) updates.memberCount = d.memberCount;
    if (d.logoUrl !== undefined) updates.logoUrl = d.logoUrl;
    if (d.status !== undefined) updates.status = d.status;
    const [assoc] = await db.update(associationsTable).set(updates as any).where(eq(associationsTable.id, id)).returning();
    if (!assoc) { res.status(404).json({ error: "Association not found" }); return; }
    res.json(formatAssociation(assoc));
  } catch {
    res.status(500).json({ error: "Failed to update association" });
  }
});

router.delete("/associations/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [deleted] = await db.delete(associationsTable).where(eq(associationsTable.id, id)).returning();
    if (!deleted) { res.status(404).json({ error: "Association not found" }); return; }
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete association" });
  }
});

function formatAssociation(a: typeof associationsTable.$inferSelect) {
  return {
    id: a.id, name: a.name, sport: a.sport, region: a.region, country: a.country,
    description: a.description, contactEmail: a.contactEmail, website: a.website,
    logoUrl: a.logoUrl, memberCount: a.memberCount, status: a.status,
    createdAt: a.createdAt.toISOString(),
  };
}

export default router;
