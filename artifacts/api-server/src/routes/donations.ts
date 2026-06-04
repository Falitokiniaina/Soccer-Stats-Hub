import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { db } from "@workspace/db";
import { donationConfigTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAuth";

const router = Router();

const PatchDonationConfigSchema = z.object({
  totalCollectedEuros: z.number().nonnegative().optional(),
  campaignTitle: z.string().max(200).optional(),
  campaignDescription: z.string().max(2000).optional(),
  testimonials: z.array(z.string().max(500)).max(20).optional(),
  weroPhone: z.string().regex(/^\+?[\d\s\-]{8,20}$/).optional(),
  featuredPhotoUrl: z.string().url().optional().nullable(),
});

router.get("/donations/config", async (_req: Request, res: Response): Promise<void> => {
  try {
    const [config] = await db.select().from(donationConfigTable).limit(1);
    if (!config) {
      const [newConfig] = await db.insert(donationConfigTable).values({}).returning();
      res.json(formatConfig(newConfig));
      return;
    }
    res.json(formatConfig(config));
  } catch {
    res.status(500).json({ error: "Failed to fetch donation config" });
  }
});

router.patch("/donations/config", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const parsed = PatchDonationConfigSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    return;
  }

  try {
    const [existing] = await db.select().from(donationConfigTable).limit(1);
    const { totalCollectedEuros, campaignTitle, campaignDescription, testimonials, weroPhone, featuredPhotoUrl } = parsed.data;
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (totalCollectedEuros !== undefined) updates.totalCollectedEuros = totalCollectedEuros;
    if (campaignTitle !== undefined) updates.campaignTitle = campaignTitle;
    if (campaignDescription !== undefined) updates.campaignDescription = campaignDescription;
    if (testimonials !== undefined) updates.testimonials = testimonials;
    if (weroPhone !== undefined) updates.weroPhone = weroPhone;
    if (featuredPhotoUrl !== undefined) updates.featuredPhotoUrl = featuredPhotoUrl;

    let config: typeof donationConfigTable.$inferSelect;
    if (existing) {
      const [updated] = await db.update(donationConfigTable)
        .set(updates as any)
        .where(eq(donationConfigTable.id, existing.id))
        .returning();
      config = updated;
    } else {
      const [inserted] = await db.insert(donationConfigTable).values({}).returning();
      config = inserted;
    }
    res.json(formatConfig(config));
  } catch {
    res.status(500).json({ error: "Failed to update donation config" });
  }
});

function formatConfig(c: typeof donationConfigTable.$inferSelect) {
  // weroPhone: env var WERO_PHONE takes precedence over DB value (allows secure override)
  const weroPhone = process.env.WERO_PHONE || c.weroPhone;
  return {
    id: c.id,
    totalCollectedEuros: c.totalCollectedEuros,
    campaignTitle: c.campaignTitle,
    campaignDescription: c.campaignDescription,
    testimonials: c.testimonials || [],
    weroPhone,
    featuredPhotoUrl: c.featuredPhotoUrl ?? null,
    updatedAt: c.updatedAt.toISOString(),
  };
}

export default router;
