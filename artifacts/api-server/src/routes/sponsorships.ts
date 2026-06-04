import { Router, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { sponsorshipsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

router.get("/sponsorships", async (req: Request, res: Response): Promise<void> => {
  try {
    const { sport } = req.query as Record<string, string>;
    const conditions: ReturnType<typeof eq>[] = [eq(sponsorshipsTable.status, "open")];
    if (sport) conditions.push(eq(sponsorshipsTable.sport, sport));
    const list = await db.select().from(sponsorshipsTable).where(and(...conditions));
    res.json(list.map(s => ({
      id: s.id, eventOrAssociation: s.eventOrAssociation, sport: s.sport,
      audienceSize: s.audienceSize, packageDetails: s.packageDetails,
      contactEmail: s.contactEmail, website: s.website, logoUrl: s.logoUrl,
      status: s.status, createdAt: s.createdAt.toISOString(),
    })));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch sponsorships" });
  }
});

router.post("/sponsorships", async (req: Request, res: Response): Promise<void> => {
  try {
    const { eventOrAssociation, sport, audienceSize, packageDetails, contactEmail, website, sponsorName, sponsorEmail } = req.body;
    if (!eventOrAssociation || !sport || !packageDetails || !contactEmail || !sponsorName || !sponsorEmail) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }
    const [s] = await db.insert(sponsorshipsTable).values({
      eventOrAssociation, sport,
      audienceSize: audienceSize ? parseInt(audienceSize) : null,
      packageDetails, contactEmail,
      website: website || null,
      status: "open",
    }).returning();
    res.status(201).json({ ...s, createdAt: s.createdAt.toISOString() });
  } catch (e) {
    res.status(500).json({ error: "Failed to submit sponsorship" });
  }
});

export default router;
