import { Router } from "express";
import { db } from "@workspace/db";
import { donationConfigTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/donations/config", async (_req, res) => {
  try {
    const [config] = await db.select().from(donationConfigTable).limit(1);
    if (!config) {
      // Create default config if none exists
      const [newConfig] = await db.insert(donationConfigTable).values({}).returning();
      return res.json(formatConfig(newConfig));
    }
    res.json(formatConfig(config));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch donation config" });
  }
});

router.patch("/donations/config", async (req, res) => {
  try {
    const [existing] = await db.select().from(donationConfigTable).limit(1);
    const updates: any = { updatedAt: new Date() };
    const { totalCollectedEuros, campaignTitle, campaignDescription, testimonials } = req.body;
    if (totalCollectedEuros !== undefined) updates.totalCollectedEuros = totalCollectedEuros;
    if (campaignTitle !== undefined) updates.campaignTitle = campaignTitle;
    if (campaignDescription !== undefined) updates.campaignDescription = campaignDescription;
    if (testimonials !== undefined) updates.testimonials = testimonials;
    let config;
    if (existing) {
      [config] = await db.update(donationConfigTable).set(updates).where(eq(donationConfigTable.id, existing.id)).returning();
    } else {
      [config] = await db.insert(donationConfigTable).values({}).returning();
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
