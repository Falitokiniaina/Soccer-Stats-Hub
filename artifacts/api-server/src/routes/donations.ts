import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { donationConfigTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAuth";

const router = Router();

router.get("/donations/config", async (_req: Request, res: Response): Promise<void> => {
  try {
    const [config] = await db.select().from(donationConfigTable).limit(1);
    if (!config) {
      const [newConfig] = await db.insert(donationConfigTable).values({}).returning();
      res.json(formatConfig(newConfig));
      return;
    }
    res.json(formatConfig(config));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch donation config" });
  }
});

router.patch("/donations/config", requireAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const [existing] = await db.select().from(donationConfigTable).limit(1);
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    const { totalCollectedEuros, campaignTitle, campaignDescription, testimonials, weroPhone } = req.body;
    if (totalCollectedEuros !== undefined) updates.totalCollectedEuros = Number(totalCollectedEuros);
    if (campaignTitle !== undefined) updates.campaignTitle = String(campaignTitle);
    if (campaignDescription !== undefined) updates.campaignDescription = String(campaignDescription);
    if (testimonials !== undefined) updates.testimonials = testimonials;
    if (weroPhone !== undefined) updates.weroPhone = String(weroPhone);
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
  } catch (e) {
    res.status(500).json({ error: "Failed to update donation config" });
  }
});

function formatConfig(c: typeof donationConfigTable.$inferSelect) {
  return {
    id: c.id,
    totalCollectedEuros: c.totalCollectedEuros,
    campaignTitle: c.campaignTitle,
    campaignDescription: c.campaignDescription,
    testimonials: c.testimonials || [],
    weroPhone: c.weroPhone,
    updatedAt: c.updatedAt.toISOString(),
  };
}

export default router;
