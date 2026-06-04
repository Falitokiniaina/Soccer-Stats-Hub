import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { db } from "@workspace/db";
import { sponsorshipsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAuth";

const router = Router();

const CreateSponsorshipSchema = z.object({
  eventOrAssociation: z.string().min(2).max(300),
  sport: z.string().min(1).max(100),
  audienceSize: z.number().int().nonnegative().optional().nullable(),
  packageDetails: z.string().min(10).max(3000),
  contactEmail: z.string().email(),
  website: z.string().url().optional().nullable(),
  sponsorName: z.string().min(2).max(200),
  sponsorEmail: z.string().email(),
});

const PatchSponsorshipSchema = z.object({
  eventOrAssociation: z.string().min(2).max(300).optional(),
  sport: z.string().min(1).max(100).optional(),
  audienceSize: z.number().int().nonnegative().nullable().optional(),
  packageDetails: z.string().min(10).max(3000).optional(),
  contactEmail: z.string().email().optional(),
  website: z.string().url().nullable().optional(),
  logoUrl: z.string().url().nullable().optional(),
  status: z.enum(["open", "closed", "pending"]).optional(),
});

router.get("/sponsorships", async (req: Request, res: Response): Promise<void> => {
  try {
    const { sport } = req.query as Record<string, string>;
    const conditions: ReturnType<typeof eq>[] = [eq(sponsorshipsTable.status, "open")];
    if (sport) conditions.push(eq(sponsorshipsTable.sport, sport));
    const list = await db.select().from(sponsorshipsTable).where(and(...conditions));
    res.json(list.map(formatSponsorship));
  } catch {
    res.status(500).json({ error: "Failed to fetch sponsorships" });
  }
});

router.post("/sponsorships", async (req: Request, res: Response): Promise<void> => {
  const parsed = CreateSponsorshipSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }
  try {
    const { eventOrAssociation, sport, audienceSize, packageDetails, contactEmail, website } = parsed.data;
    const [s] = await db.insert(sponsorshipsTable).values({
      eventOrAssociation, sport,
      audienceSize: audienceSize ?? null,
      packageDetails, contactEmail,
      website: website ?? null,
      status: "open",
    }).returning();
    res.status(201).json(formatSponsorship(s));
  } catch {
    res.status(500).json({ error: "Failed to submit sponsorship" });
  }
});

router.get("/sponsorships/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [s] = await db.select().from(sponsorshipsTable).where(eq(sponsorshipsTable.id, id));
    if (!s) { res.status(404).json({ error: "Sponsorship not found" }); return; }
    res.json(formatSponsorship(s));
  } catch {
    res.status(500).json({ error: "Failed to fetch sponsorship" });
  }
});

router.patch("/sponsorships/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const parsed = PatchSponsorshipSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const updates: Record<string, unknown> = {};
    const d = parsed.data;
    if (d.eventOrAssociation !== undefined) updates.eventOrAssociation = d.eventOrAssociation;
    if (d.sport !== undefined) updates.sport = d.sport;
    if (d.audienceSize !== undefined) updates.audienceSize = d.audienceSize;
    if (d.packageDetails !== undefined) updates.packageDetails = d.packageDetails;
    if (d.contactEmail !== undefined) updates.contactEmail = d.contactEmail;
    if (d.website !== undefined) updates.website = d.website;
    if (d.logoUrl !== undefined) updates.logoUrl = d.logoUrl;
    if (d.status !== undefined) updates.status = d.status;
    const [s] = await db.update(sponsorshipsTable).set(updates as any).where(eq(sponsorshipsTable.id, id)).returning();
    if (!s) { res.status(404).json({ error: "Sponsorship not found" }); return; }
    res.json(formatSponsorship(s));
  } catch {
    res.status(500).json({ error: "Failed to update sponsorship" });
  }
});

router.delete("/sponsorships/:id", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
    const [deleted] = await db.delete(sponsorshipsTable).where(eq(sponsorshipsTable.id, id)).returning();
    if (!deleted) { res.status(404).json({ error: "Sponsorship not found" }); return; }
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Failed to delete sponsorship" });
  }
});

function formatSponsorship(s: typeof sponsorshipsTable.$inferSelect) {
  return {
    id: s.id, eventOrAssociation: s.eventOrAssociation, sport: s.sport,
    audienceSize: s.audienceSize, packageDetails: s.packageDetails,
    contactEmail: s.contactEmail, website: s.website, logoUrl: s.logoUrl,
    status: s.status, createdAt: s.createdAt.toISOString(),
  };
}

export default router;
