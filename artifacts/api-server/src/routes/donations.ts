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
  iban: z.string().max(50).optional(),
  bic: z.string().max(20).optional(),
  showBankTransfer: z.boolean().optional(),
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
    const { totalCollectedEuros, campaignTitle, campaignDescription, testimonials, weroPhone, iban, bic, showBankTransfer, featuredPhotoUrl } = parsed.data;

    const effectiveIban = (iban !== undefined ? iban : (existing?.iban ?? "")).trim();
    const effectiveShowBank = showBankTransfer !== undefined ? showBankTransfer : (existing?.showBankTransfer ?? false);
    if (effectiveShowBank && !effectiveIban) {
      res.status(400).json({ error: "An IBAN is required to enable the bank transfer option." });
      return;
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (totalCollectedEuros !== undefined) updates.totalCollectedEuros = totalCollectedEuros;
    if (campaignTitle !== undefined) updates.campaignTitle = campaignTitle;
    if (campaignDescription !== undefined) updates.campaignDescription = campaignDescription;
    if (testimonials !== undefined) updates.testimonials = testimonials;
    if (weroPhone !== undefined) updates.weroPhone = weroPhone;
    if (iban !== undefined) updates.iban = iban;
    if (bic !== undefined) updates.bic = bic;
    if (showBankTransfer !== undefined) updates.showBankTransfer = showBankTransfer;
    if (featuredPhotoUrl !== undefined) updates.featuredPhotoUrl = featuredPhotoUrl;

    let config: typeof donationConfigTable.$inferSelect;
    if (existing) {
      const [updated] = await db.update(donationConfigTable)
        .set(updates as any)
        .where(eq(donationConfigTable.id, existing.id))
        .returning();
      config = updated;
    } else {
      const [inserted] = await db.insert(donationConfigTable).values(updates as any).returning();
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
    iban: c.iban ?? "",
    bic: c.bic ?? "",
    showBankTransfer: c.showBankTransfer ?? false,
    featuredPhotoUrl: c.featuredPhotoUrl ?? null,
    updatedAt: c.updatedAt.toISOString(),
  };
}

export default router;
